"""
User service layer for business logic.
"""
from typing import Optional, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_

from app.models.user import User, UserProfile, UserType, AccountStatus
from app.schemas.user import UserCreate, UserUpdate, UserProfileCreate, UserProfileUpdate
from app.core.security import get_password_hash, verify_password


class UserService:
    """User service for handling user-related business logic."""

    @staticmethod
    def get_user(db: Session, user_id: int) -> Optional[User]:
        """Get user by ID."""
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def get_user_by_username(db: Session, username: str) -> Optional[User]:
        """Get user by username."""
        return db.query(User).filter(User.username == username).first()

    @staticmethod
    def get_user_by_phone(db: Session, phone: str) -> Optional[User]:
        """Get user by phone."""
        return db.query(User).filter(User.phone == phone).first()

    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[User]:
        """Get user by email."""
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_user_by_identifier(db: Session, identifier: str) -> Optional[User]:
        """Get user by username, phone, or email."""
        return db.query(User).filter(
            or_(
                User.username == identifier,
                User.phone == identifier,
                User.email == identifier
            )
        ).first()

    @staticmethod
    def authenticate_user(db: Session, identifier: str, password: str) -> Optional[User]:
        """Authenticate user with identifier and password."""
        user = UserService.get_user_by_identifier(db, identifier)
        if not user:
            return None
        if not verify_password(password, user.password_hash):
            return None
        if user.status == AccountStatus.LOCKED:
            return None
        if user.status == AccountStatus.DELETED:
            return None
        return user

    @staticmethod
    def create_user(db: Session, user_data: UserCreate) -> User:
        """Create new user."""
        # Check if user already exists
        existing = db.query(User).filter(
            or_(
                User.username == user_data.username,
                User.phone == user_data.phone,
                User.email == user_data.email
            )
        ).first()
        if existing:
            raise ValueError("User already exists")

        # Create user
        user = User(
            username=user_data.username,
            phone=user_data.phone,
            email=user_data.email,
            password_hash=get_password_hash(user_data.password),
            user_type=user_data.user_type,
            status=AccountStatus.ACTIVE,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        return user

    @staticmethod
    def update_user(db: Session, user: User, user_data: UserUpdate) -> User:
        """Update user information."""
        if user_data.username is not None:
            user.username = user_data.username
        if user_data.phone is not None:
            user.phone = user_data.phone
        if user_data.email is not None:
            user.email = user_data.email

        user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(user)

        return user

    @staticmethod
    def update_last_login(db: Session, user: User, ip_address: Optional[str] = None):
        """Update user's last login information."""
        user.last_login_at = datetime.utcnow()
        user.last_login_ip = ip_address
        db.commit()

    @staticmethod
    def delete_user(db: Session, user: User) -> None:
        """Soft delete user."""
        user.status = AccountStatus.DELETED
        user.updated_at = datetime.utcnow()
        db.commit()

    @staticmethod
    def lock_user(db: Session, user: User) -> None:
        """Lock user account."""
        user.status = AccountStatus.LOCKED
        user.updated_at = datetime.utcnow()
        db.commit()

    @staticmethod
    def unlock_user(db: Session, user: User) -> None:
        """Unlock user account."""
        user.status = AccountStatus.ACTIVE
        user.updated_at = datetime.utcnow()
        db.commit()

    @staticmethod
    def list_users(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        user_type: Optional[UserType] = None,
        status: Optional[AccountStatus] = None,
    ) -> tuple[List[User], int]:
        """List users with pagination."""
        query = db.query(User)

        if user_type:
            query = query.filter(User.user_type == user_type)
        if status:
            query = query.filter(User.status == status)

        total = query.count()
        users = query.offset(skip).limit(limit).all()

        return users, total


class UserProfileService:
    """User profile service for handling profile-related business logic."""

    @staticmethod
    def get_profile(db: Session, user_id: int) -> Optional[UserProfile]:
        """Get user profile by user ID."""
        return db.query(UserProfile).filter(UserProfile.user_id == user_id).first()

    @staticmethod
    def create_profile(db: Session, user_id: int, profile_data: UserProfileCreate) -> UserProfile:
        """Create user profile."""
        # Check if profile already exists
        existing = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
        if existing:
            raise ValueError("Profile already exists")

        profile = UserProfile(
            user_id=user_id,
            **profile_data.model_dump(exclude_unset=True)
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

        return profile

    @staticmethod
    def update_profile(
        db: Session,
        profile: UserProfile,
        profile_data: UserProfileUpdate
    ) -> UserProfile:
        """Update user profile."""
        update_data = profile_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(profile, field, value)

        profile.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(profile)

        return profile

    @staticmethod
    def get_or_create_profile(db: Session, user_id: int) -> UserProfile:
        """Get existing profile or create a new one."""
        profile = UserProfileService.get_profile(db, user_id)
        if not profile:
            profile = UserProfile(user_id=user_id)
            db.add(profile)
            db.commit()
            db.refresh(profile)
        return profile
