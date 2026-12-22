import { plant, stageOf } from "./botany.js";
import { drawWorker, drone } from "./worker.js";
const canvas = document.createElement("canvas"),
  ctx = canvas.getContext("2d");
let c = ctx,
  seed = 12;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function path(pts, col, w = 0) {
  c.beginPath();
  for (const [x, y] of pts) c.lineTo(x, y);
  if (w) {
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  } else {
    c.fillStyle = col;
    c.fill();
  }
}
function oval(x, y, a, b, col, ang = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, ang, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
}
function at(x, y, s, fn) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  fn();
  c.restore();
}
function box(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function line(x, y, X, Y, col, w) {
  path(
    [
      [x, y],
      [X, Y],
    ],
    col,
    w,
  );
}
const project = (x, y) => [(x - 2.5 - y + 2) * 83, (x - 2.5 + y - 2) * 42];
function shape(x, y, w, h) {
  return [
    project(x, y),
    project(x + w, y),
    project(x + w, y + h),
    project(x, y + h),
    project(x, y),
  ];
}
function tree(x, y, s) {
  at(x, y, s, () => {
    oval(10, 0, 51, 16, "#425b2f47");
    line(0, 0, 0, -60, "#70492f", 14);
    line(-3, -4, -4, -60, "#b57939", 6);
    const dark = rand() > 0.5;
    for (const [a, b, r] of [
      [0, -58, 43],
      [-27, -60, 27],
      [27, -64, 29],
      [0, -90, 33],
    ]) {
      oval(a, b, r, r, "#285c3a");
      oval(a - 2, b - 6, r - 1, r - 4, dark ? "#388342" : "#599b36");
      oval(a - 6, b - 12, r * 0.85, r * 0.66, dark ? "#59a837" : "#86bf37");
      for (let i = 0; i < 13; i++)
        oval(
          a + (rand() - 0.6) * r * 1.4,
          b - r * 0.55 + rand() * r * 0.55 - 9,
          4 + rand() * 6,
          3 + rand() * 4,
          dark ? "#8ac43d" : "#bcdb47",
          -0.4,
        );
    }
    if (rand() < 0.38)
      for (let i = 0; i < 9; i++) {
        let a = rand() * 72 - 36,
          b = -rand() * 55 - 37;
        oval(a, b, 5, 6, "#f28424");
        oval(a - 1, b - 2, 3, 3, "#ffca43");
      }
  });
}
function river(x, w, phase) {
  const fx = (y) => x + Math.sin(y / 154 + phase) * 80 + Math.sin(y / 79) * 19;
  const pts = Array.from({ length: 251 }, (_, i) => [
    fx(i * 10 - 1250),
    i * 10 - 1250,
  ]);
  for (let [a, col] of [
    [32, "#94b63f"],
    [17, "#f2d280"],
    [6, "#aa873e"],
    [0, "#65d5c6"],
    [-14, "#36bcc1"],
    [-38, "#2eabbc"],
  ])
    if (w + a > 0) path(pts, col, w + a);
  for (let i = 0; i < 650; i++) {
    let y = rand() * 2200 - 1100,
      a = rand() - 0.5;
    oval(fx(y) + a * (w - 10), y, rand() * 9 + 2, 1 + rand(), "#c2ffef88");
  }
  for (let i = 0; i < 180; i++) {
    let y = rand() * 1900 - 950,
      a = rand() > 0.5 ? 1 : -1;
    let X = fx(y) + a * (w / 2 + 9);
    oval(X, y, 10, 6, "#787761");
    oval(X - 1, y - 3, 9, 5, "#cbc59b");
    for (let j = 0; j < 5; j++)
      line(X - 7, y, X + rand() * 18 - 16, y - rand() * 23, "#52842f", 3);
  }
}
function house() {
  oval(5, 0, 139, 42, "#50632b55");
  path(
    [
      [-108, -94],
      [12, -47],
      [12, 30],
      [-108, -18],
    ],
    "#ffe2a2",
  );
  path(
    [
      [12, -47],
      [109, -94],
      [109, -16],
      [12, 30],
    ],
    "#d1975d",
  );
  for (let i = 0; i < 4; i++)
    line(-109, -19 - i * 5, 12, 30 - i * 5, "#b67842", 4);
  for (let i = 0; i < 3; i++)
    line(12, 30 - i * 5, 109, -16 - i * 5, "#955438", 4);
  for (let x of [-100, -63, -22, 5])
    line(x, x * 0.4 + 12, x, x * 0.4 - 59, "#7c4130", 7);
  for (let x of [-90, -56, -16]) {
    let y = x * 0.4 - 40;
    path(
      [
        [x, y],
        [x + 23, y + 9],
        [x + 23, y + 38],
        [x, y + 29],
      ],
      "#386062",
    );
    for (let j = 0; j < 3; j++)
      line(x + j * 10, y + j * 4, x + j * 10, y + j * 4 + 28, "#63382b", 3);
  }
  path(
    [
      [36, -32],
      [77, -52],
      [77, -10],
      [36, 10],
    ],
    "#59342c",
  );
  for (let j = 0; j < 5; j++)
    line(39 + j * 8, -30 - j * 4, 39 + j * 8, 7 - j * 4, "#a55c34", 5);
  path(
    [
      [0, -44],
      [58, -131],
      [122, -98],
    ],
    "#ffdea1",
  );
  path(
    [
      [-135, -91],
      [-72, -164],
      [62, -116],
      [8, -35],
    ],
    "#993c2b",
  );
  for (let i = 0; i <= 26; i++) {
    let x = i * 5;
    line(
      -70 + x,
      -163 + x * 0.37,
      -133 + x * 1.07,
      -99 + x * 0.4,
      "#c44a29",
      7,
    );
    line(
      -70 + x,
      -165 + x * 0.37,
      -133 + x * 1.07,
      -102 + x * 0.4,
      "#fa813f",
      3,
    );
  }
  for (let i = 0; i < 6; i++)
    line(
      -75 - i * 10,
      -157 + i * 10,
      55 - i * 9,
      -108 + i * 10,
      "#a93f2855",
      2,
    );
  path(
    [
      [6, -42],
      [61, -117],
      [121, -91],
    ],
    "#793e2b",
    10,
  );
  path(
    [
      [6, -48],
      [61, -123],
      [121, -97],
    ],
    "#e35e2b",
    7,
  );
  line(-75, -168, 62, -118, "#92372a", 10);
  line(-75, -172, 62, -122, "#ff9845", 5);
  oval(57, -73, 8, 10, "#79432f");
  for (let j = 0; j < 3; j++)
    line(37 + j * 7, 13 + j * 3, 82 + j * 7, -8 + j * 3, "#f2cd90", 7);
  for (let x of [-105, 15, 108]) {
    let y = x === 15 ? 21 : -20;
    oval(x, y, 12, 11, "#b85930");
    for (let i = -2; i <= 2; i++)
      oval(x + i * 5, y - 12, 5, 13, "#408339", i * 0.4);
    oval(x, y - 21, 5, 5, "#ffb524");
  }
}
function fence(a, b) {
  for (let h of [8, 20]) {
    line(a[0], a[1] - h, b[0], b[1] - h, "#90562b", 7);
    line(a[0], a[1] - h - 2, b[0], b[1] - h - 2, "#ffd789", 4);
  }
  const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 46);
  for (let i = 0; i <= n; i++) {
    let x = a[0] + ((b[0] - a[0]) * i) / n,
      y = a[1] + ((b[1] - a[1]) * i) / n;
    box(x - 5, y - 29, 11, 30, "#8b512a");
    box(x - 5, y - 28, 7, 28, "#e6a55c");
    oval(x, y - 29, 6, 3, "#ffdf96");
  }
}
function scenery() {
  seed = 17;
  box(-2000, -1400, 4000, 2800, "#aace51");
  for (let i = 0; i < 4200; i++)
    oval(
      rand() * 2800 - 1400,
      rand() * 2000 - 1000,
      rand() * 51,
      rand() * 24,
      rand() > 0.5 ? "#e2ed6133" : "#79b44334",
    );
  for (let k of [-1, 1])
    for (let i = 0; i < 6; i++)
      at(k * (350 + (i % 2) * 255), -440 + Math.floor(i / 2) * 136, 1, () => {
        c.transform(k, 0.48, -k, 0.48, 0, 0);
        box(-110, -110, 220, 220, "#85b337");
        for (let a = -100; a < 110; a += 13) {
          box(a, -105, 10, 210, i % 2 ? "#e9cf49" : "#67a534");
          for (let j = -100; j < 110; j += 9)
            oval(a, j, 5, 7, i % 2 ? "#ffe367" : "#b2d837");
        }
      });
  river(-937, 142, 2.2);
  river(922, 66, 0);
  // Roads are outside the planning rectangles. Farm tracks run between the plots.
  const road = [
    [-1260, 880],
    [-460, 666],
    [114, 538],
    [798, 182],
    [810, -40],
    [78, -191],
    [410, -365],
    [1100, -665],
  ];
  for (const [w, col] of [
    [74, "#99aa43"],
    [66, "#eeb660"],
    [54, "#f7d489"],
  ])
    path(road, col, w);
  for (let i = 0; i < 12500; i++) {
    const x = rand() * 2300 - 1150,
      y = rand() * 1500 - 750;
    if (Math.abs(x) > 720 && Math.abs(x) < 1150) continue;
    let col = rand() > 0.4 ? "#69a03688" : "#efff8a88";
    line(x, y, x - 2, y - 4, col, 2);
    line(x, y, x + 3, y - 5, col, 2);
    if (i % 16 === 0) {
      oval(x, y, 4, 3, i % 2 ? "#fffde6" : "#ffe033");
      oval(x, y, 1.5, 1.5, "#ffa126");
    }
  }
  for (let i = 0; i < 340; i++) {
    const x = rand() * 2840 - 1420,
      y = rand() * 1750 - 875;
    if (Math.abs(x) < 1100 && y < 660 && y > -490) continue;
    tree(x, y, 0.52 + rand() * 0.7);
  }
  for (const [x, y, s] of [
    [-465, -62, 1],
    [-390, -128, 0.83],
    [-328, -165, 1.01],
    [-277, -233, 0.65],
    [-210, -192, 0.9],
    [368, -148, 1],
    [302, -174, 0.7],
    [495, -114, 0.8],
    [609, -75, 1],
    [672, -97, 0.84],
    [620, 342, 0.84],
    [-730, 405, 1],
    [-565, 488, 0.75],
    [412, 476, 0.72],
    [-405, 496, 1],
  ])
    tree(x, y, s);
  for (const [a, b] of tracks)
    path([project(...a), project(...b)], "#efca7b", 29);
  // Crossings, pilings and the little inlet to the east of the farmhouse.
  for (const [x, y] of [
    [-918, 858],
    [930, -593],
  ]) {
    for (let j = -10; j <= 10; j++) {
      line(x + 11 * j, y - 32, x + 11 * j, y + 32, "#704229", 13);
      line(x + 11 * j, y - 31, x + 11 * j, y + 30, "#d7964c", 9);
    }
    for (let j of [-1, 1])
      line(x - 115, y + j * 31, x + 115, y + j * 31, "#85502e", 6);
  }
  fence(project(-0.13, -0.14), project(-0.13, 4.1));
  fence(project(1.3, -0.14), project(5.12, -0.14));
  fence(project(5.14, -0.13), project(5.14, 1.82));
  fence(project(5.14, 2.78), project(5.14, 4.1));
  fence(project(-0.1, 4.12), project(1.55, 4.12));
  fence(project(2.45, 4.12), project(5.14, 4.12));
  at(-26, -236, 1, house);
}
// Coordinates refer to the same 5 m grid everywhere. Gutters are service paths.
export const origins = [
  [0, 0],
  [0.55, 4.68],
  [5.7, 0.35],
  [1.52, 7.36],
];
const tracks = [
  [
    [0.8, -0.35],
    [5.35, -0.35],
  ],
  [
    [5.35, -0.35],
    [5.35, 7.02],
  ],
  [
    [0.12, 4.34],
    [5.35, 4.34],
  ],
  [
    [0.15, 7.02],
    [5.35, 7.02],
  ],
  [
    [0.15, 4.34],
    [0.15, 7.02],
  ],
];
const parcels = [
  [5, 4],
  [4, 2],
  [4, 2],
  [4, 2],
];
const center = (i) =>
  project(origins[i][0] + parcels[i][0] / 2, origins[i][1] + parcels[i][1] / 2);
