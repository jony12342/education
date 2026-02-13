"""
Teacher service layer for business logic.
"""
from typing import Optional, List, Tuple
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_

from app.models.learning import Homework, HomeworkSubmission
from app.models.user import User, UserProfile, Class
from app.models.content import Question
from app.schemas.teacher import (
    HomeworkCreate,
    HomeworkUpdate,
    GradeSubmissionsRequest,
)


class TeacherService:
    """Teacher service for managing teacher-related business logic."""

    @staticmethod
    def get_classes(db: Session, teacher_id: int) -> List[Class]:
        """
        Get all classes taught by teacher.

        Args:
            db: Database session
            teacher_id: Teacher user ID

        Returns:
            List of classes
        """
        from app.services.user_service import UserProfileService

        # Get teacher profile
        profile = UserProfileService.get_profile(db, teacher_id)
        if not profile:
            return []

        # Get class IDs from profile
        class_ids = profile.grades if profile.grades else []

        # Fetch classes
        if class_ids:
            classes = db.query(Class).filter(
                Class.id.in_(class_ids)
            ).all()

            return classes

    @staticmethod
    def create_homework(
        db: Session,
        teacher_id: int,
        homework_data: HomeworkCreate,
    ) -> Homework:
        """
        Create new homework assignment.

        Args:
            db: Database session
            teacher_id: Teacher user ID
            homework_data: Homework creation data

        Returns:
            Created homework object
        """
        homework = Homework(
            teacher_id=teacher_id,
            class_id=homework_data.class_id,
            title=homework_data.title,
            description=homework_data.description,
            subject=homework_data.subject,
            grade=homework_data.grade,
            question_count=len(homework_data.question_ids),
            questions=homework_data.question_ids,
            assigned_at=homework_data.assigned_at,
            deadline=homework_data.deadline,
            total_score=homework_data.total_score,
            pass_score=homework_data.pass_score,
            weight=homework_data.weight,
            ai_graded=homework_data.ai_graded,
            auto_release=homework_data.auto_release,
            attachments=homework_data.attachments,
            status='active',
        )

        db.add(homework)
        db.commit()
        db.refresh(homework)

        return homework

    @staticmethod
    def update_homework(
        db: Session,
        homework: Homework,
        homework_data: HomeworkUpdate,
    ) -> Homework:
        """
        Update existing homework.

        Args:
            db: Database session
            homework: Homework object
            homework_data: Updated homework data

        Returns:
            Updated homework object
        """
        update_data = homework_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            if hasattr(homework, field) and value is not None:
                setattr(homework, field, value)

        homework.updated_at = datetime.utcnow()

        db.commit()
        db.refresh(homework)

        return homework

    @staticmethod
    def get_homework_submissions(
        db: Session,
        homework_id: int,
    ) -> List[HomeworkSubmission]:
        """
        Get all submissions for a homework.

        Args:
            db: Database session
            homework_id: Homework ID

        Returns:
            List of homework submissions
        """
        submissions = db.query(HomeworkSubmission).filter(
            HomeworkSubmission.homework_id == homework_id
        ).order_by(HomeworkSubmission.submitted_at.desc()).all()

        return submissions

    @staticmethod
    def grade_submission(
        db: Session,
        submission: HomeworkSubmission,
        score: int,
        feedback: Optional[str] = None,
    ) -> HomeworkSubmission:
        """
        Grade a homework submission.

        Args:
            db: Database session
            submission: HomeworkSubmission object
            score: Score (0-100)
            feedback: Teacher feedback

        Returns:
            Updated submission object
        """
        submission.score = score
        submission.teacher_feedback = feedback
        submission.status = 'graded'

        db.commit()
        db.refresh(submission)

        return submission

    @staticmethod
    def batch_grade_submissions(
        db: Session,
        homework_id: int,
        grade_data: GradeSubmissionsRequest,
    ) -> int:
        """
        Batch grade multiple homework submissions.

        Args:
            db: Database session
            homework_id: Homework ID
            grade_data: Grade submissions request with scores and feedback

        Returns:
            Number of submissions graded
        """
        submissions = db.query(HomeworkSubmission).filter(
            HomeworkSubmission.homework_id == homework_id
        ).all()

        graded_count = 0
        for submission in submissions:
            if submission.student_id in grade_data.scores:
                score = grade_data.scores[submission.student_id]
                submission.score = score
                submission.status = 'graded'

                if submission.student_id in grade_data.feedback:
                    submission.teacher_feedback = grade_data.feedback[submission.student_id]

                graded_count += 1

        db.commit()
        return graded_count

    @staticmethod
    def get_class_statistics(
        db: Session,
        class_id: int,
    ) -> dict:
        """
        Get class statistics.

        Args:
            db: Database session
            class_id: Class ID

        Returns:
            Dictionary with class statistics
        """
        from app.models.user import User
        from app.models.content import ContentProgress
        from app.models.learning import LearningRecord, ExerciseRecord

        # Get total students
        total_students = db.query(UserProfile).filter(
            UserProfile.class_id == class_id,
            UserProfile.user_id == User.id
        ).filter(User.user_type == 'student').count()

        # Active students (active in last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        active_students = db.query(UserProfile).filter(
            UserProfile.class_id == class_id,
            UserProfile.user_id == User.id
        ).filter(User.user_type == 'student')\
            .join(LearningRecord, LearningRecord.user_id == UserProfile.user_id).filter(
            LearningRecord.started_at >= seven_days_ago
        ).distinct().count()

        # Homework statistics
        total_homework = db.query(Homework).filter(
            Homework.class_id == class_id
        ).count()

        submitted_homework = db.query(HomeworkSubmission).join(
            Homework, Homework.id == HomeworkSubmission.homework_id
        ).filter(Homework.class_id == class_id
        ).distinct().count()

        # Exercise statistics
        exercise_records = db.query(ExerciseRecord).join(
            User, User.id == ExerciseRecord.user_id
        ).join(UserProfile, UserProfile.user_id == User.id
        ).filter(UserProfile.class_id == class_id).all()

        total_exercises = len(exercise_records)
        correct_count = sum([r.correct_count or 0 for r in exercise_records])
        total_questions = sum([r.question_count or 0 for r in exercise_records])
        avg_correct_rate = (correct_count / total_questions * 100) if total_questions > 0 else 0

        return {
            "total_students": total_students,
            "active_students": active_students,
            "total_homework": total_homework,
            "submitted_homework": submitted_homework,
            "total_exercises": total_exercises,
            "average_correct_rate": float(f"{avg_correct_rate:.2f}"),
        }


