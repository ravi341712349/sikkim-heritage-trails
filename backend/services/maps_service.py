import os
import httpx
from loguru import logger
from typing import List, Dict


async def optimize_route(monastery_locations: List[Dict]) -> List[Dict]:
    """
    Use Google Maps Distance Matrix API to optimize monastery visit order.
    Returns monasteries in optimized order with distances and durations.
    """
    api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    if not api_key or len(monastery_locations) < 2:
        return monastery_locations

    origins = [f"{m['lat']},{m['lng']}" for m in monastery_locations]
    destinations = origins.copy()

    url = "https://maps.googleapis.com/maps/api/distancematrix/json"
    params = {
        "origins": "|".join(origins),
        "destinations": "|".join(destinations),
        "key": api_key,
        "mode": "driving"
    }

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(url, params=params)
            data = resp.json()

        if data.get("status") != "OK":
            logger.warning(f"Distance Matrix API error: {data.get('status')}")
            return monastery_locations

        # Nearest neighbor greedy algorithm
        n = len(monastery_locations)
        matrix = []
        for row in data["rows"]:
            distances = [el["distance"]["value"] if el["status"] == "OK" else 999999 
                        for el in row["elements"]]
            matrix.append(distances)

        visited = [False] * n
        order = [0]
        visited[0] = True

        for _ in range(n - 1):
            last = order[-1]
            nearest = min(
                (i for i in range(n) if not visited[i]),
                key=lambda i: matrix[last][i]
            )
            order.append(nearest)
            visited[nearest] = True

        optimized = []
        for i, idx in enumerate(order):
            m = monastery_locations[idx].copy()
            if i < len(order) - 1:
                next_idx = order[i + 1]
                dist_m = matrix[idx][next_idx]
                m["distance_to_next"] = f"{dist_m / 1000:.1f} km"
                # Estimate time
                m["time_to_next"] = f"{int(dist_m / 400)} min"  # ~40 km/h avg
            optimized.append(m)

        return optimized

    except Exception as e:
        logger.error(f"Route optimization error: {e}")
        return monastery_locations
