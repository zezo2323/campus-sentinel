#!/bin/sh
set -e
alembic upgrade head || python -c "from app.db import Base,engine; from app import models; Base.metadata.create_all(bind=engine)"
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