const home = [103, -179];
const paths = [
  [
    [0.85, -0.33],
    [0.85, 0.12],
  ],
  [
    [5.35, -0.32],
    [5.35, 4.34],
    [2.6, 4.34],
    [2.6, 4.88],
  ],
  [
    [5.35, -0.32],
    [5.35, 1.36],
    [5.9, 1.36],
  ],
  [
    [5.35, -0.32],
    [5.35, 7.02],
    [3.5, 7.02],
    [3.5, 7.56],
  ],
];
const back = document.createElement("canvas");
back.width = 3800;
back.height = 2600;
c = back.getContext("2d");
c.translate(1900, 1300);
c.scale(1.2, 1.2);
scenery();
let scene,
  zoom = 1;
export function camera(factor, x = 0, y = 0) {
  if (!scene) return;
  const cam = scene.cameras.main;
  zoom = factor ? Phaser.Math.Clamp(zoom * factor, 0.57, 2.65) : 1;
  cam.setZoom(Math.min(innerWidth / 1350, innerHeight / 820) * zoom);
  if (!factor) cam.centerOn(0, -24);
  else
    cam.centerOn(
      Phaser.Math.Clamp(cam.scrollX + cam.width / 2 - x / cam.zoom, -810, 810),
      Phaser.Math.Clamp(cam.scrollY + cam.height / 2 - y / cam.zoom, -380, 610),
    );
}
export function focus(i) {
  if (!scene) return;
  zoom = i < 0 ? 0.62 : i ? 1.32 : 1;
  camera(1);
  scene.cameras.main.centerOn(...(i < 0 ? [0, 67] : i ? center(i) : [0, -24]));
}
export function cell(e, limit) {
  if (!scene) return null;
  // The unrotated camera may have changed since Phaser last rendered its matrix.
  const cam = scene.cameras.main;
  const pt = {
    x: cam.scrollX + cam.width / 2 + (e.clientX - cam.width / 2) / cam.zoom,
    y: cam.scrollY + cam.height / 2 + (e.clientY - cam.height / 2) / cam.zoom,
  };
  const x = pt.x / 83,
    y = pt.y / 42;
  for (const [i, [ox, oy]] of origins.entries()) {
    if (limit != null && i !== limit) continue;
    const [w, h] = parcels[i],
      a = Math.floor((x + y + 5) / 2 - ox),
      b = Math.floor((y - x + 4) / 2 - oy);
    if (limit == null && (a < 0 || b < 0 || a >= w || b >= h)) continue;
    return [Phaser.Math.Clamp(a, 0, w - 1), Phaser.Math.Clamp(b, 0, h - 1), i];
  }
  return null;
}
function sign(x, y, label, fill = "#324325", size = 16) {
  c.font = "900 " + size + "px Lato, sans-serif";
  c.textAlign = "center";
  const w = c.measureText(label).width + 20;
  c.beginPath();
  c.roundRect(x - w / 2, y - size * 0.8, w, size + 10, 9);
  c.fillStyle = fill;
  c.fill();
  c.fillStyle = "#fff8df";
  c.fillText(label, x, y + size * 0.42);
}
function field(i, p, active) {
  const [x, y] = origins[i],
    [w, h] = parcels[i],
    border = shape(x, y, w, h);
  if (!p.owned) {
    path(border, "#61993755");
    c.setLineDash([10, 7]);
    path(border, "#fffdc8", 3);
    c.setLineDash([]);
    return;
  }
  path(border, "#855832", 11);
  path(border, "#bb7740");
  for (let j = 0; j < w * 6; j++) {
    const k = x + (j + 0.5) / 6;
    line(...project(k, y), ...project(k, y + h), "#9c562c", 10);
    line(...project(k + 0.02, y), ...project(k + 0.02, y + h), "#d78d4d", 7);
  }
  for (let j = 0; j < w * h * 65; j++)
    oval(
      ...project(x + rand() * w, y + rand() * h),
      rand() * 2 + 1,
      1.4,
      j % 2 ? "#7e422955" : "#fed88066",
    );
  path(border, active ? "#ffee98" : "#ffdea3", active ? 4 : 2);
}
function pipe(i, source, preview) {
  const [x, y] = origins[i];
  const left = source === 0;
  const end = project(
    left ? x : x + parcels[i][0],
    y + (left ? parcels[i][1] : 0),
  );
  const channel = i === 0 ? -222 : i === 1 ? 12 : i === 2 ? -110 : 471;
  const from = left ? -937 : 922;
  const pts = [
    [from, channel],
    [left ? -826 : 810, channel],
    [end[0] + (left ? -30 : 30), end[1]],
    end,
  ];
  if (preview) c.setLineDash([12, 8]);
  path(pts, "#3f665c", 10);
  path(pts, preview ? "#faff80" : "#76e0ed", 5);
  c.setLineDash([]);
  for (const pt of pts) {
    oval(...pt, 8, 6, "#365048");
    oval(pt[0], pt[1] - 2, 5, 4, "#b3eff3");
  }
}
function paint(g, selection, lot, waterPreview, overlay) {
  c = ctx;
  seed = 42;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.translate(1140, 640);
  const lots = g?.parcels || [
    { owned: true, name: "A", connected: 1 },
    {},
    {},
    {},
  ];
  lots.forEach((p, i) => field(i, p, i === lot));
  const sprites = [],
    labels = [];
  for (const [i, p] of lots.entries()) {
    const [a, b] = center(i);
    if (p.owned && p.connected != null) pipe(i, p.connected, false);
    if (!p.owned) {
      const can = p.neighbors?.some((j) => lots[j].owned);
      labels.push([
        a,
        b,
        (p.name || "ABCD"[i]) +
          " · " +
          (can
            ? p.price / 1000000 + " triệu"
            : i === 3
              ? "Cần lô B"
              : "200 m²"),
        can ? "#765124" : "#496431",
        19,
      ]);
    } else {
      const [x, y] = origins[i];
      labels.push([
        ...project(x + parcels[i][0] * 0.68, y - 0.16),
        "Lô " + p.name + (p.connected == null ? " · Chưa có nước" : ""),
        i === lot ? "#426724" : "#635031",
        16,
      ]);
    }
  }
  for (const [idx, z] of (g?.zones || []).entries()) {
    if (!lots[z.lot].owned) continue;
    const [ox, oy] = origins[z.lot];
    const { w, h } = z.rect,
      x = z.rect.x + ox,
      y = z.rect.y + oy;
    const crop = g.crops[z.crop];
    const boundary = shape(x, y, w, h);
    path(boundary, z.water > 0 ? "#522d25a1" : "#7a412757");
    path(boundary, "#ffe7aa", 2);
    if (crop && z.age >= 0) {
      const stage = stageOf(z.age, crop.days, z.damage);
      const s = plant(z.crop, stage);
      for (let u = 0.25; u < w; u += 0.5)
        for (let v = 0.25; v < h; v += 0.5) {
          const [a, b] = project(x + u, y + v);
          sprites.push({ s, a, b, size: 55 + rand() * 6, flip: rand() > 0.5 });
        }
    }
    const [a, b] = project(x + w / 2, y + h / 2);
    const label =
      idx +
      1 +
      " · " +
      (!crop
        ? "Trống"
        : z.damage === 100
          ? "Mất trắng"
          : z.age < 0
            ? "Chờ gieo"
            : crop.name +
              (z.age >= crop.days
                ? " ✓"
                : z.pests
                  ? " !"
                  : z.water === 0
                    ? " Khô"
                    : ""));
    labels.push([
      a,
      b + Math.min(18, 9 * Math.min(w, h)),
      overlay ? "" : label,
      z.damage === 100 ? "#783626df" : "#233d24df",
      w * h === 1 ? 13 : 15,
    ]);
  }
  sprites.sort((a, b) => a.b - b.b);
  for (const { s, a, b, size, flip } of sprites)
    at(a, b, 1, () => {
      if (flip) c.scale(-1, 1);
      c.drawImage(s, -size / 2, (-size * 106) / 128, size, size);
    });
  if (waterPreview) pipe(...waterPreview, true);
  if (overlay && g)
    lots.forEach((p, i) => {
      const [x, y] = origins[i],
        r = p.risk;
      path(
        shape(x, y, ...parcels[i]),
        r > 50 ? "#e24b3080" : r > 25 ? "#ffad3380" : "#5fbdce66",
      );
      const [a, b] = center(i);
      labels.push([
        a,
        b - 33,
        "Ngập " + r + "%",
        r > 50 ? "#962d1d" : "#265b61",
        19,
      ]);
    });
  if (selection) {
    const [x, y, w, h] = selection,
      [ox, oy] = origins[lot];
    const s = shape(ox + x, oy + y, w, h);
    path(s, "#e4ff7459");
    path(s, "#fbff95", 5);
  }
  labels.push(
    [-913, 23, "Sông", "#146679"],
    [870, -93, "Kênh thủy lợi", "#146679"],
  );
  for (const entry of labels) if (entry[2]) sign(...entry);
}
function itinerary(z) {
  const [x, y] = origins[z.lot],
    r = z.rect;
  return [
    ...paths[z.lot].map((pt) => project(...pt)),
    project(x + r.x + r.w / 2, y + r.y + r.h / 2),
  ];
}
function actorState() {
  return {
    x: home[0],
    y: home[1],
    face: 1,
    back: false,
    points: [],
    key: null,
    trail: [],
  };
}
function animate(actor, g, t, delta, reduced) {
  const j = g?.lost ? null : g?.jobs[0],
    z = g?.zones[j?.zone];
  const key = j
    ? [j.kind, j.hired, z.lot, JSON.stringify(z.rect)].join("/")
    : "";
  if (actor.key !== key) {
    const destination = j ? itinerary(z) : [];
    const returning = actor.trail.slice().reverse();
    actor.points = [
      ...returning,
      ...(actor.x !== home[0] || actor.y !== home[1] ? [home] : []),
      ...destination,
    ];
    actor.trail = [];
    actor.key = key;
    actor.destination = destination;
  }
  if (reduced) {
    const [x, y] = actor.destination.at(-1) || home;
    actor.x = x;
    actor.y = y;
    actor.points = [];
  }
  let budget = delta * 0.34;
  while (actor.points.length && budget > 0) {
    const [x, y] = actor.points[0],
      dx = x - actor.x,
      dy = y - actor.y,
      d = Math.hypot(dx, dy);
    if (d > 1) {
      actor.face = dx < 0 ? -1 : 1;
      actor.back = dy < 0;
    }
    if (d > budget) {
      actor.x += (dx / d) * budget;
      actor.y += (dy / d) * budget;
      break;
    }
    actor.x = x;
    actor.y = y;
    budget -= d;
    actor.points.shift();
    if (x === home[0] && y === home[1]) actor.trail = [];
    else if (actor.points.length < actor.destination.length)
      actor.trail.push([x, y]);
  }
  const walking = actor.points.length > 0;
  const tired = !j?.hired && (g?.health < 30 || g?.energy < 8);
  const action = walking
    ? "walk"
    : !j || tired || (j.kind === "drone" && g.weather === "Bão")
      ? "idle"
      : j.kind === "sow" && g.gear[1]
        ? "tractor"
        : j.kind;
  return {
    action,
    walking,
    hired: j?.hired,
    back: walking && actor.back,
    face: actor.face,
  };
}
export function start(view) {
  class Garden extends Phaser.Scene {
    create() {
      scene = this;
      camera(0);
      this.scale.on("resize", () => camera(1));
      this.textures.addCanvas("country", back);
      this.add.image(0, 0, "country").setScale(1 / 1.2);
      canvas.width = 2280;
      canvas.height = 1280;
      this.layer = this.textures.addCanvas("zones", canvas);
      this.add.image(0, 0, "zones");
      this.sprite = this.textures.createCanvas("actor", 288, 236);
      this.worker = this.add
        .image(...home, "actor")
        .setOrigin(0.5, 100 / 118)
        .setScale(0.5);
      this.actor = actorState();
      this.rain = this.add.graphics();
    }
    update(t, delta) {
      const { g, selection, lot, rev, waterPreview, overlay } = view();
      const key = [
        lot,
        rev,
        selection,
        g?.weather,
        g?.clock.days,
        waterPreview,
        overlay,
      ].join("/");
      if (this.key !== key) {
        paint(g, selection, lot, waterPreview, overlay);
        this.layer.refresh();
        this.key = key;
      }
      const reduced = !!localStorage.getItem("still");
      const actor = this.actor,
        pose = animate(actor, g, t, Math.min(60, delta), reduced);
      const brush = this.sprite.context;
      brush.setTransform(2, 0, 0, 2, 144, 200);
      brush.clearRect(-72, -100, 144, 118);
      if (pose.action === "drone") drone(brush, reduced ? 0 : t);
      else
        drawWorker(
          brush,
          reduced ? 0 : t,
          pose.action,
          pose.hired,
          pose.back,
          pose.face,
        );
      this.sprite.refresh();
      this.worker.setPosition(actor.x, actor.y);
      const r = this.rain;
      r.clear();
      if (g && g.weather !== "Nắng") {
        r.fillStyle(0x254563, 0.16).fillRect(-1600, -1200, 3200, 2400);
        if (g.weather === "Lụt")
          for (let i = 0; i < 4; i++) {
            const p = g.parcels[i];
            if (!p.owned) continue;
            r.fillStyle(0x4ca6d2, p.risk / 200);
            r.fillPoints(
              shape(...origins[i], ...parcels[i]).map(([x, y]) => ({ x, y })),
              true,
            );
          }
        if (reduced) return;
        r.lineStyle(2, 0xe4faff, 0.65);
        for (let i = 0; i < 470; i++) {
          const x = ((i * 233 + t * 0.22) % 2600) - 1300,
            y = ((i * 719 + t * 0.89) % 1700) - 800;
          r.lineBetween(x, y, x + (g.weather === "Bão" ? 24 : 7), y + 22);
        }
      }
    }
  }
  return new Phaser.Game({
    type: Phaser.CANVAS,
    canvas: document.querySelector("canvas"),
    backgroundColor: "#aace51",
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: innerWidth,
      height: innerHeight,
    },
    scene: Garden,
    banner: false,
    input: { mouse: { preventDefaultWheel: false } },
  });
}
