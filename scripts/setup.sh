#!/bin/sh
set -eu
umask 077
if [ ! -f .env ]; then
  echo "PGPASSWORD=$(openssl rand -hex 24)" > .env
fi
docker compose up -d --wait db
