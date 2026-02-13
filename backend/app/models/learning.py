"""
Learning record models for tracking student learning activities.
"""
from datetime import datetime
from typing import Optional
from enum import Enum

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, Text,
    ForeignKey, Enum as SQLEnum, JSON, Float, Numeric,
    Index
)
from sqlalchemy.orm import relationship

from app.core.database import Base


class ActivityType(str, Enum):
    """Activity type enumeration."""
    LESSON_START = "lesson_start"
    LESSON_COMPLETE = "lesson_complete"
    EXERCISE_START = "exercise_start"
    EXERCISE_COMPLETE = "exercise_complete"
    QUIZ_START = "quiz_start"
    QUIZ_COMPLETE = "quiz_complete"
    GAME_START = "game_start"
    GAME_COMPLETE = "game_complete"
    READING_START = "reading_start"
    READING_COMPLETE = "reading_complete"


class LearningRecord(Base):
    """
    Learning activity record for tracking user learning history.
    """
    __tablename__ = "learning_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    # Activity information
    activity_type = Column(String(50), nullable=False, index=True)
    content_type = Column(String(50), nullable=True)  # course, lesson, question, game, etc.
    content_id = Column(Integer, nullable=True, index=True)
    subject = Column(String(50), nullable=True)

    # Time tracking
    duration = Column(Integer, nullable=False)  # Duration in seconds
    study_minutes = Column(Integer, nullable=True)  # Duration in minutes (for easier calculations)
    started_at = Column(DateTime, nullable=False)
    completed_at = Column(DateTime, nullable=True)

    # Performance
    score = Column(Integer, nullable=True)  # Score (0-100)
    is_passed = Column(Boolean, nullable=True)
    progress = Column(Float, default=0.0, nullable=False)  # Progress percentage

    # Metadata
    device_info = Column(JSON, nullable=True)
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")

    __table_args__ = (
        Index("idx_learning_user", "user_id"),
        Index("idx_learning_user_time", "user_id", "started_at"),
        Index("idx_learning_content", "content_type", "content_id"),
    )

    def __repr__(self):
        return f"<LearningRecord(id={self.id}, user_id={self.user_id}, type={self.activity_type})>"


class ExerciseRecord(Base):
    """
    Exercise/practice record.
    """
    __tablename__ = "exercise_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    # Exercise information
    exercise_type = Column(String(50), nullable=False)  # practice, test, quiz, homework
    subject = Column(String(50), nullable=False)
    grade = Column(Integer, nullable=True)

    # Question set
    question_count = Column(Integer, nullable=False)
    questions = Column(JSON, nullable=False)  # List of question IDs

    # Results
    total_score = Column(Integer, nullable=False)  # Total score
    max_score = Column(Integer, nullable=False)  # Maximum possible score
    correct_count = Column(Integer, default=0, nullable=False)
    wrong_count = Column(Integer, default=0, nullable=False)
    unanswered_count = Column(Integer, default=0, nullable=False)

    # Answers
    answers = Column(JSON, nullable=False)  # {question_id: user_answer}
    wrong_questions = Column(JSON, nullable=True)  # List of wrong question IDs

    # Time tracking
    duration = Column(Integer, nullable=False)  # Total duration in seconds
    started_at = Column(DateTime, nullable=False)
    finished_at = Column(DateTime, nullable=True)
    time_limit = Column(Integer, nullable=True)  # Time limit in seconds

    # AI analysis
    analysis = Column(JSON, nullable=True)  # AI analysis and recommendations
    weak_points = Column(JSON, nullable=True)  # List of weak knowledge points

    # Metadata
    device_info = Column(JSON, nullable=True)
    source = Column(String(50), nullable=True)  # daily_practice, homework, test, etc.
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")

    __table_args__ = (
        Index("idx_exercise_user", "user_id"),
        Index("idx_exercise_user_time", "user_id", "started_at"),
        Index("idx_exercise_subject", "subject", "grade"),
    )

    def __repr__(self):
        return f"<ExerciseRecord(id={self.id}, user_id={self.user_id}, score={self.total_score})>"