class AnnouncementService:
    """Announcement service for managing class announcements."""

    @staticmethod
    def create_announcement(
        db: Session,
        teacher_id: int,
        title: str,
        content: str,
        target_type: str = 'all',
        target_grades: Optional[List[int]] = None,
        priority: str = 'normal',
        attachments: Optional[List[str]] = None,
    ) -> dict:
        """
        Create a new announcement.

        Args:
            db: Database session
            teacher_id: Teacher user ID
            title: Announcement title
            content: Content
            Other announcement fields

        Returns:
            Dictionary with created announcement ID
        """
        # In production, this would create an Announcement record
        return {
            "id": 1,
            "teacher_id": teacher_id,
            "title": title,
            "content": content,
            "target_type": target_type,
            "target_grades": target_grades,
            "priority": priority,
            "is_pinned": False,
            "created_at": datetime.utcnow(),
        }

    @staticmethod
    def get_announcements(
        db: Session,
        teacher_id: int,
        class_id: Optional[int] = None,
        limit: int = 20,
    ) -> List[dict]:
        """
        Get announcements for teacher's classes.

        Args:
            db: Database session
            teacher_id: Teacher user ID
            class_id: Filter by class ID (optional)
            limit: Number of records

        Returns:
            List of announcements
        """
        # In production, fetch from database
        # For now, returning empty list
        return []

    @staticmethod
    def update_announcement(
        db: Session,
        announcement_id: int,
        title: Optional[str] = None,
        content: Optional[str] = None,
        priority: Optional[str] = None,
        is_pinned: Optional[bool] = None,
    ) -> dict:
        """
        Update announcement.

        Args:
            db: Database session
            announcement_id: Announcement ID
            Fields to update

        Returns:
            Dictionary with updated announcement info
        """
        # In production, this would update the announcement
        return {
            "id": announcement_id,
            "title": title,
            "content": content,
            "priority": priority,
            "is_pinned": is_pinned,
            "updated_at": datetime.utcnow(),
        }

    @staticmethod
    def delete_announcement(
        db: Session,
        announcement_id: int,
    ) -> bool:
        """
        Delete announcement.

        Args:
            db: Database session
            announcement_id: Announcement ID

        Returns:
            True if deleted, False otherwise
        """
        # In production, this would delete the announcement
        return True
