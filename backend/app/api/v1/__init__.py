"""
API v1 router initialization.
"""
from fastapi import APIRouter

# Create API v1 router
router = APIRouter()

# Import and include route modules
from app.api.v1 import auth, content, learning, ai, parent, teacher

router.include_router(auth.router, prefix="/auth")
router.include_router(content.router, prefix="/content")
router.include_router(learning.router, prefix="/learning")
router.include_router(ai.router, prefix="/ai")
router.include_router(parent.router, prefix="/parent")
router.include_router(teacher.router, prefix="/teacher")

__all__ = ["router"]
