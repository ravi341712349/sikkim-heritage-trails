from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class GalleryResponse(BaseModel):
    id: str
    monastery_id: str
    monastery_name: str
    uploader_uid: str
    uploader_name: str
    image_url: str
    caption: Optional[str] = None
    status: str = "pending"
    uploaded_at: datetime

    class Config:
        from_attributes = True