class WrongQuestion(Base):
    """
    Wrong question collection for review.
    """
    __tablename__ = "wrong_questions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)
    question_id = Column(Integer, nullable=False, index=True)

    # Question info snapshot (in case question is modified)
    question_snapshot = Column(JSON, nullable=True)

    # User's wrong answer
    user_answer = Column(JSON, nullable=True)
    correct_answer = Column(JSON, nullable=True)

    # Wrong reason
    wrong_reason = Column(Text, nullable=True)  # User's explanation or system analysis
    error_type = Column(String(50), nullable=True)  # concept_error, calculation_error, carelessness, etc.

    # Review status
    is_reviewed = Column(Boolean, default=False, nullable=False)
    reviewed_at = Column(DateTime, nullable=True)
    review_count = Column(Integer, default=0, nullable=False)  # How many times reviewed

    # Mastery
    is_mastered = Column(Boolean, default=False, nullable=False)
    mastered_at = Column(DateTime, nullable=True)

    # Metadata
    source = Column(String(50), nullable=True)  # exercise, test, quiz, etc.
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")
    question = relationship("Question", foreign_keys="question_id")

    __table_args__ = (
        Index("idx_wrong_user", "user_id"),
        Index("idx_wrong_question", "question_id"),
        Index("idx_wrong_user_question", "user_id", "question_id", unique=True),
    )

    def __repr__(self):
        return f"<WrongQuestion(id={self.id}, user_id={self.user_id}, question_id={self.question_id})>"


class StudyPlan(Base):
    """
    Study plan for students.
    """
    __tablename__ = "study_plans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)

    # Plan configuration
    subjects = Column(JSON, nullable=False)  # [{"subject": "math", "weight": 0.3}]
    target_score = Column(Integer, nullable=True)
    daily_minutes = Column(Integer, nullable=True)
    weekly_days = Column(JSON, nullable=True)  # [1, 2, 3, 4, 5] Monday to Friday

    # Schedule
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)

    # Content
    content_ids = Column(JSON, nullable=False)  # List of content IDs to study
    milestones = Column(JSON, nullable=True)  # Learning milestones

    # Priority
    priority = Column(Integer, default=0, nullable=False)  # 0=low, 1=medium, 2=high

    # Progress tracking
    total_content = Column(Integer, default=0, nullable=False)
    completed_content = Column(Integer, default=0, nullable=False)
    progress_percentage = Column(Float, default=0.0, nullable=False)

    status = Column(String(20), default="active", nullable=False)  # active, completed, paused, cancelled

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")

    def __repr__(self):
        return f"<StudyPlan(id={self.id}, user_id={self.user_id}, name={self.name})>"


class Homework(Base):
    """
    Homework assigned by teachers.
    """
    __tablename__ = "homework"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    teacher_id = Column(Integer, nullable=False, index=True)
    class_id = Column(Integer, nullable=False, index=True)

    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)

    subject = Column(String(50), nullable=False)
    grade = Column(Integer, nullable=True)

    # Content
    question_count = Column(Integer, nullable=False)
    questions = Column(JSON, nullable=False)  # List of question IDs
    attachments = Column(JSON, nullable=True)  # List of file URLs

    # Schedule
    assigned_at = Column(DateTime, nullable=False)
    deadline = Column(DateTime, nullable=False)

    # Scoring
    total_score = Column(Integer, nullable=False)
    pass_score = Column(Integer, nullable=False)
    weight = Column(Float, default=1.0, nullable=False)  # Weight in final score

    # Status
    status = Column(String(20), default="active", nullable=False)  # active, closed, archived

    # AI grading enabled
    ai_graded = Column(Boolean, default=True, nullable=False)
    auto_release = Column(Boolean, default=False, nullable=False)  # Auto release score

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    teacher = relationship("User", foreign_keys="teacher_id")
    classes = relationship("Class", foreign_keys="class_id")
    submissions = relationship("HomeworkSubmission", back_populates="homework", lazy="dynamic")

    __table_args__ = (
        Index("idx_homework_class", "class_id"),
        Index("idx_homework_deadline", "deadline"),
    )

    def __repr__(self):
        return f"<Homework(id={self.id}, title={self.title})>"


