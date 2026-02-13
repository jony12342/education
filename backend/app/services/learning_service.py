"""
Learning system service layer for business logic.
"""
from typing import Optional, List, Tuple
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_

from app.models.learning import (
    ExerciseRecord, WrongQuestion, StudyPlan,
    Homework, HomeworkSubmission, Note,
    Achievement, LearningStreak,
)
from app.models.content import Question
from app.schemas.learning import (
    ExerciseRecordCreate,
    WrongQuestionCreate, WrongQuestionUpdate,
    StudyPlanCreate, StudyPlanUpdate,
    HomeworkSubmissionCreate,
    NoteCreate, NoteUpdate,
    AchievementCreate,
)


class ExerciseRecordService:
    """Exercise record service for managing practice and test records."""

    @staticmethod
    def get_exercise_record(db: Session, record_id: int) -> Optional[ExerciseRecord]:
        """Get exercise record by ID."""
        return db.query(ExerciseRecord).filter(ExerciseRecord.id == record_id).first()

    @staticmethod
    def list_exercise_records(
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
        exercise_type: Optional[str] = None,
        subject: Optional[str] = None,
    ) -> Tuple[List[ExerciseRecord], int]:
        """List exercise records with pagination."""
        query = db.query(ExerciseRecord).filter(ExerciseRecord.user_id == user_id)

        if exercise_type:
            query = query.filter(ExerciseRecord.exercise_type == exercise_type)
        if subject:
            query = query.filter(ExerciseRecord.subject == subject)

        total = query.count()
        records = query.order_by(ExerciseRecord.started_at.desc()).offset(skip).limit(limit).all()

        return records, total

    @staticmethod
    def create_exercise_record(
        db: Session,
        user_id: int,
        record_data: ExerciseRecordCreate,
    ) -> ExerciseRecord:
        """Create new exercise record."""
        # Fetch questions and calculate max score
        questions = db.query(Question).filter(Question.id.in_(record_data.questions)).all()

        total_score = sum(q.difficulty_score or 1 for q in questions)
        max_score = 100  # Normalize to 100

        record = ExerciseRecord(
            user_id=user_id,
            exercise_type=record_data.exercise_type,
            subject=record_data.subject,
            grade=record_data.grade,
            question_count=len(record_data.questions),
            questions=record_data.questions,
            total_score=total_score,
            max_score=max_score,
            answers=record_data.answers,
            duration=0,  # Will be updated on finish
            time_limit=record_data.time_limit,
            started_at=datetime.utcnow(),
            source=record_data.source,
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return record

    @staticmethod
    def finish_exercise_record(
        db: Session,
        record: ExerciseRecord,
        time_spent: int,
    ) -> ExerciseRecord:
        """Mark exercise record as finished and calculate score."""
        # Fetch questions to calculate score
        questions = db.query(Question).filter(Question.id.in_(record.questions)).all()

        correct_count = 0
        wrong_count = 0
        unanswered_count = 0
        wrong_question_ids = []

        for q in questions:
            user_answer = record.answers.get(str(q.id))
            if user_answer is None:
                unanswered_count += 1
            elif isinstance(q.answer, list):
                # Multiple choice
                if set(user_answer) == set(q.answer):
                    correct_count += 1
                else:
                    wrong_count += 1
                    wrong_question_ids.append(q.id)
            elif user_answer == q.answer:
                correct_count += 1
            else:
                wrong_count += 1
                wrong_question_ids.append(q.id)

        # Calculate score
        if record.max_score > 0:
            score = int((correct_count / len(questions)) * record.max_score)
        else:
            score = correct_count

        # Update record
        record.correct_count = correct_count
        record.wrong_count = wrong_count
        record.unanswered_count = unanswered_count
        record.wrong_questions = wrong_question_ids
        record.total_score = score
        record.finished_at = datetime.utcnow()
        record.duration = time_spent

        db.commit()
        db.refresh(record)

        return record


class WrongQuestionService:
    """Wrong question service for managing mistake collection."""

    @staticmethod
    def get_wrong_question(db: Session, wq_id: int) -> Optional[WrongQuestion]:
        """Get wrong question by ID."""
        return db.query(WrongQuestion).filter(WrongQuestion.id == wq_id).first()

    @staticmethod
    def list_wrong_questions(
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
        subject: Optional[str] = None,
        error_type: Optional[str] = None,
        is_mastered: bool = False,
    ) -> Tuple[List[WrongQuestion], int]:
        """List wrong questions with pagination."""
        query = db.query(WrongQuestion).filter(
            WrongQuestion.user_id == user_id
        )

        if subject:
            query = query.join(Question, Question.id == WrongQuestion.question_id).filter(Question.subject == subject)
        if error_type:
            query = query.filter(WrongQuestion.error_type == error_type)
        if is_mastered is not None:
            query = query.filter(WrongQuestion.is_mastered == is_mastered)

        total = query.count()
        wqs = query.order_by(WrongQuestion.created_at.desc()).offset(skip).limit(limit).all()

        return wqs, total

    @staticmethod
    def add_wrong_question(
        db: Session,
        user_id: int,
        wq_data: WrongQuestionCreate,
    ) -> WrongQuestion:
        """Add question to wrong question collection."""
        # Check if already exists
        existing = db.query(WrongQuestion).filter(
            WrongQuestion.user_id == user_id,
            WrongQuestion.question_id == wq_data.question_id
        ).first()

        if existing:
            # Update existing
            existing.user_answer = wq_data.user_answer
            existing.wrong_reason = wq_data.wrong_reason
            existing.error_type = wq_data.error_type
            existing.updated_at = datetime.utcnow()
            db.commit()
            db.refresh(existing)
            return existing

        # Get question for snapshot
        question = db.query(Question).filter(Question.id == wq_data.question_id).first()

        wrong_q = WrongQuestion(
            user_id=user_id,
            question_id=wq_data.question_id,
            question_snapshot={
                'id': question.id,
                'type': question.question_type,
                'subject': question.subject,
                'content': question.content,
                'options': question.options,
                'answer': question.answer,
            } if question else None,
            user_answer=wq_data.user_answer,
            correct_answer=question.answer if question else {},
            wrong_reason=wq_data.wrong_reason,
            error_type=wq_data.error_type,
            source=wq_data.source,
            review_count=0,
        )

        db.add(wrong_q)
        db.commit()
        db.refresh(wrong_q)

        return wrong_q

    @staticmethod
    def mark_reviewed(db: Session, wq: WrongQuestion) -> WrongQuestion:
        """Mark wrong question as reviewed."""
        wq.review_count += 1
        wq.reviewed_at = datetime.utcnow()
        wq.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(wq)

        return wq

    @staticmethod
    def mark_mastered(db: Session, wq: WrongQuestion) -> WrongQuestion:
        """Mark wrong question as mastered."""
        wq.is_mastered = True
        wq.mastered_at = datetime.utcnow()
        wq.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(wq)

        return wq


class StudyPlanService:
    """Study plan service for managing learning plans."""

    @staticmethod
    def get_study_plan(db: Session, plan_id: int) -> Optional[StudyPlan]:
        """Get study plan by ID."""
        return db.query(StudyPlan).filter(StudyPlan.id == plan_id).first()

    @staticmethod
    def list_study_plans(
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
        status: Optional[str] = None,
    ) -> Tuple[List[StudyPlan], int]:
        """List study plans with pagination."""
        query = db.query(StudyPlan).filter(StudyPlan.user_id == user_id)

        if status:
            query = query.filter(StudyPlan.status == status)

        total = query.count()
        plans = query.order_by(StudyPlan.created_at.desc()).offset(skip).limit(limit).all()

        return plans, total

    @staticmethod
    def create_study_plan(
        db: Session,
        user_id: int,
        plan_data: StudyPlanCreate,
    ) -> StudyPlan:
        """Create new study plan."""
        plan = StudyPlan(
            user_id=user_id,
            name=plan_data.name,
            description=plan_data.description,
            subjects=plan_data.subjects,
            target_score=plan_data.target_score,
            daily_minutes=plan_data.daily_minutes,
            weekly_days=plan_data.weekly_days,
            start_date=plan_data.start_date,
            end_date=plan_data.end_date,
            content_ids=plan_data.content_ids,
            milestones=plan_data.milestones,
            priority=plan_data.priority,
            total_content=len(plan_data.content_ids),
            completed_content=0,
            progress_percentage=0.0,
            status='active',
        )

        db.add(plan)
        db.commit()
        db.refresh(plan)

        return plan

    @staticmethod
    def update_plan_progress(
        db: Session,
        plan: StudyPlan,
        completed_content_ids: List[int],
    ) -> StudyPlan:
        """Update study plan progress."""
        # Update completed content IDs
        content_ids_set = set(plan.content_ids or [])
        completed_set = set(completed_content_ids)

        newly_completed = [cid for cid in completed_set if cid not in content_ids_set]

        if newly_completed:
            # Update plan content IDs (merge with existing)
            existing_content_ids = set(plan.content_ids or [])
            updated_content_ids = list(existing_content_ids | set(completed_content_ids))
            plan.content_ids = updated_content_ids

        plan.completed_content = len(updated_content_ids)

        if plan.total_content > 0:
            plan.progress_percentage = (plan.completed_content / plan.total_content) * 100

            if plan.progress_percentage >= 100:
                plan.status = 'completed'

        plan.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(plan)

        return plan


class NoteService:
    """Note service for managing user notes."""

    @staticmethod
    def get_note(db: Session, note_id: int) -> Optional[Note]:
        """Get note by ID."""
        return db.query(Note).filter(Note.id == note_id).first()

    @staticmethod
    def list_notes(
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
        folder: Optional[str] = None,
        note_type: Optional[str] = None,
    ) -> Tuple[List[Note], int]:
        """List notes with pagination."""
        query = db.query(Note).filter(Note.user_id == user_id)

        if folder:
            query = query.filter(Note.folder == folder)
        if note_type:
            query = query.filter(Note.note_type == note_type)

        total = query.count()
        notes = query.order_by(Note.created_at.desc()).offset(skip).limit(limit).all()

        return notes, total

    @staticmethod
    def create_note(
        db: Session,
        user_id: int,
        note_data: NoteCreate,
    ) -> Note:
        """Create new note."""
        note = Note(
            user_id=user_id,
            title=note_data.title,
            content=note_data.content,
            note_type=note_data.note_type,
            content_type=note_data.content_type,
            content_id=note_data.content_id,
            folder=note_data.folder,
            tags=note_data.tags,
            images=note_data.images,
            audio=note_data.audio,
            is_shared=note_data.is_shared,
        )

        db.add(note)
        db.commit()
        db.refresh(note)

        return note

    @staticmethod
    def update_note(db: Session, note: Note, note_data: NoteUpdate) -> Note:
        """Update note."""
        update_data = note_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(note, field, value)

        if note_data.is_shared is not None and note.is_shared != note_data.is_shared:
            if note_data.is_shared:
                note.shared_at = datetime.utcnow()
            else:
                note.shared_at = None

        note.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(note)

        return note

    @staticmethod
    def delete_note(db: Session, note: Note) -> bool:
        """Delete note."""
        db.delete(note)
        db.commit()
        return True


class AchievementService:
    """Achievement service for managing user achievements."""

    @staticmethod
    def get_achievement(db: Session, achievement_id: int) -> Optional[Achievement]:
        """Get achievement by ID."""
        return db.query(Achievement).filter(Achievement.id == achievement_id).first()

    @staticmethod
    def list_achievements(
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
        category: Optional[str] = None,
        is_achieved: Optional[bool] = None,
    ) -> Tuple[List[Achievement], int]:
        """List achievements with pagination."""
        query = db.query(Achievement).filter(Achievement.user_id == user_id)

        if category:
            query = query.filter(Achievement.category == category)
        if is_achieved is not None:
            query = query.filter(Achievement.is_achieved == is_achieved)

        total = query.count()
        achievements = query.order_by(Achievement.display_order.asc()).offset(skip).limit(limit).all()

        return achievements, total

    @staticmethod
    def check_and_update_achievement(
        db: Session,
        user_id: int,
        code: str,
        progress_increment: float = 0,
    ) -> Optional[Achievement]:
        """Check and update achievement progress."""
        achievement = db.query(Achievement).filter(
            Achievement.user_id == user_id,
            Achievement.code == code
        ).first()

        if not achievement or achievement.is_achieved:
            return achievement

        # Update progress
        achievement.progress = min(100.0, achievement.progress + progress_increment)

        if achievement.progress >= 100:
            achievement.is_achieved = True
            achievement.achieved_at = datetime.utcnow()

        achievement.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(achievement)

        return achievement


class LearningStreakService:
    """Learning streak service for gamification."""

    @staticmethod
    def get_streak(db: Session, user_id: int) -> Optional[LearningStreak]:
        """Get learning streak by user ID."""
        return db.query(LearningStreak).filter(LearningStreak.user_id == user_id).first()

    @staticmethod
    def record_activity(
        db: Session,
        user_id: int,
        minutes: int,
    ) -> LearningStreak:
        """Record learning activity and update streak."""
        streak = LearningStreakService.get_streak(db, user_id)
        today = datetime.utcnow().date()

        if not streak:
            streak = LearningStreak(
                user_id=user_id,
                current_streak=1,
                last_activity_date=today,
                best_streak=1,
                best_streak_start=today,
                best_streak_end=today,
                total_days=1,
                total_minutes=minutes,
            )
            db.add(streak)
        else:
            # Check if streak continues
            if streak.last_activity_date:
                last_date = streak.last_activity_date
                if last_date == today:
                    # Already recorded today, just update minutes
                    streak.total_minutes += minutes
                elif (today - last_date).days == 1:
                    # Consecutive day
                    streak.current_streak += 1
                    streak.total_days += 1
                    streak.total_minutes += minutes

                    # Update best streak
                    if streak.current_streak > streak.best_streak:
                        streak.best_streak = streak.current_streak
                        streak.best_streak_start = streak.last_activity_date
                        streak.best_streak_end = today
                else:
                    # Streak broken, reset
                    streak.current_streak = 1
                    streak.total_days += 1
                    streak.total_minutes = minutes
            else:
                # First activity
                streak.current_streak = 1
                streak.last_activity_date = today
                streak.total_days = 1
                streak.total_minutes = minutes

        db.commit()
        db.refresh(streak)

        return streak
