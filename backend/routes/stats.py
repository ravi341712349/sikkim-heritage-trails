from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime, timedelta
from firebase_admin_config import get_firestore_client

router = APIRouter(prefix="/stats", tags=["stats"])


def get_db():
    from main import db
    return db


@router.get("")
async def get_stats(db: AsyncIOMotorDatabase = Depends(get_db)):
    total_monasteries = await db.monasteries.count_documents({})
    total_feedback = await db.feedback.count_documents({})
    total_gallery = await db.gallery.count_documents({"status": "approved"})
    total_users = 0

    firestore_db = get_firestore_client()
    if firestore_db is not None:
        total_users = sum(1 for _ in firestore_db.collection("users").stream())

    # Average rating
    pipeline = [{"$group": {"_id": None, "avg": {"$avg": "$rating"}}}]
    avg_rating = 0.0
    async for doc in db.feedback.aggregate(pipeline):
        avg_rating = round(doc["avg"], 1)

    # Top 5 most viewed
    cursor = db.monasteries.find().sort("view_count", -1).limit(5)
    top_viewed = []
    async for doc in cursor:
        top_viewed.append({
            "id": str(doc["_id"]),
            "name": doc["name"],
            "view_count": doc.get("view_count", 0)
        })

    # Visitor trend (last 30 days) - mock data based on feedback timestamps
    trend = []
    for i in range(30):
        day = datetime.utcnow() - timedelta(days=29 - i)
        start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        end = start + timedelta(days=1)
        count = await db.feedback.count_documents({
            "submitted_at": {"$gte": start, "$lt": end}
        })
        trend.append({
            "date": start.strftime("%Y-%m-%d"),
            "visits": count + (i % 7) * 3  # add some variance for display
        })

    # Sentiment distribution
    positive = await db.feedback.count_documents({"sentiment": "positive"})
    neutral = await db.feedback.count_documents({"sentiment": "neutral"})
    negative = await db.feedback.count_documents({"sentiment": "negative"})

    return {
        "total_monasteries": total_monasteries,
        "total_feedback": total_feedback,
        "total_gallery": total_gallery,
        "total_users": total_users,
        "avg_rating": avg_rating,
        "top_viewed": top_viewed,
        "visitor_trend": trend,
        "sentiment": {
            "positive": positive,
            "neutral": neutral,
            "negative": negative
        }
    }
