#!/bin/sh
# Rehearse on synthetic accounts only, never overwrite a live database.
set -eu
umask 077
mkdir -p backups
stamp="$(date +%Y%m%d_%H%M%S)_$$"
archive="backups/test_$stamp.dump"
dest="restore_$stamp"
db() { docker compose exec -T db "$@"; }
db pg_dump -U farm -Fc farm_test > "$archive"
db createdb -U farm "$dest"
trap 'db dropdb -U farm "$dest"' EXIT
db pg_restore -U farm -d "$dest" -e < "$archive"
query="select name,revision,md5(save::text) from players order by name; select player,id,revision,action from receipts order by player,id; select player,revision,md5(save::text) from archives order by player,revision"
before=$(db psql -v ON_ERROR_STOP=1 -U farm -At -d farm_test -c "$query" | sha256sum)
after=$(db psql -v ON_ERROR_STOP=1 -U farm -At -d "$dest" -c "$query" | sha256sum)
test "$before" = "$after"
db psql -v ON_ERROR_STOP=1 -U farm -d "$dest" -c "SELECT count(*) AS saves, count(*) FILTER (WHERE (save->'wallet'->>'cash')::bigint != (SELECT sum((e->>'amount')::bigint) FROM jsonb_array_elements(save->'wallet'->'entries') e)) AS discrepancies FROM players"
echo "Verified $archive"