class HomeworkSubmission(Base):
    """
    Student homework submission.
    """
    __tablename__ = "homework_submissions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    homework_id = Column(Integer, nullable=False, index=True)
    student_id = Column(Integer, nullable=False, index=True)

    # Answers
    answers = Column(JSON, nullable=False)  # {question_id: user_answer}
    attachments = Column(JSON, nullable=True)  # List of file URLs

    # Score
    score = Column(Integer, nullable=True)
    max_score = Column(Integer, nullable=False)
    correct_count = Column(Integer, default=0, nullable=False)
    wrong_count = Column(Integer, default=0, nullable=False)
    unanswered_count = Column(Integer, default=0, nullable=False)

    # Feedback
    teacher_feedback = Column(Text, nullable=True)
    ai_feedback = Column(JSON, nullable=True)
    wrong_question_analysis = Column(JSON, nullable=True)

    # Status
    status = Column(String(20), default="submitted", nullable=False)  # submitted, graded, returned

    # Time tracking
    submitted_at = Column(DateTime, nullable=False)
    graded_at = Column(DateTime, nullable=True)
    time_spent = Column(Integer, nullable=True)  # In seconds

    # Late submission
    is_late = Column(Boolean, default=False, nullable=False)
    late_minutes = Column(Integer, nullable=True)

    # Metadata
    device_info = Column(JSON, nullable=True)
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    homework = relationship("Homework", back_populates="submissions", foreign_keys="homework_id")
    student = relationship("User", foreign_keys="student_id")

    __table_args__ = (
        Index("idx_submission_homework", "homework_id"),
        Index("idx_submission_student", "student_id"),
        Index("idx_submission_homework_student", "homework_id", "student_id", unique=True),
    )

    def __repr__(self):
        return f"<HomeworkSubmission(id={self.id}, homework_id={self.homework_id}, student_id={self.student_id})>"


class Note(Base):
    """
    Student notes.
    """
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)

    # Note type
    note_type = Column(String(50), nullable=False)  # lesson_note, question_note, summary_note, etc.
    content_type = Column(String(50), nullable=True)  # Associated content type
    content_id = Column(Integer, nullable=True)  # Associated content ID

    # Organization
    folder = Column(String(100), nullable=True)
    tags = Column(JSON, nullable=True)  # List of tags

    # Attachments
    images = Column(JSON, nullable=True)  # List of image URLs
    audio = Column(String(500), nullable=True)  # Audio recording URL

    # Sharing
    is_shared = Column(Boolean, default=False, nullable=False)
    shared_at = Column(DateTime, nullable=True)

    # Metadata
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")

    __table_args__ = (
        Index("idx_note_user", "user_id"),
        Index("idx_note_content", "content_type", "content_id"),
    )

    def __repr__(self):
        return f"<Note(id={self.id}, user_id={self.user_id}, title={self.title})>"


