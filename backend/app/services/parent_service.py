"""
Parent service layer for business logic.
"""
from typing import Optional, List, Dict
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_

from app.models.user import User, UserProfile, UserRelation
from app.models.content import ContentProgress
from app.models.learning import (
    LearningRecord,
    ExerciseRecord,
    HomeworkSubmission,
    WrongQuestion,
    StudyPlan,
    Note,
    Achievement,
    LearningStreak,
)


class ParentService:
    """Parent service for managing parent-related business logic."""

    @staticmethod
    def get_children(db: Session, parent_id: int) -> List[UserProfile]:
        """
        Get all children associated with a parent.

        Args:
            db: Database session
            parent_id: Parent user ID

        Returns:
            List of child user profiles
        """
        # Get all child IDs from relations
        relations = db.query(UserRelation).filter(
            UserRelation.parent_id == parent_id
        ).all()

        child_ids = [r.child_id for r in relations]

        if not child_ids:
            return []

        # Fetch child profiles
        children = db.query(UserProfile).filter(
            UserProfile.user_id.in_(child_ids)
        ).all()

        return children

    @staticmethod
    def add_child(
        db: Session,
        parent_id: int,
        child_data,
    ) -> UserProfile:
        """
        Add a new child account.

        Args:
            db: Database session
            parent_id: Parent user ID
            child_data: Child creation data

        Returns:
            Created child profile
        """
        from app.schemas.parent import ChildCreate
        from app.services.user_service import UserService, UserProfileService

        # Check if child already exists
        existing_user = db.query(User).filter(
            User.username == f"child_{parent_id}_{child_data.real_name}"
        ).first()

        if existing_user:
            raise ValueError("Child account already exists")

        # Create child user account
        # Generate a username and temporary password
        import random
        import string

        temp_password = ''.join(random.choices(string.ascii_letters + string.digits, k=12))
        username = f"child_{parent_id}_{child_data.real_name}_{random.randint(1000, 9999)}"

        user_data = {
            "username": username,
            "password": temp_password,
            "user_type": "student",
            "email": f"{username}@temp.com",
        }

        user = UserService.create_user(db, user_data)

        # Create child profile
        profile_data = {
            "user_id": user.id,
            "real_name": child_data.real_name,
            "grade": child_data.grade,
            "class_id": child_data.class_id,
            "school_id": child_data.school_id,
            "birthday": child_data.birthday,
            "gender": child_data.gender,
            "avatar": child_data.avatar,
        }

        profile = UserProfileService.create_profile(db, user.id, profile_data)

        # Create parent-child relation
        relation = UserRelation(
            parent_id=parent_id,
            child_id=user.id,
            relationship=child_data.relationship,
            is_verified=True,  # Auto-verify for parent-created accounts
        )

        db.add(relation)
        db.commit()

        # Add interests and weak subjects to profile's JSON fields
        if child_data.interests or child_data.weak_subjects:
            profile.interests = child_data.interests or []
            profile.weak_subjects = child_data.weak_subjects or []
            db.commit()

        return profile

    @staticmethod
    def update_child_profile(
        db: Session,
        child_id: int,
        update_data,
    ) -> UserProfile:
        """
        Update child profile information.

        Args:
            db: Database session
            child_id: Child user ID
            update_data: Update data

        Returns:
            Updated profile
        """
        profile = db.query(UserProfile).filter(
            UserProfile.user_id == child_id
        ).first()

        if not profile:
            raise ValueError("Child profile not found")

        # Update fields
        update_dict = update_data.model_dump(exclude_unset=True)

        for field, value in update_dict.items():
            if hasattr(profile, field) and value is not None:
                setattr(profile, field, value)

        profile.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(profile)

        return profile

    @staticmethod
    def get_child_details(db: Session, child_id: int) -> Optional[UserProfile]:
        """
        Get detailed child profile.

        Args:
            db: Database session
            child_id: Child user ID

        Returns:
            Child profile or None
        """
        return db.query(UserProfile).filter(
            UserProfile.user_id == child_id
        ).first()


