import firebase_admin
from firebase_admin import credentials, auth, storage, firestore
import os
from loguru import logger


_app = None
_firestore = None


def get_firebase_app():
    global _app
    if _app is None:
        try:
            private_key = os.getenv("FIREBASE_PRIVATE_KEY", "").replace("\\n", "\n").strip()
            client_email = os.getenv("FIREBASE_CLIENT_EMAIL", "").strip()
            if not private_key or "YOUR_PRIVATE_KEY" in private_key or not client_email or "your-project" in client_email:
                logger.info("Firebase Admin credentials not configured. Running without Firebase Admin.")
                return None

            cred_dict = {
                "type": "service_account",
                "project_id": os.getenv("FIREBASE_PROJECT_ID", "demo-project"),
                "private_key_id": os.getenv("FIREBASE_PRIVATE_KEY_ID", "key-id"),
                "private_key": private_key,
                "client_email": client_email,
                "client_id": os.getenv("FIREBASE_CLIENT_ID", "000000"),
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
            cred = credentials.Certificate(cred_dict)
            _app = firebase_admin.initialize_app(cred, {
                'storageBucket': os.getenv("FIREBASE_STORAGE_BUCKET", "demo.appspot.com")
            })
            logger.info("Firebase Admin initialized successfully")
        except Exception as e:
            logger.warning(f"Firebase Admin initialization failed: {e}. Using mock mode.")
    return _app


def get_firestore_client():
    global _firestore
    app = get_firebase_app()
    if app is None:
        return None

    if _firestore is None:
        _firestore = firestore.client(app=app)
    return _firestore


async def verify_firebase_token(token: str) -> dict:
    """Verify Firebase ID token and return decoded token."""
    try:
        app = get_firebase_app()
        if app is None:
            raise ValueError("Firebase authentication is not configured")
        decoded = auth.verify_id_token(token)
        return decoded
    except Exception as e:
        logger.error(f"Token verification failed: {e}")
        raise ValueError("Invalid or expired token")
