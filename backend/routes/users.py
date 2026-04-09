from datetime import datetime, timezone
from os import getenv

from fastapi import APIRouter, Depends, HTTPException

from firebase_admin_config import get_firestore_client
from services.firebase_service import get_current_user, get_admin_user

router = APIRouter(prefix="/users", tags=["users"])


def serialize_firestore_value(value):
    if isinstance(value, datetime):
        return value.astimezone(timezone.utc).isoformat()
    return value


@router.post("/sync")
async def sync_current_user(user: dict = Depends(get_current_user)):
    db = get_firestore_client()
    if db is None:
        raise HTTPException(status_code=503, detail="Firebase Admin is not configured on the backend")

    now = datetime.now(timezone.utc)
    uid = user.get("uid")
    email = user.get("email")
    admin_email = getenv("ADMIN_EMAIL", "admin@sikkim.com")

    if not uid or not email:
        raise HTTPException(status_code=400, detail="Authenticated Firebase user is missing uid or email")

    doc_ref = db.collection("users").document(uid)
    snapshot = doc_ref.get()
    existing = snapshot.to_dict() if snapshot.exists else {}

    profile = {
        "uid": uid,
        "email": email,
        "display_name": user.get("name") or existing.get("display_name") or email.split("@")[0],
        "photo_url": user.get("picture") or existing.get("photo_url") or "",
        "provider": user.get("firebase", {}).get("sign_in_provider", existing.get("provider", "password")),
        "is_admin": email == admin_email or bool(user.get("admin")),
        "last_login_at": now,
        "updated_at": now,
    }

    if not snapshot.exists:
        profile["created_at"] = now
    else:
        profile["created_at"] = existing.get("created_at", now)

    doc_ref.set(profile, merge=True)

    return {
        "uid": profile["uid"],
        "email": profile["email"],
        "display_name": profile["display_name"],
        "photo_url": profile["photo_url"],
        "provider": profile["provider"],
        "is_admin": profile["is_admin"],
        "created_at": serialize_firestore_value(profile["created_at"]),
        "updated_at": serialize_firestore_value(profile["updated_at"]),
        "last_login_at": serialize_firestore_value(profile["last_login_at"]),
    }


@router.get("")
async def list_users(_: dict = Depends(get_admin_user)):
    db = get_firestore_client()
    if db is None:
        raise HTTPException(status_code=503, detail="Firebase Admin is not configured on the backend")

    docs = db.collection("users").order_by("last_login_at", direction="DESCENDING").stream()
    users = []
    for doc in docs:
        data = doc.to_dict() or {}
        users.append({
            "uid": data.get("uid", doc.id),
            "email": data.get("email", ""),
            "display_name": data.get("display_name", ""),
            "photo_url": data.get("photo_url", ""),
            "provider": data.get("provider", "unknown"),
            "is_admin": bool(data.get("is_admin")),
            "created_at": serialize_firestore_value(data.get("created_at")),
            "updated_at": serialize_firestore_value(data.get("updated_at")),
            "last_login_at": serialize_firestore_value(data.get("last_login_at")),
        })

    return users