class TimeLimitService:
    """Time limit service for managing usage control."""

    @staticmethod
    def create_limit(
        db: Session,
        parent_id: int,
        limit_data,
    ) -> dict:
        """
        Create a time limit rule.

        Args:
            db: Database session
            parent_id: Parent user ID
            limit_data: Time limit creation data

        Returns:
            Created time limit
        """
        # For now, return a mock response
        # In production, would create TimeLimit record in database
        return {
            "id": 1,
            "user_id": parent_id,
            "daily_minutes": limit_data.daily_minutes,
            "weekdays_only": limit_data.weekdays_only,
            "start_time": limit_data.start_time,
            "end_time": limit_data.end_time,
            "allowed_apps": limit_data.allowed_apps,
            "applies_to": limit_data.applies_to,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }

    @staticmethod
    def get_limits(db: Session, parent_id: int) -> List[dict]:
        """
        Get all time limits for a parent.

        Args:
            db: Database session
            parent_id: Parent user ID

        Returns:
            List of time limits
        """
        # For now, return empty list
        # In production, would fetch from database
        return []

    @staticmethod
    def update_limit(
        db: Session,
        limit_id: int,
        update_data,
    ) -> dict:
        """
        Update a time limit.

        Args:
            db: Database session
            limit_id: Time limit ID
            update_data: Update data

        Returns:
            Updated time limit
        """
        # For now, return mock response
        return {
            "id": limit_id,
            "daily_minutes": update_data.daily_minutes,
            "weekdays_only": update_data.weekdays_only,
            "updated_at": datetime.utcnow(),
        }

    @staticmethod
    def delete_limit(db: Session, limit_id: int) -> bool:
        """
        Delete a time limit.

        Args:
            db: Database session
            limit_id: Time limit ID

        Returns:
            True if deleted, False otherwise
        """
        # For now, return True
        return True


class LearningReportService:
    """Learning report service for generating reports."""

    @staticmethod
    def generate_report(
        db: Session,
        report_request,
    ) -> dict:
        """
        Generate a learning report.

        Args:
            db: Database session
            report_request: Report request data

        Returns:
            Generated report
        """
        child_id = report_request.child_id
        start_date = report_request.start_date
        end_date = report_request.end_date or start_date + timedelta(days=1)

        # Get learning records in date range
        records = db.query(LearningRecord).filter(
            LearningRecord.user_id == child_id,
            LearningRecord.started_at >= start_date,
            LearningRecord.started_at <= end_date
        ).all()

        # Calculate total study time
        total_study_minutes = sum([r.study_minutes or 0 for r in records])

        # Get exercise records
        exercise_records = db.query(ExerciseRecord).filter(
            ExerciseRecord.user_id == child_id,
            ExerciseRecord.created_at >= start_date,
            ExerciseRecord.created_at <= end_date
        ).all()

        total_exercises = len(exercise_records)
        total_questions = sum([r.question_count or 0 for r in exercise_records])
        correct_count = sum([r.correct_count or 0 for r in exercise_records])
        total_correct_rate = (correct_count / total_questions * 100) if total_questions > 0 else 0

        # Get completed lessons
        lesson_records = db.query(ContentProgress).filter(
            ContentProgress.user_id == child_id,
            ContentProgress.is_completed == True,
            ContentProgress.updated_at >= start_date,
            ContentProgress.updated_at <= end_date
        ).all()

        completed_lessons = len(lesson_records)

        # Calculate active days (unique days with activity)
        active_days = len(set([r.started_at.date() for r in records]))

        # Subject-wise statistics
        subject_stats = []
        subject_records = db.query(
            LearningRecord.subject,
            func.count(LearningRecord.id).label('count'),
            func.sum(LearningRecord.study_minutes).label('minutes')
        ).filter(
            LearningRecord.user_id == child_id,
            LearningRecord.started_at >= start_date,
            LearningRecord.started_at <= end_date
        ).group_by(LearningRecord.subject).all()

        for subject, count, minutes in subject_records:
            # Get subject-specific exercise accuracy
            subject_exercises = [r for r in exercise_records if r.subject == subject]
            subject_questions = sum([r.question_count or 0 for r in subject_exercises])
            subject_correct = sum([r.correct_count or 0 for r in subject_exercises])
            subject_accuracy = (subject_correct / subject_questions * 100) if subject_questions > 0 else 0

            subject_stats.append({
                "subject": subject,
                "study_minutes": int(minutes or 0),
                "exercises": count,
                "accuracy": float(f"{subject_accuracy:.2f}"),
            })

        # Generate suggestions based on performance
        suggestions = []

        if total_correct_rate < 60:
            suggestions.append("建议加强基础知识复习，重点关注错题本中的题目")
        elif total_correct_rate < 80:
            suggestions.append("正确率尚可，建议继续练习以提高熟练度")

        if total_study_minutes < 30:
            suggestions.append("学习时间偏短，建议增加每日学习时长")
        elif total_study_minutes > 120:
            suggestions.append("学习时间较长，注意劳逸结合")

        # Get weak subjects
        if subject_stats:
            min_accuracy_subject = min(subject_stats, key=lambda x: x['accuracy'])
            if min_accuracy_subject['accuracy'] < 70:
                suggestions.append(f"建议重点加强{min_accuracy_subject['subject']}科目的学习")

        return {
            "id": 1,  # Mock ID
            "parent_id": 0,  # Will be set by API
            "child_id": child_id,
            "report_type": report_request.report_type,
            "start_date": start_date,
            "end_date": end_date,
            "total_study_minutes": total_study_minutes,
            "total_exercises": total_exercises,
            "total_correct_rate": float(f"{total_correct_rate:.2f}"),
            "completed_lessons": completed_lessons,
            "active_days": active_days,
            "subject_stats": subject_stats,
            "suggestions": suggestions,
            "generated_at": datetime.utcnow(),
        }


