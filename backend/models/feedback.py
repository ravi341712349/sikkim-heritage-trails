from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime


class FeedbackCreate(BaseModel):
    monastery_id: str
    monastery_name: str
    visitor_name: str
    email: str
    rating: int = Field(..., ge=1, le=5)
    comment: str


class FeedbackResponse(BaseModel):
    id: str
    monastery_id: str
    monastery_name: str
    visitor_name: str
    email: str
    rating: int
    comment: str
    submitted_at: datetime
    sentiment: Optional[str] = None

    class Config:
        from_attributes = True
