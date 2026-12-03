#!/bin/sh
# Runs once, on first container start (when the data volume is empty).
# The official image creates POSTGRES_DB; this creates the second (test) database
# owned by the same user.
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE DATABASE "$TEST_DATABASE_NAME" OWNER "$POSTGRES_USER";
    GRANT ALL PRIVILEGES ON DATABASE "$TEST_DATABASE_NAME" TO "$POSTGRES_USER";
EOSQL
