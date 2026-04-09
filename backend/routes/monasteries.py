from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from loguru import logger

router = APIRouter(prefix="/monasteries", tags=["monasteries"])


def get_db():
    from main import db
    return db


@router.get("")
async def list_monasteries(
    district: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: Optional[str] = Query("name"),
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    query = {}
    if district:
        query["district"] = {"$regex": district, "$options": "i"}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"district": {"$regex": search, "$options": "i"}}
        ]

    sort_map = {
        "name": [("name", 1)],
        "rating": [("avg_rating", -1)],
        "oldest": [("established", 1)],
        "newest": [("established", -1)]
    }
    sort_order = sort_map.get(sort, [("name", 1)])

    cursor = db.monasteries.find(query).sort(sort_order)
    monasteries = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        monasteries.append(doc)
    return monasteries


@router.get("/{monastery_id}")
async def get_monastery(monastery_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        oid = ObjectId(monastery_id)
    except Exception:
        # Try by slug
        doc = await db.monasteries.find_one({"slug": monastery_id})
        if not doc:
            raise HTTPException(status_code=404, detail="Monastery not found")
        await db.monasteries.update_one({"slug": monastery_id}, {"$inc": {"view_count": 1}})
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        return doc

    doc = await db.monasteries.find_one_and_update(
        {"_id": oid},
        {"$inc": {"view_count": 1}},
        return_document=True
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Monastery not found")
    doc["id"] = str(doc["_id"])
    del doc["_id"]
    return doc


@router.post("")
async def create_monastery(data: dict, db: AsyncIOMotorDatabase = Depends(get_db)):
    data["view_count"] = 0
    data["avg_rating"] = 0.0
    data["review_count"] = 0
    data["created_at"] = datetime.utcnow()
    data["updated_at"] = datetime.utcnow()
    result = await db.monasteries.insert_one(data)
    data["id"] = str(result.inserted_id)
    return data


@router.put("/{monastery_id}")
async def update_monastery(monastery_id: str, data: dict, db: AsyncIOMotorDatabase = Depends(get_db)):
    data["updated_at"] = datetime.utcnow()
    data.pop("_id", None)
    data.pop("id", None)
    result = await db.monasteries.update_one(
        {"_id": ObjectId(monastery_id)},
        {"$set": data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Monastery not found")
    return {"message": "Updated successfully"}


@router.delete("/{monastery_id}")
async def delete_monastery(monastery_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    result = await db.monasteries.delete_one({"_id": ObjectId(monastery_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Monastery not found")
    return {"message": "Deleted successfully"}
