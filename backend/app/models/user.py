"""
User models for the education platform.
"""
from datetime import datetime, date
from typing import Optional, List
from enum import Enum

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, Date,
    Text, ForeignKey, Enum as SQLEnum, JSON, Numeric,
    Index, CheckConstraint
)
from sqlalchemy.orm import relationship, Mapped
from sqlalchemy.dialects.mysql import LONGTEXT
from app.core.database import Base


class UserType(str, Enum):
    """User type enumeration."""
    STUDENT = "student"
    PARENT = "parent"
    TEACHER = "teacher"
    ADMIN = "admin"


class AccountStatus(str, Enum):
    """Account status enumeration."""
    ACTIVE = "active"
    INACTIVE = "inactive"
    LOCKED = "locked"
    DELETED = "deleted"


class Gender(str, Enum):
    """Gender enumeration."""
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class Relationship(str, Enum):
    """Parent-child relationship enumeration."""
    FATHER = "father"
    MOTHER = "mother"
    GRANDFATHER = "grandfather"
    GRANDMOTHER = "grandmother"
    GUARDIAN = "guardian"
    OTHER = "other"


class User(Base):
    """
    User model representing all user types in the system.
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    phone = Column(String(20), unique=True, index=True, nullable=True)
    email = Column(String(100), unique=True, index=True, nullable=True)
    password_hash = Column(String(255), nullable=False)

    user_type = Column(SQLEnum(UserType), nullable=False, default=UserType.STUDENT)
    status = Column(SQLEnum(AccountStatus), nullable=False, default=AccountStatus.ACTIVE)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    last_login_at = Column(DateTime, nullable=True)
    last_login_ip = Column(String(50), nullable=True)

    # Profile data stored as JSON for flexibility
    profile_data = Column(JSON, nullable=True)

    # Relationships
    profile = relationship(
        "UserProfile",
        back_populates="user",
        uselist=False,
        lazy="joined"
    )

    # Devices
    devices = relationship(
        "Device",
        back_populates="user",
        lazy="dynamic"
    )

    # Auth tokens
    auth_tokens = relationship(
        "AuthToken",
        back_populates="user",
        lazy="dynamic"
    )

    # Relations (for parent-student, teacher-student)
    relations_as_user = relationship(
        "UserRelation",
        foreign_keys="UserRelation.user_id",
        back_populates="user",
        lazy="dynamic"
    )

    relations_as_related = relationship(
        "UserRelation",
        foreign_keys="UserRelation.related_user_id",
        back_populates="related_user",
        lazy="dynamic"
    )

    def __repr__(self):
        return f"<User(id={self.id}, username={self.username}, type={self.user_type})>"


class UserProfile(Base):
    """
    Extended profile information for users.
    Different profile types based on user_type.
    """
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, unique=True, index=True)

    # Common fields
    real_name = Column(String(100), nullable=True)
    avatar = Column(String(500), nullable=True)
    gender = Column(SQLEnum(Gender), nullable=True)
    birthday = Column(Date, nullable=True)
    id_card = Column(String(20), nullable=True)
    address = Column(String(500), nullable=True)

    # Student specific fields
    grade = Column(Integer, nullable=True)
    class_id = Column(Integer, nullable=True, index=True)
    school_id = Column(Integer, nullable=True, index=True)
    student_number = Column(String(50), nullable=True)
    enrollment_date = Column(Date, nullable=True)

    # Learning preferences
    interests = Column(JSON, nullable=True)  # List of interests
    weak_subjects = Column(JSON, nullable=True)  # List of weak subjects
    learning_level = Column(String(50), nullable=True)  # Elementary, Intermediate, Advanced

    # Parent specific fields
    education_level = Column(String(50), nullable=True)
    occupation = Column(String(100), nullable=True)
    contact_phone = Column(String(20), nullable=True)
    wechat_id = Column(String(100), nullable=True)

    # Teacher specific fields
    subjects = Column(JSON, nullable=True)  # List of subjects taught
    teaching_grades = Column(JSON, nullable=True)  # List of grades taught
    teaching_years = Column(Integer, nullable=True)
    title = Column(String(100), nullable=True)  # Teacher title
    specialty = Column(String(200), nullable=True)
    teaching_style = Column(String(200), nullable=True)
    achievements = Column(JSON, nullable=True)  # List of achievements
    certificates = Column(JSON, nullable=True)  # List of certificates

    # Metadata
    bio = Column(Text, nullable=True)
    profile_metadata = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="profile")
    classes = relationship("Class", back_populates="students")
    school = relationship("School", back_populates="members")

    def __repr__(self):
        return f"<UserProfile(id={self.id}, user_id={self.user_id})>"


class Device(Base):
    """
    Device information for users.
    """
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    device_id = Column(String(100), nullable=False, index=True)
    device_type = Column(String(20), nullable=False)  # phone, tablet, pc, tv
    os_type = Column(String(50), nullable=True)
    os_version = Column(String(50), nullable=True)
    app_version = Column(String(50), nullable=True)
    device_name = Column(String(100), nullable=True)

    push_token = Column(String(500), nullable=True)
    is_trusted = Column(Boolean, default=False, nullable=False)

    last_login_time = Column(DateTime, default=datetime.utcnow, nullable=False)
    status = Column(String(20), default="active", nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="devices")

    __table_args__ = (
        Index("idx_user_device", "user_id", "device_id"),
    )

    def __repr__(self):
        return f"<Device(id={self.id}, device_id={self.device_id}, type={self.device_type})>"


class AuthToken(Base):
    """
    Authentication tokens for users.
    """
    __tablename__ = "auth_tokens"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    token = Column(String(500), unique=True, nullable=False, index=True)
    token_type = Column(String(20), nullable=False)  # access, refresh, reset_password
    expires_at = Column(DateTime, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    last_used_at = Column(DateTime, nullable=True)
    revoked_at = Column(DateTime, nullable=True)

    ip_address = Column(String(50), nullable=True)
    user_agent = Column(String(500), nullable=True)
    device_id = Column(String(100), nullable=True)

    is_active = Column(Boolean, default=True, nullable=False)

    # Relationships
    user = relationship("User", back_populates="auth_tokens")

    def __repr__(self):
        return f"<AuthToken(id={self.id}, token_type={self.token_type}, is_active={self.is_active})>"


class UserRelation(Base):
    """
    Relationships between users (parent-student, teacher-student, etc.).
    """
    __tablename__ = "user_relations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)
    related_user_id = Column(Integer, nullable=False, index=True)

    relation_type = Column(String(50), nullable=False)  # parent_child, teacher_student, parent_teacher
    relation_role = Column(String(50), nullable=True)  # For parent_child: father, mother, etc.

    status = Column(String(20), default="pending", nullable=False)  # pending, active, removed

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    confirmed_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="relations_as_user", foreign_keys="UserRelation.user_id")
    related_user = relationship("User", back_populates="relations_as_related", foreign_keys="UserRelation.related_user_id")

    __table_args__ = (
        Index("idx_user_relation", "user_id", "related_user_id", "relation_type"),
    )

    def __repr__(self):
        return f"<UserRelation(id={self.id}, type={self.relation_type}, status={self.status})>"


class School(Base):
    """
    School information.
    """
    __tablename__ = "schools"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    code = Column(String(50), unique=True, nullable=True, index=True)
    type = Column(String(50), nullable=True)  # kindergarten, primary, middle, high

    province = Column(String(50), nullable=True)
    city = Column(String(50), nullable=True)
    district = Column(String(50), nullable=True)
    address = Column(String(500), nullable=True)

    phone = Column(String(20), nullable=True)
    email = Column(String(100), nullable=True)
    website = Column(String(200), nullable=True)

    description = Column(Text, nullable=True)
    logo = Column(String(500), nullable=True)

    status = Column(String(20), default="active", nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    members = relationship("UserProfile", back_populates="school")
    classes = relationship("Class", back_populates="school", lazy="dynamic")

    def __repr__(self):
        return f"<School(id={self.id}, name={self.name})>"


class Class(Base):
    """
    Class information.
    """
    __tablename__ = "classes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    code = Column(String(50), unique=True, nullable=True, index=True)

    school_id = Column(Integer, nullable=False, index=True)
    grade = Column(Integer, nullable=False)
    academic_year = Column(String(20), nullable=True)  # 2023-2024

    homeroom_teacher_id = Column(Integer, nullable=True, index=True)

    max_students = Column(Integer, default=50, nullable=False)
    current_students = Column(Integer, default=0, nullable=False)

    description = Column(Text, nullable=True)
    class_metadata = Column(JSON, nullable=True)

    status = Column(String(20), default="active", nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    school = relationship("School", back_populates="classes")
    students = relationship("UserProfile", back_populates="classes")
    teacher = relationship("User")

    def __repr__(self):
        return f"<Class(id={self.id}, name={self.name}, grade={self.grade})>"
