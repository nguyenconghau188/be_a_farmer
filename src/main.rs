use argon2::{
    Argon2, PasswordHash, PasswordHasher, PasswordVerifier,
    password_hash::{SaltString, rand_core::OsRng},
};
use axum::{
    Json, Router,
    extract::{Path, State},
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use serde::Deserialize;
use serde_json::{Value, json};
use std::{env, sync::Arc};
use tokio::sync::Mutex;
use tokio_postgres::{Client, NoTls};
use tower_http::services::{ServeDir, ServeFile};
use uuid::Uuid;
use vuon_nha::{
    game::Game,
    protocol::{Decision, Request},
};
type Db = Arc<Mutex<Client>>;
type Error = (StatusCode, &'static str);
const UNAUTH: Error = (StatusCode::UNAUTHORIZED, "Vui lòng đăng nhập lại");
const CONFLICT: Error = (
    StatusCode::CONFLICT,
    "Ván đã thay đổi. Đã dừng để đồng bộ lại.",
);
fn fail(e: impl std::fmt::Display) -> Error {
    eprintln!("storage: {e}");
    (
        StatusCode::INTERNAL_SERVER_ERROR,
        "Không thể lưu hoặc đọc ván",
    )
}
fn token(h: &HeaderMap) -> Result<&str, Error> {
    h.get("cookie")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.split(';').find_map(|s| s.trim().strip_prefix("garden=")))
        .ok_or(UNAUTH)
}
fn tab(h: &HeaderMap) -> Result<&str, Error> {
    h.get("x-garden-tab")
        .and_then(|v| v.to_str().ok())
        .filter(|v| Uuid::parse_str(v).is_ok())
        .ok_or((StatusCode::BAD_REQUEST, "Thiếu mã tab"))
}
#[derive(Deserialize)]
struct Login {
    name: String,
    password: String,
}
async fn auth(
    State(db): State<Db>,
    Path(mode): Path<String>,
    h: HeaderMap,
    Json(login): Json<Login>,
) -> Result<Response, Error> {
    tab(&h)?;
    let name = login.name.to_ascii_lowercase();
    if !(3..=32).contains(&name.len())
        || !name.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'_')
        || !(8..=128).contains(&login.password.len())
    {
        return Err((
            StatusCode::BAD_REQUEST,
            "Tên 3–32 ký tự a-z, số, dấu _. Mật khẩu 8–128 byte.",
        ));
    }
    let bad = (StatusCode::FORBIDDEN, "Tên hoặc mật khẩu không đúng");
    let hash = match mode.as_str() {
        "register" => None,
        "login" => Some(
            db.lock()
                .await
                .query_opt("SELECT password_hash FROM players WHERE name=$1", &[&name])
                .await
                .map_err(fail)?
                .ok_or(bad)?
                .get::<_, String>(0),
        ),
        _ => return Err(bad),
    };
    let pass = tokio::task::spawn_blocking(move || {
        let a = Argon2::default();
        let bytes = login.password.as_bytes();
        if let Some(hash) = hash {
            a.verify_password(bytes, &PasswordHash::new(&hash).map_err(|_| bad)?)
                .map_err(|_| bad)?;
            Ok(None)
        } else {
            Ok(Some(
                a.hash_password(bytes, &SaltString::generate(&mut OsRng))
                    .map_err(fail)?
                    .to_string(),
            ))
        }
    })
    .await
    .map_err(fail)??;
    let mut conn = db.lock().await;
    let tx = conn.transaction().await.map_err(fail)?;
    if let Some(hash) = pass {
        let save = json!(Game::new());
        if tx.execute("INSERT INTO players(name,password_hash,save) VALUES($1,$2,$3) ON CONFLICT DO NOTHING",&[&name,&hash,&save]).await.map_err(fail)?==0{return Err((StatusCode::BAD_REQUEST,"Tên này đã có người dùng"))}
    }
    let key = Uuid::new_v4().to_string();
    tx.execute(
        "INSERT INTO sessions VALUES($1,$2,now()+interval '7 days')",
        &[&key, &name],
    )
    .await
    .map_err(fail)?;
    tx.commit().await.map_err(fail)?;
    Ok((
        [(
            "set-cookie",
            format!("garden={key}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800"),
        )],
        Json(json!(true)),
    )
        .into_response())
}
async fn play(
    State(db): State<Db>,
    h: HeaderMap,
    Json(req): Json<Request>,
) -> Result<Json<Value>, Error> {
    let sid = token(&h)?;
    let tab = tab(&h)?;
    let mut conn = db.lock().await;
    let tx = conn.transaction().await.map_err(fail)?;
    let row=tx.query_opt("SELECT name,save,revision,controller,coalesce(lease_until<now(),true) FROM players JOIN sessions ON name=player WHERE token=$1 AND expires>now() FOR UPDATE OF players",&[&sid]).await.map_err(fail)?.ok_or(UNAUTH)?;
    let name: String = row.get(0);
    let save: Value = row.get(1);
    let mut rev: i64 = row.get(2);
    let mut g: Game = serde_json::from_value(save.clone()).map_err(fail)?;
    if g.version != 1 || !g.wallet.reconciles() {
        return Err(fail("invalid save"));
    }
    let owner = format!("{sid}/{tab}");
    let mut write = row.get::<_, Option<String>>(3).as_ref() == Some(&owner);
    match req.action.as_str() {
        "logout" => {
            tx.execute("DELETE FROM sessions WHERE token=$1", &[&sid])
                .await
                .map_err(fail)?;
            tx.execute("UPDATE players SET controller=null,lease_until=null WHERE name=$1 AND controller=$2",&[&name,&owner]).await.map_err(fail)?;
            tx.commit().await.map_err(fail)?;
            return Ok(Json(json!(true)));
        }
        "load" | "claim" => {
            write = write || row.get::<_, bool>(4) || req.action == "claim";
        }
        _ => {
            if !write {
                return Err(CONFLICT);
            }
            let prior = tx
                .query_opt(
                    "SELECT action FROM receipts WHERE player=$1 AND id=$2",
                    &[&name, &req.id],
                )
                .await
                .map_err(fail)?
                .map(|r| r.get::<_, String>(0));
            match req.check(rev as u64, prior.as_deref()) {
                Decision::Conflict => return Err(CONFLICT),
                Decision::Replay => {}
                Decision::Accept => {
                    if req.action == "restart" && g.lost {
                        tx.execute(
                            "INSERT INTO archives VALUES($1,$2,$3)",
                            &[&name, &rev, &save],
                        )
                        .await
                        .map_err(fail)?;
                        g = Game::new();
                    } else {
                        g.apply(&req.action)
                            .map_err(|e| (StatusCode::UNPROCESSABLE_ENTITY, e))?;
                    }
                    rev += 1;
                    tx.execute(
                        "UPDATE players SET save=$1,revision=$2 WHERE name=$3",
                        &[&json!(g), &rev, &name],
                    )
                    .await
                    .map_err(fail)?;
                    tx.execute(
                        "INSERT INTO receipts VALUES($1,$2,$3,$4)",
                        &[&name, &req.id, &req.action, &rev],
                    )
                    .await
                    .map_err(fail)?;
                }
            }
        }
    }
    if write {
        tx.execute("UPDATE players SET controller=$1,lease_until=now()+interval '30 seconds' WHERE name=$2",&[&owner,&name]).await.map_err(fail)?;
    }
    let history:Vec<Value>=tx.query("SELECT revision,save->'clock'->'days',save->'wallet'->'cash' FROM archives WHERE player=$1 ORDER BY revision DESC",&[&name]).await.map_err(fail)?.iter().map(|r|json!([r.get::<_,i64>(0),r.get::<_,Value>(1),r.get::<_,Value>(2)])).collect();
    tx.commit().await.map_err(fail)?;
    Ok(Json(
        json!({"name":name,"write":write,"rev":rev,"game":g.view(),"history":history}),
    ))
}
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut config = tokio_postgres::Config::new();
    config
        .host("127.0.0.1")
        .port(55432)
        .user("farm")
        .password(env::var("PGPASSWORD")?)
        .dbname(env::var("GARDEN_DB").unwrap_or("farm".into()));
    let (db, connection) = config.connect(NoTls).await?;
    tokio::spawn(async move {
        if let Err(e) = connection.await {
            eprintln!("{e}")
        }
    });
    db.batch_execute(include_str!("../migrations/001.sql"))
        .await?;
    let app = Router::new()
        .route(
            "/health",
            get(|State(db): State<Db>| async move {
                if db.lock().await.is_closed() {
                    StatusCode::SERVICE_UNAVAILABLE
                } else {
                    StatusCode::OK
                }
            }),
        )
        .route("/auth/{mode}", post(auth))
        .route("/play", post(play))
        .route_service(
            "/phaser.js",
            ServeFile::new("node_modules/phaser/dist/phaser.min.js"),
        )
        .fallback_service(ServeDir::new("web"))
        .with_state(Arc::new(Mutex::new(db)));
    let port = env::var("GARDEN_PORT")
        .unwrap_or("4175".into())
        .parse::<u16>()?;
    let listener = tokio::net::TcpListener::bind(("127.0.0.1", port)).await?;
    println!("http://{}", listener.local_addr()?);
    axum::serve(listener, app).await?;
    Ok(())
}
