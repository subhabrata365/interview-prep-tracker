from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class PrepItemCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    notes: str = ""
    tags: str = ""


class PrepItemUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    notes: Optional[str] = None
    tags: Optional[str] = None
    completed: Optional[bool] = None


class PrepItemOut(BaseModel):
    id: int
    title: str
    notes: str
    tags: str
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

