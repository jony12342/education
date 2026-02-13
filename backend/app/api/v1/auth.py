"""
Authentication API endpoints.
"""
from datetime import timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.core.security import create_access_token, create_refresh_token
from app.models.user import User, AuthToken
from app.schemas.user import (
    UserCreate,
    UserLogin,
    UserResponse,
    UserProfileCreate,
    UserProfileResponse,
    Token,
)
from app.services.user_service import UserService, UserProfileService
from app.utils.deps import get_client_ip, get_request_user_agent

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(
    user_data: UserCreate,
    profile_data: Optional[UserProfileCreate] = None,
    db: Session = Depends(get_db),
    client_ip: Optional[str] = Depends(get_client_ip),
    user_agent: Optional[str] = Depends(get_request_user_agent),
):
    """
    Register a new user.

    - **username**: Username (3-50 characters)
    - **password**: Password (min 8 characters)
    - **user_type**: User type (student, parent, teacher)
    - **phone**: Phone number (optional)
    - **email**: Email address (optional)
    """
    try:
        # Create user
        user = UserService.create_user(db, user_data)

        # Create profile if data provided
        if profile_data:
            try:
                UserProfileService.create_profile(db, user.id, profile_data)
            except ValueError:
                # If profile creation fails, continue without it
                pass

        return user
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post("/login", response_model=Token)
def login(
    login_data: UserLogin,
    db: Session = Depends(get_db),
    client_ip: Optional[str] = Depends(get_client_ip),
    user_agent: Optional[str] = Depends(get_request_user_agent),
):
    """
    Login user with username/phone/email and password.

    Returns access token and refresh token.
    """
    # Authenticate user
    user = UserService.authenticate_user(db, login_data.username, login_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
        )

    # Update last login
    UserService.update_last_login(db, user, client_ip)

    # Create tokens
    access_token = create_access_token(
        subject=user.id,
        claims={"user_type": user.user_type}
    )
    refresh_token = create_refresh_token(subject=user.id)

    # Save refresh token to database
    auth_token = AuthToken(
        user_id=user.id,
        token=refresh_token,
        token_type="refresh",
        expires_at=user.last_login_at + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        ip_address=client_ip,
        user_agent=user_agent,
        device_id=login_data.device_info.get("device_id") if login_data.device_info else None,
    )
    db.add(auth_token)
    db.commit()

    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.post("/refresh", response_model=Token)
def refresh_token(
    refresh_token: str,
    db: Session = Depends(get_db),
):
    """
    Refresh access token using refresh token.
    """
    # Verify refresh token exists and is active
    auth_token = db.query(AuthToken).filter(
        AuthToken.token == refresh_token,
        AuthToken.token_type == "refresh",
        AuthToken.is_active == True
    ).first()

    if not auth_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )

    # Get user
    user = UserService.get_user(db, auth_token.user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    # Create new tokens
    access_token = create_access_token(
        subject=user.id,
        claims={"user_type": user.user_type}
    )
    new_refresh_token = create_refresh_token(subject=user.id)

    # Deactivate old refresh token
    auth_token.is_active = False
    db.commit()

    # Save new refresh token
    new_auth_token = AuthToken(
        user_id=user.id,
        token=new_refresh_token,
        token_type="refresh",
        ip_address=auth_token.ip_address,
        user_agent=auth_token.user_agent,
        device_id=auth_token.device_id,
    )
    db.add(new_auth_token)
    db.commit()

    return Token(
        access_token=access_token,
        refresh_token=new_refresh_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.post("/logout")
def logout(
    refresh_token: str,
    db: Session = Depends(get_db),
):
    """
    Logout user by deactivating refresh token.
    """
    auth_token = db.query(AuthToken).filter(
        AuthToken.token == refresh_token,
        AuthToken.token_type == "refresh"
    ).first()

    if auth_token:
        auth_token.is_active = False
        db.commit()

    return {"message": "Successfully logged out"}


@router.get("/me", response_model=UserResponse)
def get_current_user_info(
    current_user: User = Depends(get_db),
):
    """
    Get current user information.
    """
    return current_user


@router.get("/me/profile", response_model=UserProfileResponse)
def get_my_profile(
    current_user: User = Depends(get_db),
    db: Session = Depends(get_db),
):
    """
    Get current user's profile.
    """
    profile = UserProfileService.get_or_create_profile(db, current_user.id)
    return profile
