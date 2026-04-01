from __future__ import annotations

import os
from pathlib import Path
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import SessionLocal, engine
from .models import Base, PrepItem
from .schemas import PrepItemCreate, PrepItemOut, PrepItemUpdate


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Interview Prep Tracker API")


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/items", response_model=List[PrepItemOut])
def list_items(
    completed: Optional[bool] = Query(default=None),
    q: Optional[str] = Query(default=None, description="Search in title/notes/tags"),
    db: Session = Depends(get_db),
):
    stmt = select(PrepItem)
    if completed is not None:
        stmt = stmt.where(PrepItem.completed == completed)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            (PrepItem.title.ilike(like))
            | (PrepItem.notes.ilike(like))
            | (PrepItem.tags.ilike(like))
        )
    stmt = stmt.order_by(PrepItem.completed.asc(), PrepItem.updated_at.desc())
    return list(db.scalars(stmt).all())


@app.post("/api/items", response_model=PrepItemOut, status_code=201)
def create_item(payload: PrepItemCreate, db: Session = Depends(get_db)):
    item = PrepItem(title=payload.title.strip(), notes=payload.notes, tags=payload.tags)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.patch("/api/items/{item_id}", response_model=PrepItemOut)
def update_item(item_id: int, payload: PrepItemUpdate, db: Session = Depends(get_db)):
    item = db.get(PrepItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    data = payload.model_dump(exclude_unset=True)
    if "title" in data and data["title"] is not None:
        data["title"] = data["title"].strip()
    for k, v in data.items():
        setattr(item, k, v)

    db.commit()
    db.refresh(item)
    return item


@app.delete("/api/items/{item_id}", status_code=204)
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(PrepItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return None


@app.post("/api/items/{item_id}/toggle", response_model=PrepItemOut)
def toggle_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(PrepItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    item.completed = not item.completed
    db.commit()
    db.refresh(item)
    return item


def _mount_frontend_if_present(app_: FastAPI) -> None:
    dist = os.environ.get("FRONTEND_DIST", "").strip()
    if not dist:
        # default: ../frontend/dist relative to backend/app/main.py
        dist = str((Path(__file__).resolve().parents[2] / "frontend" / "dist").resolve())

    dist_path = Path(dist)
    index_html = dist_path / "index.html"
    if not index_html.exists():
        return

    app_.mount("/", StaticFiles(directory=str(dist_path), html=True), name="frontend")

    @app_.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        # If FastAPI didn't match a route and StaticFiles didn't find a file,
        # return index.html so React Router (if added later) can handle it.
        return FileResponse(str(index_html))


_mount_frontend_if_present(app)

