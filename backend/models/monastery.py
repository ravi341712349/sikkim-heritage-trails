from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class FestivalItem(BaseModel):
    name: str
    month: str
    duration: str
    description: str


class Location(BaseModel):
    lat: float
    lng: float


class MonasteryBase(BaseModel):
    name: str
    slug: str
    district: str
    established: int
    altitude: str
    nearest_town: str
    entry_fee: str
    timings: str
    history: str
    architecture: str
    cultural_significance: str
    best_time_to_visit: str
    festivals: List[FestivalItem] = []
    images: List[str] = []
    panorama_url: Optional[str] = None
    location: Location
    address: str


class MonasteryCreate(MonasteryBase):
    pass


class MonasteryUpdate(BaseModel):
    name: Optional[str] = None
    district: Optional[str] = None
    established: Optional[int] = None
    altitude: Optional[str] = None
    nearest_town: Optional[str] = None
    entry_fee: Optional[str] = None
    timings: Optional[str] = None
    history: Optional[str] = None
    architecture: Optional[str] = None
    cultural_significance: Optional[str] = None
    best_time_to_visit: Optional[str] = None
    festivals: Optional[List[FestivalItem]] = None
    images: Optional[List[str]] = None
    panorama_url: Optional[str] = None
    location: Optional[Location] = None
    address: Optional[str] = None


class MonasteryResponse(MonasteryBase):
    id: str
    view_count: int = 0
    avg_rating: float = 0.0
    review_count: int = 0
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
