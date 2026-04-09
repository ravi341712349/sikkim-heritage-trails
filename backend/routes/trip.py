from fastapi import APIRouter, HTTPException, Depends
from typing import List
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from services.maps_service import optimize_route

router = APIRouter(prefix="/trip", tags=["trip"])


def get_db():
    from main import db
    return db


@router.post("/optimize")
async def optimize_trip(data: dict, db: AsyncIOMotorDatabase = Depends(get_db)):
    monastery_ids = data.get("monastery_ids", [])
    if not monastery_ids:
        raise HTTPException(status_code=400, detail="No monasteries provided")

    monasteries = []
    for mid in monastery_ids:
        try:
            doc = await db.monasteries.find_one({"_id": ObjectId(mid)})
            if doc:
                monasteries.append({
                    "id": str(doc["_id"]),
                    "name": doc["name"],
                    "lat": doc["location"]["lat"],
                    "lng": doc["location"]["lng"],
                    "district": doc["district"],
                    "images": doc.get("images", []),
                    "avg_rating": doc.get("avg_rating", 0),
                    "nearest_town": doc.get("nearest_town", ""),
                    "timings": doc.get("timings", ""),
                })
        except Exception:
            pass

    if not monasteries:
        raise HTTPException(status_code=404, detail="No valid monasteries found")

    optimized = await optimize_route(monasteries)

    # Generate day-wise itinerary (2 per day)
    itinerary = []
    for i in range(0, len(optimized), 2):
        day_stops = optimized[i:i+2]
        itinerary.append({
            "day": (i // 2) + 1,
            "stops": day_stops
        })

    return {
        "optimized_order": optimized,
        "itinerary": itinerary,
        "total_stops": len(optimized)
    }