class Achievement(Base):
    """
    User achievements and badges.
    """
    __tablename__ = "achievements"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    # Achievement info
    code = Column(String(50), nullable=False, index=True)  # Achievement code
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)

    # Category
    category = Column(String(50), nullable=False)  # learning, practice, streak, social, etc.
    level = Column(String(20), nullable=False)  # bronze, silver, gold, platinum

    # Icon/image
    icon = Column(String(500), nullable=True)
    image = Column(String(500), nullable=True)

    # Achievement criteria
    criteria = Column(JSON, nullable=True)  # {"type": "login_days", "value": 30}
    progress = Column(Float, default=0.0, nullable=False)  # Progress percentage (0-100)
    target_value = Column(Integer, nullable=False)  # Target value to achieve

    # Status
    is_achieved = Column(Boolean, default=False, nullable=False)
    achieved_at = Column(DateTime, nullable=True)

    # Points/rewards
    points = Column(Integer, default=0, nullable=False)
    rewards = Column(JSON, nullable=True)

    # Display
    display_order = Column(Integer, default=0, nullable=False)
    is_visible = Column(Boolean, default=True, nullable=False)

    # Metadata
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")

    __table_args__ = (
        Index("idx_achievement_user", "user_id"),
        Index("idx_achievement_user_code", "user_id", "code", unique=True),
    )

    def __repr__(self):
        return f"<Achievement(id={self.id}, user_id={self.user_id}, code={self.code})>"


class LearningStreak(Base):
    """
    Learning streak tracking for gamification.
    """
    __tablename__ = "learning_streaks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, unique=True, index=True)

    # Current streak
    current_streak = Column(Integer, default=0, nullable=False)  # Current consecutive days
    last_activity_date = Column(DateTime, nullable=True)

    # Best streak
    best_streak = Column(Integer, default=0, nullable=False)
    best_streak_start = Column(DateTime, nullable=True)
    best_streak_end = Column(DateTime, nullable=True)

    # Total statistics
    total_days = Column(Integer, default=0, nullable=False)
    total_minutes = Column(Integer, default=0, nullable=False)

    # Monthly tracking
    monthly_minutes = Column(JSON, nullable=True)  # {"2024-01": 120, "2024-02": 150}

    # Metadata
    meta_data = Column(JSON, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")

    def __repr__(self):
        return f"<LearningStreak(user_id={self.user_id}, current_streak={self.current_streak})>"


class LearningReport(Base):
    """
    Generated learning reports for parents.
    """
    __tablename__ = "learning_reports"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    parent_id = Column(Integer, nullable=False, index=True)
    child_id = Column(Integer, nullable=False, index=True)

    # Report info
    report_type = Column(String(20), nullable=False)  # daily, weekly, monthly
    title = Column(String(200), nullable=True)

    # Date range
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=True)

    # Statistics
    total_study_minutes = Column(Integer, default=0, nullable=False)
    total_exercises = Column(Integer, default=0, nullable=False)
    total_correct_rate = Column(Float, default=0.0, nullable=False)
    completed_lessons = Column(Integer, default=0, nullable=False)
    active_days = Column(Integer, default=0, nullable=False)

    # Subject breakdown (JSON for flexibility)
    subject_stats = Column(JSON, nullable=True)  # [{"subject": "math", "exercises": 10, "accuracy": 85.5}]

    # Recommendations
    suggestions = Column(JSON, nullable=True)  # ["建议加强基础知识复习"]

    # Report file (optional)
    report_url = Column(String(500), nullable=True)  # PDF or image URL

    # Status
    is_generated = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    parent = relationship("User", foreign_keys="parent_id")
    child = relationship("User", foreign_keys="child_id")

    __table_args__ = (
        Index("idx_report_parent", "parent_id"),
        Index("idx_report_child", "child_id"),
        Index("idx_report_parent_child", "parent_id", "child_id"),
        Index("idx_report_type", "report_type"),
        Index("idx_report_date", "start_date", "end_date"),
    )

    def __repr__(self):
        return f"<LearningReport(id={self.id}, parent_id={self.parent_id}, child_id={self.child_id}, type={self.report_type})>"


