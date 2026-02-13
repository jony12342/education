"""
Learning system API endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.learning import (
    ExerciseRecordCreate, ExerciseRecordResponse,
    WrongQuestionCreate, WrongQuestionResponse,
    StudyPlanCreate, StudyPlanResponse,
    NoteCreate, NoteUpdate, NoteResponse,
    AchievementResponse,
    LearningStreakResponse,
)
from app.services.learning_service import (
    ExerciseRecordService,
    WrongQuestionService,
    StudyPlanService,
    NoteService,
    AchievementService,
    LearningStreakService,
)
from app.utils.deps import get_current_user


router = APIRouter(prefix="/learning", tags=["Learning System"])


# ==================== Exercise Records ====================

@router.post("/exercises", response_model=ExerciseRecordResponse, status_code=status.HTTP_201_CREATED)
def start_exercise(
    exercise_data: ExerciseRecordCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Start a new exercise/practice session.

    Requires authentication.
    """
    record = ExerciseRecordService.create_exercise_record(
        db, current_user.id, exercise_data
    )

    return record


@router.post("/exercises/{record_id}/finish", response_model=ExerciseRecordResponse)
def finish_exercise(
    record_id: int,
    time_spent: int = Query(..., gt=0, description="Time spent in seconds"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Finish an exercise session and calculate score.

    Requires authentication.
    """
    from app.services.learning_service import ExerciseRecordService

    record = ExerciseRecordService.get_exercise_record(db, record_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exercise record not found"
        )

    if record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to finish this exercise"
        )

    finished_record = ExerciseRecordService.finish_exercise_record(
        db, record, time_spent
    )

    return finished_record


@router.get("/exercises", response_model=list[ExerciseRecordResponse])
def list_my_exercises(
    exercise_type: Optional[str] = Query(None, description="Filter by type"),
    subject: Optional[str] = Query(None, description="Filter by subject"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    List current user's exercise records.

    Requires authentication.
    """
    records, total = ExerciseRecordService.list_exercise_records(
        db, current_user.id, skip, limit, exercise_type, subject
    )

    return records


# ==================== Wrong Questions ====================

@router.post("/wrong-questions", response_model=WrongQuestionResponse, status_code=status.HTTP_201_CREATED)
def add_wrong_question(
    wq_data: WrongQuestionCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Add question to wrong question collection.

    Requires authentication.
    """
    wq = WrongQuestionService.add_wrong_question(db, current_user.id, wq_data)

    return wq


@router.get("/wrong-questions", response_model=list[WrongQuestionResponse])
def list_wrong_questions(
    subject: Optional[str] = Query(None, description="Filter by subject"),
    error_type: Optional[str] = Query(None, description="Filter by error type"),
    is_mastered: bool = Query(False, description="Filter by mastery status"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    List current user's wrong questions.

    Requires authentication.
    """
    wqs, total = WrongQuestionService.list_wrong_questions(
        db, current_user.id, skip, limit, subject, error_type, is_mastered
    )

    return wqs


@router.put("/wrong-questions/{wq_id}/review", response_model=WrongQuestionResponse)
def review_wrong_question(
    wq_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Mark wrong question as reviewed.

    Requires authentication.
    """
    wq = WrongQuestionService.get_wrong_question(db, wq_id)
    if not wq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wrong question not found"
        )

    if wq.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to review this wrong question"
        )

    reviewed_wq = WrongQuestionService.mark_reviewed(db, wq)
    return reviewed_wq


@router.put("/wrong-questions/{wq_id}/master", response_model=WrongQuestionResponse)
def master_wrong_question(
    wq_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Mark wrong question as mastered.

    Requires authentication.
    """
    wq = WrongQuestionService.get_wrong_question(db, wq_id)
    if not wq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wrong question not found"
        )

    if wq.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to master this wrong question"
        )

    mastered_wq = WrongQuestionService.mark_mastered(db, wq)
    return mastered_wq


# ==================== Study Plans ====================

@router.post("/study-plans", response_model=StudyPlanResponse, status_code=status.HTTP_201_CREATED)
def create_study_plan(
    plan_data: StudyPlanCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Create a new study plan.

    Requires authentication.
    """
    plan = StudyPlanService.create_study_plan(db, current_user.id, plan_data)
    return plan


@router.get("/study-plans", response_model=list[StudyPlanResponse])
def list_study_plans(
    status: Optional[str] = Query(None, description="Filter by status"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    List current user's study plans.

    Requires authentication.
    """
    plans, total = StudyPlanService.list_study_plans(
        db, current_user.id, skip, limit, status
    )

    return plans


@router.put("/study-plans/{plan_id}/progress", response_model=StudyPlanResponse)
def update_plan_progress(
    plan_id: int,
    completed_content_ids: list[int] = Query(..., description="List of completed content IDs"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update study plan progress.

    Requires authentication.
    """
    from app.services.learning_service import StudyPlanService

    plan = StudyPlanService.get_study_plan(db, plan_id)
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study plan not found"
        )

    if plan.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this plan"
        )

    updated_plan = StudyPlanService.update_plan_progress(
        db, plan, completed_content_ids
    )

    return updated_plan


# ==================== Notes ====================

@router.post("/notes", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(
    note_data: NoteCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Create a new note.

    Requires authentication.
    """
    note = NoteService.create_note(db, current_user.id, note_data)
    return note


@router.get("/notes", response_model=list[NoteResponse])
def list_notes(
    folder: Optional[str] = Query(None, description="Filter by folder"),
    note_type: Optional[str] = Query(None, description="Filter by note type"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    List current user's notes.

    Requires authentication.
    """
    notes, total = NoteService.list_notes(
        db, current_user.id, skip, limit, folder, note_type
    )

    return notes


@router.get("/notes/{note_id}", response_model=NoteResponse)
def get_note(
    note_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get note by ID.

    Requires authentication.
    """
    note = NoteService.get_note(db, note_id)
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found"
        )

    if note.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to view this note"
        )

    return note


@router.put("/notes/{note_id}", response_model=NoteResponse)
def update_note(
    note_id: int,
    note_data: NoteUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update note.

    Requires authentication.
    """
    note = NoteService.get_note(db, note_id)
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found"
        )

    if note.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this note"
        )

    updated_note = NoteService.update_note(db, note, note_data)
    return updated_note


@router.delete("/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(
    note_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Delete note.

    Requires authentication.
    """
    note = NoteService.get_note(db, note_id)
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found"
        )

    if note.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this note"
        )

    NoteService.delete_note(db, note)
    return {"message": "Note deleted successfully"}


# ==================== Achievements ====================

@router.get("/achievements", response_model=list[AchievementResponse])
def list_achievements(
    category: Optional[str] = Query(None, description="Filter by category"),
    is_achieved: Optional[bool] = Query(None, description="Filter by achievement status"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    List current user's achievements.

    Requires authentication.
    """
    achievements, total = AchievementService.list_achievements(
        db, current_user.id, skip, limit, category, is_achieved
    )

    return achievements


@router.get("/achievements/streak", response_model=LearningStreakResponse)
def get_learning_streak(
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get current user's learning streak.

    Requires authentication.
    """
    from app.services.learning_service import LearningStreakService

    streak = LearningStreakService.get_streak(db, current_user.id)

    if not streak:
        # Create new streak record
        streak = LearningStreakService.record_activity(db, current_user.id, 0)

    return streak


@router.post("/achievements/check", response_model=AchievementResponse)
def check_achievement(
    code: str,
    progress_increment: float = Query(0, ge=0, le=100, description="Progress increment (0-100)"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Check and update achievement progress.

    Requires authentication.
    """
    achievement = AchievementService.check_and_update_achievement(
        db, current_user.id, code, progress_increment
    )

    return achievement
