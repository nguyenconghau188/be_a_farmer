CREATE TABLE IF NOT EXISTS players(
 name text PRIMARY KEY, password_hash text NOT NULL, save jsonb NOT NULL,
 revision bigint NOT NULL DEFAULT 0, controller text, lease_until timestamptz);
CREATE TABLE IF NOT EXISTS sessions(
 token text PRIMARY KEY, player text NOT NULL REFERENCES players, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS receipts(
 player text REFERENCES players, id text, action text NOT NULL, revision bigint NOT NULL,
 PRIMARY KEY(player,id));
CREATE TABLE IF NOT EXISTS archives(
 player text REFERENCES players, revision bigint, save jsonb NOT NULL,
 PRIMARY KEY(player,revision));