class TimeLimit(Base):
    """
    Time limit rules for children.
    """
    __tablename__ = "time_limits"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=False, index=True)

    # Time limit configuration
    daily_minutes = Column(Integer, nullable=False)  # Daily usage limit in minutes (0-1440)
    weekdays_only = Column(Boolean, default=False, nullable=False)  # Only allow usage on weekdays
    start_time = Column(String(10), nullable=True)  # HH:MM format
    end_time = Column(String(10), nullable=True)  # HH:MM format

    # App restrictions
    allowed_apps = Column(JSON, nullable=True)  # ["learning", "reading", "practice"]

    # Application
    applies_to = Column(JSON, nullable=True)  # List of child user IDs this limit applies to

    # Status
    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys="user_id")

    __table_args__ = (
        Index("idx_timelimit_user", "user_id"),
        Index("idx_timelimit_active", "is_active"),
    )

    def __repr__(self):
        return f"<TimeLimit(id={self.id}, user_id={self.user_id}, daily_minutes={self.daily_minutes})>"


class StudyGoal(Base):
    """
    Study goals set by parents for children.
    """
    __tablename__ = "study_goals"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    child_id = Column(Integer, nullable=False, index=True)

    # Goal info
    subject = Column(String(50), nullable=False)
    name = Column(String(200), nullable=True)
    description = Column(Text, nullable=True)

    # Targets
    target_score = Column(Integer, nullable=True)  # Target score (0-100)
    target_minutes = Column(Integer, nullable=True)  # Target study minutes
    deadline = Column(DateTime, nullable=True)

    # Progress tracking
    current_progress = Column(Float, default=0.0, nullable=False)  # Progress percentage (0-100)
    current_score = Column(Integer, nullable=True)  # Current average score
    current_minutes = Column(Integer, default=0, nullable=False)  # Current study minutes

    # Status
    status = Column(String(20), default="active", nullable=False)  # active, completed, cancelled

    # Notifications
    reminder_enabled = Column(Boolean, default=True, nullable=False)
    reminder_frequency = Column(String(20), nullable=True)  # daily, weekly

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    child = relationship("User", foreign_keys="child_id")

    __table_args__ = (
        Index("idx_goal_child", "child_id"),
        Index("idx_goal_status", "status"),
    )

    def __repr__(self):
        return f"<StudyGoal(id={self.id}, child_id={self.child_id}, subject={self.subject}, status={self.status})>"


class NotificationSettings(Base):
    """
    Notification settings for parents.
    """
    __tablename__ = "notification_settings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    parent_id = Column(Integer, nullable=False, index=True)
    child_user_id = Column(Integer, nullable=True, index=True)  # Optional, for child-specific settings

    # Push notifications
    enable_push = Column(Boolean, default=True, nullable=False)
    push_token = Column(String(500), nullable=True)  # Device push token

    # Email notifications
    enable_email = Column(Boolean, default=True, nullable=False)
    email_address = Column(String(200), nullable=True)

    # SMS notifications
    enable_sms = Column(Boolean, default=False, nullable=False)
    phone_number = Column(String(20), nullable=True)

    # Specific notification types
    study_reminder = Column(Boolean, default=True, nullable=False)  # Study time reminders
    homework_reminder = Column(Boolean, default=True, nullable=False)  # Homework deadline reminders
    achievement_reminder = Column(Boolean, default=True, nullable=False)  # Achievement unlock notifications
    progress_report = Column(Boolean, default=True, nullable=False)  # Weekly/monthly progress reports

    # Quiet hours
    quiet_hours_start = Column(String(10), nullable=True)  # HH:MM format
    quiet_hours_end = Column(String(10), nullable=True)  # HH:MM format

    # Timezone
    timezone = Column(String(50), default="Asia/Shanghai", nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    parent = relationship("User", foreign_keys="parent_id")
    child_user = relationship("User", foreign_keys="child_user_id")

    __table_args__ = (
        Index("idx_notification_parent", "parent_id"),
        Index("idx_notification_child", "child_user_id"),
    )

    def __repr__(self):
        return f"<NotificationSettings(id={self.id}, parent_id={self.parent_id})>"
