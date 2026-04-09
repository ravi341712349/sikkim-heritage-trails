from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Optional
from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/gallery", tags=["gallery"])


def get_db():
    from main import db
    return db


@router.post("/upload")
async def upload_photo(data: dict, db: AsyncIOMotorDatabase = Depends(get_db)):
    data["status"] = "pending"
    data["uploaded_at"] = datetime.utcnow()
    result = await db.gallery.insert_one(data)
    data["id"] = str(result.inserted_id)
    del data["_id"]
    return data


@router.get("")
async def get_gallery(
    monastery_id: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    query = {"status": "approved"}
    if monastery_id:
        query["monastery_id"] = monastery_id
    cursor = db.gallery.find(query).sort("uploaded_at", -1)
    items = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        items.append(doc)
    return items


@router.get("/pending")
async def get_pending_gallery(db: AsyncIOMotorDatabase = Depends(get_db)):
    cursor = db.gallery.find({"status": "pending"}).sort("uploaded_at", -1)
    items = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        items.append(doc)
    return items


@router.put("/{photo_id}/approve")
async def approve_photo(photo_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    result = await db.gallery.update_one(
        {"_id": ObjectId(photo_id)},
        {"$set": {"status": "approved"}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"message": "Approved"}


@router.delete("/{photo_id}")
async def delete_photo(photo_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    result = await db.gallery.delete_one({"_id": ObjectId(photo_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"message": "Deleted"}
