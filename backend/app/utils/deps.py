"""
Common dependencies for API routes.
"""
from typing import Optional, Generator
from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import verify_token
from app.models.user import User, UserType
from app.services.user_service import UserService


security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """
    Get current authenticated user from JWT token.

    Args:
        credentials: HTTP Authorization credentials
        db: Database session

    Returns:
        User: Current authenticated user

    Raises:
        HTTPException: If token is invalid or user not found
    """
    token = credentials.credentials
    user_id = verify_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = UserService.get_user(db, int(user_id))
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is not active",
        )

    return user


def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """
    Get current active user.

    Args:
        current_user: Current authenticated user

    Returns:
        User: Current active user

    Raises:
        HTTPException: If user is inactive
    """
    if current_user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )
    return current_user


def get_current_student(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Get current student user.

    Args:
        current_user: Current authenticated user

    Returns:
        User: Current student user

    Raises:
        HTTPException: If user is not a student
    """
    if current_user.user_type != UserType.STUDENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can access this resource"
        )
    return current_user


def get_current_parent(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Get current parent user.

    Args:
        current_user: Current authenticated user

    Returns:
        User: Current parent user

    Raises:
        HTTPException: If user is not a parent
    """
    if current_user.user_type != UserType.PARENT:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only parents can access this resource"
        )
    return current_user


def get_current_teacher(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Get current teacher user.

    Args:
        current_user: Current authenticated user

    Returns:
        User: Current teacher user

    Raises:
        HTTPException: If user is not a teacher
    """
    if current_user.user_type != UserType.TEACHER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only teachers can access this resource"
        )
    return current_user


def get_current_admin(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Get current admin user.

    Args:
        current_user: Current authenticated user

    Returns:
        User: Current admin user

    Raises:
        HTTPException: If user is not an admin
    """
    if current_user.user_type != UserType.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can access this resource"
        )
    return current_user


def get_request_user_agent(
    user_agent: Optional[str] = Header(None)
) -> Optional[str]:
    """
    Get user agent from request headers.

    Args:
        user_agent: User-Agent header value

    Returns:
        Optional[str]: User agent string
    """
    return user_agent


def get_client_ip(
    x_forwarded_for: Optional[str] = Header(None),
    x_real_ip: Optional[str] = Header(None)
) -> Optional[str]:
    """
    Get client IP address from request headers.

    Args:
        x_forwarded_for: X-Forwarded-For header value
        x_real_ip: X-Real-IP header value

    Returns:
        Optional[str]: Client IP address
    """
    if x_forwarded_for:
        return x_forwarded_for.split(",")[0].strip()
    if x_real_ip:
        return x_real_ip
    return None
