from firebase_admin_config import verify_firebase_token, get_firebase_app
from fastapi import HTTPException, Header
from typing import Optional


async def get_current_user(
    authorization: Optional[str] = Header(None),
    x_demo_user_email: Optional[str] = Header(None, alias="X-Demo-User-Email"),
    x_demo_admin: Optional[str] = Header(None, alias="X-Demo-Admin"),
) -> dict:
    """Extract and verify Firebase token from Authorization header."""
    if get_firebase_app() is None and x_demo_user_email:
        return {
            "email": x_demo_user_email,
            "admin": str(x_demo_admin).lower() == "true",
        }

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid authorization header")
    token = authorization.split(" ")[1]
    try:
        user = await verify_firebase_token(token)
        return user
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


async def get_admin_user(authorization: Optional[str] = Header(None)) -> dict:
    """Verify user is admin."""
    import os
    user = await get_current_user(authorization)
    admin_email = os.getenv("ADMIN_EMAIL", "admin@sikkim.com")
    if user.get("email") != admin_email and not user.get("admin", False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user
