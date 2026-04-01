from __future__ import annotations

import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


def _default_sqlite_path() -> Path:
    data_dir_raw = (os.environ.get("DATA_DIR") or "").strip()
    if data_dir_raw:
        data_dir_path = Path(data_dir_raw)
        data_dir_path.mkdir(parents=True, exist_ok=True)
        return data_dir_path / "app.db"

    # Local dev fallback: store DB inside backend folder
    return Path(__file__).resolve().parent.parent / "app.db"


SQLITE_PATH = _default_sqlite_path()
DATABASE_URL = f"sqlite:///{SQLITE_PATH.as_posix()}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