class StudyGoalService:
    """Study goal service for managing goals."""

    @staticmethod
    def create_goal(
        db: Session,
        goal_data,
    ) -> dict:
        """
        Create a study goal.

        Args:
            db: Database session
            goal_data: Goal creation data

        Returns:
            Created goal
        """
        # For now, return mock response
        # In production, would create StudyGoal record
        return {
            "id": 1,
            "child_id": goal_data.child_id,
            "subject": goal_data.subject,
            "target_score": goal_data.target_score,
            "target_minutes": goal_data.target_minutes,
            "current_progress": 0.0,
            "status": "active",
            "created_at": datetime.utcnow(),
        }

    @staticmethod
    def list_goals(
        db: Session,
        parent_id: int,
        child_id: Optional[int] = None,
        status: Optional[str] = None,
    ) -> List[dict]:
        """
        List study goals.

        Args:
            db: Database session
            parent_id: Parent user ID
            child_id: Filter by child ID
            status: Filter by status

        Returns:
            List of goals
        """
        # For now, return empty list
        # In production, would fetch from database
        return []

    @staticmethod
    def update_goal(
        db: Session,
        goal_id: int,
        update_data: dict,
    ) -> Optional[dict]:
        """
        Update a study goal.

        Args:
            db: Database session
            goal_id: Goal ID
            update_data: Fields to update

        Returns:
            Updated goal or None
        """
        # For now, return mock response
        return {
            "id": goal_id,
            **update_data,
            "updated_at": datetime.utcnow(),
        }

    @staticmethod
    def delete_goal(db: Session, goal_id: int) -> bool:
        """
        Delete a study goal.

        Args:
            db: Database session
            goal_id: Goal ID

        Returns:
            True if deleted, False otherwise
        """
        # For now, return True
        return True


class NotificationSettingsService:
    """Notification settings service."""

    @staticmethod
    def get_settings(
        db: Session,
        parent_id: int,
        child_user_id: Optional[int] = None,
    ) -> dict:
        """
        Get notification settings.

        Args:
            db: Database session
            parent_id: Parent user ID
            child_user_id: Child user ID (optional)

        Returns:
            Notification settings
        """
        # For now, return default settings
        return {
            "parent_id": parent_id,
            "child_user_id": child_user_id,
            "enable_push": True,
            "enable_email": True,
            "enable_sms": False,
            "study_reminder": True,
            "homework_reminder": True,
            "achievement_reminder": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }

    @staticmethod
    def update_settings(
        db: Session,
        parent_id: int,
        child_user_id: Optional[int],
        settings_data,
    ) -> dict:
        """
        Update notification settings.

        Args:
            db: Database session
            parent_id: Parent user ID
            child_user_id: Child user ID
            settings_data: Settings to update

        Returns:
            Updated settings
        """
        # For now, return mock response
        return {
            "parent_id": parent_id,
            "child_user_id": child_user_id,
            **settings_data.model_dump(),
            "updated_at": datetime.utcnow(),
        }
