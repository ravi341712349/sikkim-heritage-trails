from fastapi import APIRouter, HTTPException, Depends
from typing import List
from datetime import datetime
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/feedback", tags=["feedback"])


def get_db():
    from main import db
    return db


def analyze_sentiment(text: str) -> str:
    positive_words = ["amazing", "beautiful", "wonderful", "great", "excellent", "stunning", "peaceful", "serene", "breathtaking", "loved", "fantastic"]
    negative_words = ["bad", "disappointing", "terrible", "poor", "worst", "horrible", "dirty", "crowded"]
    text_lower = text.lower()
    pos = sum(1 for w in positive_words if w in text_lower)
    neg = sum(1 for w in negative_words if w in text_lower)
    if pos > neg:
        return "positive"
    elif neg > pos:
        return "negative"
    return "neutral"


@router.post("")
async def submit_feedback(data: dict, db: AsyncIOMotorDatabase = Depends(get_db)):
    data["submitted_at"] = datetime.utcnow()
    data["sentiment"] = analyze_sentiment(data.get("comment", ""))
    result = await db.feedback.insert_one(data)

    # Update monastery avg_rating
    monastery_id = data.get("monastery_id")
    if monastery_id:
        try:
            pipeline = [
                {"$match": {"monastery_id": monastery_id}},
                {"$group": {"_id": None, "avg": {"$avg": "$rating"}, "count": {"$sum": 1}}}
            ]
            cursor = db.feedback.aggregate(pipeline)
            async for agg in cursor:
                await db.monasteries.update_one(
                    {"_id": ObjectId(monastery_id)},
                    {"$set": {"avg_rating": round(agg["avg"], 1), "review_count": agg["count"]}}
                )
        except Exception:
            pass

    data["id"] = str(result.inserted_id)
    del data["_id"]
    return data


@router.get("")
async def get_all_feedback(db: AsyncIOMotorDatabase = Depends(get_db)):
    cursor = db.feedback.find().sort("submitted_at", -1)
    items = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        items.append(doc)
    return items


@router.get("/{monastery_id}")
async def get_monastery_feedback(monastery_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    cursor = db.feedback.find({"monastery_id": monastery_id}).sort("submitted_at", -1)
    items = []
    async for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        items.append(doc)
    return items


@router.delete("/{feedback_id}")
async def delete_feedback(feedback_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    result = await db.feedback.delete_one({"_id": ObjectId(feedback_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return {"message": "Deleted"}
