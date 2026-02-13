"""
Parent management API endpoints.
"""
from typing import Optional, List
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Query

from app.core.database import get_db
from app.schemas.parent import (
    ChildProfileResponse,
    ChildCreate,
    ChildUpdate,
    TimeLimitResponse,
    TimeLimitCreate,
    TimeLimitUpdate,
    LearningReportRequest,
    LearningReportResponse,
    StudyGoalCreate,
    StudyGoalResponse,
    NotificationSettings,
    NotificationSettingsResponse,
)
from app.services.parent_service import (
    ParentService,
    TimeLimitService,
    LearningReportService,
    StudyGoalService,
)
from app.utils.deps import get_current_parent, get_current_user
from sqlalchemy.orm import Session


router = APIRouter(prefix="/parent", tags=["Parent Management"])


# ==================== Child Management ====================

@router.get("/children", response_model=List[ChildProfileResponse])
async def get_children(
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Get all children associated with the parent.

    Requires parent authentication.
    Returns list of child profiles.
    """
    try:
        children = ParentService.get_children(db, current_user.id)
        return children
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch children: {str(e)}"
        )


@router.post("/children", response_model=ChildProfileResponse)
async def add_child(
    child_data: ChildCreate,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Add a new child account.

    Requires parent authentication.
    - **real_name**: Child's real name
    - **grade**: Grade level (1-15)
    - **class_id**: Class ID (optional)
    - **school_id**: School ID (optional)
    - **birthday**: Date of birth
    - **gender**: Gender (male, female, other)
    - **interests**: List of interests
    - **weak_subjects**: List of weak subjects
    - **avatar**: Avatar URL
    - **relationship**: Relationship to parent (father, mother, grandfather, guardian)
    """
    try:
        child = ParentService.add_child(db, current_user.id, child_data)
        return ChildProfileResponse.model_validate(child)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to add child: {str(e)}"
        )


@router.put("/children/{child_id}", response_model=ChildProfileResponse)
async def update_child_profile(
    child_id: int,
    child_data: ChildUpdate,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Update child profile information.

    Requires parent authentication.
    - **child_id**: Child user ID
    """
    try:
        # Verify parent has access to this child
        from app.models.user import UserRelation

        relation = db.query(UserRelation).filter(
            UserRelation.parent_id == current_user.id,
            UserRelation.child_id == child_id
        ).first()

        if not relation:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this child"
            )

        updated_child = ParentService.update_child_profile(db, child_id, child_data)
        return ChildProfileResponse.model_validate(updated_child)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update child profile: {str(e)}"
        )


@router.get("/children/{child_id}", response_model=ChildProfileResponse)
async def get_child_details(
    child_id: int,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Get detailed information about a specific child.

    Requires parent authentication.
    - **child_id**: Child user ID
    """
    try:
        # Verify parent has access to this child
        from app.models.user import UserRelation

        relation = db.query(UserRelation).filter(
            UserRelation.parent_id == current_user.id,
            UserRelation.child_id == child_id
        ).first()

        if not relation:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this child"
            )

        child = ParentService.get_child_details(db, child_id)

        if not child:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Child not found"
            )

        return ChildProfileResponse.model_validate(child)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch child details: {str(e)}"
        )


@router.delete("/children/{child_id}")
async def remove_child(
    child_id: int,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Remove child from parent's account (dissociate, not delete).

    Requires parent authentication.
    - **child_id**: Child user ID
    """
    try:
        from app.models.user import UserRelation

        # Verify and delete relation
        relation = db.query(UserRelation).filter(
            UserRelation.parent_id == current_user.id,
            UserRelation.child_id == child_id
        ).first()

        if not relation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Child relation not found"
            )

        db.delete(relation)
        db.commit()

        return {"message": "Child removed successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to remove child: {str(e)}"
        )


# ==================== Real-time Monitoring ====================

@router.get("/children/{child_id}/activity")
async def get_child_activity(
    child_id: int,
    days: int = Query(7, ge=1, le=90, description="Number of days to fetch"),
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Get child's recent learning activity.

    Requires parent authentication.
    - **child_id**: Child user ID
    - **days**: Number of days to look back (default 7, max 90)
    """
    try:
        # Verify parent has access to this child
        from app.models.user import UserRelation
        from app.models.learning import LearningRecord
        from datetime import datetime, timedelta

        relation = db.query(UserRelation).filter(
            UserRelation.parent_id == current_user.id,
            UserRelation.child_id == child_id
        ).first()

        if not relation:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this child"
            )

        # Get activity date range
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)

        # Fetch learning records
        records = db.query(LearningRecord).filter(
            LearningRecord.user_id == child_id,
            LearningRecord.started_at >= start_date,
            LearningRecord.started_at <= end_date
        ).order_by(LearningRecord.started_at.desc()).all()

        # Group by date
        activity_by_date = {}
        for record in records:
            date_key = record.started_at.date().isoformat()
            if date_key not in activity_by_date:
                activity_by_date[date_key] = {
                    "date": date_key,
                    "total_minutes": 0,
                    "exercises": 0,
                    "lessons": 0,
                    "activities": []
                }

            activity_by_date[date_key]["total_minutes"] += record.study_minutes or 0

            if record.activity_type == "exercise_complete":
                activity_by_date[date_key]["exercises"] += 1
            elif record.activity_type == "lesson_complete":
                activity_by_date[date_key]["lessons"] += 1

            activity_by_date[date_key]["activities"].append({
                "type": record.activity_type,
                "subject": record.subject,
                "started_at": record.started_at.isoformat(),
                "study_minutes": record.study_minutes,
            })

        # Convert to list and sort by date
        activity_list = list(activity_by_date.values())
        activity_list.sort(key=lambda x: x["date"], reverse=True)

        return {
            "child_id": child_id,
            "days_analyzed": days,
            "total_activity_days": len(activity_list),
            "activities": activity_list
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch child activity: {str(e)}"
        )


@router.get("/children/{child_id}/today")
async def get_child_today_summary(
    child_id: int,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Get child's learning summary for today.

    Requires parent authentication.
    - **child_id**: Child user ID
    """
    try:
        # Verify parent has access to this child
        from app.models.user import UserRelation
        from app.models.learning import LearningRecord, ExerciseRecord
        from datetime import datetime, timedelta

        relation = db.query(UserRelation).filter(
            UserRelation.parent_id == current_user.id,
            UserRelation.child_id == child_id
        ).first()

        if not relation:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this child"
            )

        # Get today's start and end
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        today_end = today_start + timedelta(days=1)

        # Get learning records
        records = db.query(LearningRecord).filter(
            LearningRecord.user_id == child_id,
            LearningRecord.started_at >= today_start,
            LearningRecord.started_at < today_end
        ).all()

        # Calculate statistics
        total_minutes = sum([r.study_minutes or 0 for r in records])
        exercise_count = len([r for r in records if r.activity_type == "exercise_complete"])
        lesson_count = len([r for r in records if r.activity_type == "lesson_complete"])

        # Get exercise records for accuracy
        exercise_records = db.query(ExerciseRecord).filter(
            ExerciseRecord.user_id == child_id,
            ExerciseRecord.created_at >= today_start,
            ExerciseRecord.created_at < today_end
        ).all()

        total_questions = sum([r.question_count or 0 for r in exercise_records])
        correct_questions = sum([r.correct_count or 0 for r in exercise_records])
        accuracy = (correct_questions / total_questions * 100) if total_questions > 0 else 0

        return {
            "child_id": child_id,
            "date": today_start.date().isoformat(),
            "total_study_minutes": total_minutes,
            "exercises_completed": exercise_count,
            "lessons_completed": lesson_count,
            "total_questions": total_questions,
            "correct_questions": correct_questions,
            "accuracy": float(f"{accuracy:.2f}"),
            "activities": [
                {
                    "type": r.activity_type,
                    "subject": r.subject,
                    "started_at": r.started_at.isoformat(),
                    "study_minutes": r.study_minutes,
                }
                for r in records
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch today's summary: {str(e)}"
        )


# ==================== Time Limits ====================

@router.post("/time-limits", response_model=TimeLimitResponse)
async def create_time_limit(
    limit_data: TimeLimitCreate,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Create a time limit rule for children.

    Requires parent authentication.
    - **daily_minutes**: Daily usage limit in minutes (0-1440)
    - **weekdays_only**: Only allow usage on weekdays
    - **start_time**: Start time in HH:MM format
    - **end_time**: End time in HH:MM format
    - **allowed_apps**: List of allowed app types
    - **applies_to**: List of child user IDs this limit applies to
    """
    try:
        limit = TimeLimitService.create_limit(db, current_user.id, limit_data)
        return TimeLimitResponse.model_validate(limit)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create time limit: {str(e)}"
        )


@router.get("/time-limits", response_model=List[TimeLimitResponse])
async def get_time_limits(
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Get all time limit rules created by the parent.

    Requires parent authentication.
    """
    try:
        limits = TimeLimitService.get_limits(db, current_user.id)
        return [TimeLimitResponse.model_validate(l) for l in limits]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch time limits: {str(e)}"
        )


@router.put("/time-limits/{limit_id}", response_model=TimeLimitResponse)
async def update_time_limit(
    limit_id: int,
    limit_data: TimeLimitUpdate,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Update an existing time limit rule.

    Requires parent authentication.
    - **limit_id**: Time limit ID
    """
    try:
        updated_limit = TimeLimitService.update_limit(db, limit_id, limit_data)
        return TimeLimitResponse.model_validate(updated_limit)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update time limit: {str(e)}"
        )


@router.delete("/time-limits/{limit_id}")
async def delete_time_limit(
    limit_id: int,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Delete a time limit rule.

    Requires parent authentication.
    - **limit_id**: Time limit ID
    """
    try:
        success = TimeLimitService.delete_limit(db, limit_id)

        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Time limit not found"
            )

        return {"message": "Time limit deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete time limit: {str(e)}"
        )


# ==================== Learning Reports ====================

@router.post("/reports", response_model=LearningReportResponse)
async def generate_learning_report(
    report_request: LearningReportRequest,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Generate a learning report for a child.

    Requires parent authentication.
    - **child_id**: Child user ID
    - **report_type**: Type of report (daily, weekly, monthly)
    - **start_date**: Report start date
    - **end_date**: Report end date (optional)
    """
    try:
        # Verify parent has access to this child
        from app.models.user import UserRelation

        relation = db.query(UserRelation).filter(
            UserRelation.parent_id == current_user.id,
            UserRelation.child_id == report_request.child_id
        ).first()

        if not relation:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this child"
            )

        report = LearningReportService.generate_report(db, report_request)
        return LearningReportResponse.model_validate(report)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate report: {str(e)}"
        )


@router.get("/reports")
async def list_reports(
    child_id: Optional[int] = None,
    report_type: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    List learning reports generated by the parent.

    Requires parent authentication.
    - **child_id**: Filter by child ID (optional)
    - **report_type**: Filter by report type (optional)
    - **limit**: Number of records (default 20)
    """
    try:
        from app.models.learning import LearningReport

        query = db.query(LearningReport).filter(
            LearningReport.parent_id == current_user.id
        )

        if child_id:
            query = query.filter(LearningReport.child_id == child_id)

        if report_type:
            query = query.filter(LearningReport.report_type == report_type)

        reports = query.order_by(LearningReport.generated_at.desc()).limit(limit).all()

        return {
            "total": len(reports),
            "reports": [
                {
                    "id": r.id,
                    "child_id": r.child_id,
                    "report_type": r.report_type,
                    "start_date": r.start_date,
                    "end_date": r.end_date,
                    "generated_at": r.generated_at,
                }
                for r in reports
            ]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list reports: {str(e)}"
        )


# ==================== Study Goals ====================

@router.post("/goals", response_model=StudyGoalResponse)
async def create_study_goal(
    goal_data: StudyGoalCreate,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Create a study goal for a child.

    Requires parent authentication.
    - **child_id**: Child user ID
    - **subject**: Subject
    - **target_score**: Target score (0-100)
    - **target_minutes**: Target study minutes
    - **deadline**: Goal deadline
    """
    try:
        goal = StudyGoalService.create_goal(db, goal_data)
        return StudyGoalResponse.model_validate(goal)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create study goal: {str(e)}"
        )


@router.get("/goals", response_model=List[StudyGoalResponse])
async def list_study_goals(
    child_id: Optional[int] = None,
    status: Optional[str] = Query(None, description="Filter by status: active, completed, cancelled"),
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    List study goals for children.

    Requires parent authentication.
    - **child_id**: Filter by child ID (optional)
    - **status**: Filter by status (optional)
    """
    try:
        goals = StudyGoalService.list_goals(db, current_user.id, child_id, status)
        return [StudyGoalResponse.model_validate(g) for g in goals]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to list study goals: {str(e)}"
        )


@router.put("/goals/{goal_id}")
async def update_study_goal(
    goal_id: int,
    target_score: Optional[int] = None,
    target_minutes: Optional[int] = None,
    deadline: Optional[datetime] = None,
    status: Optional[str] = None,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Update a study goal.

    Requires parent authentication.
    - **goal_id**: Goal ID
    """
    try:
        from app.schemas.parent import StudyGoalCreate

        update_data = {}
        if target_score is not None:
            update_data["target_score"] = target_score
        if target_minutes is not None:
            update_data["target_minutes"] = target_minutes
        if deadline is not None:
            update_data["deadline"] = deadline
        if status is not None:
            update_data["status"] = status

        goal = StudyGoalService.update_goal(db, goal_id, update_data)

        if not goal:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Study goal not found"
            )

        return StudyGoalResponse.model_validate(goal)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update study goal: {str(e)}"
        )


@router.delete("/goals/{goal_id}")
async def delete_study_goal(
    goal_id: int,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Delete a study goal.

    Requires parent authentication.
    - **goal_id**: Goal ID
    """
    try:
        success = StudyGoalService.delete_goal(db, goal_id)

        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Study goal not found"
            )

        return {"message": "Study goal deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete study goal: {str(e)}"
        )


# ==================== Notification Settings ====================

@router.get("/notifications", response_model=NotificationSettingsResponse)
async def get_notification_settings(
    child_user_id: Optional[int] = None,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Get notification settings.

    Requires parent authentication.
    - **child_user_id**: Child user ID (optional, for child-specific settings)
    """
    try:
        from app.services.parent_service import NotificationSettingsService

        settings = NotificationSettingsService.get_settings(db, current_user.id, child_user_id)
        return NotificationSettingsResponse.model_validate(settings)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch notification settings: {str(e)}"
        )


@router.put("/notifications", response_model=NotificationSettingsResponse)
async def update_notification_settings(
    settings_data: NotificationSettings,
    child_user_id: Optional[int] = None,
    current_user = Depends(get_current_parent),
    db: Session = Depends(get_db),
):
    """
    Update notification settings.

    Requires parent authentication.
    - **enable_push**: Enable push notifications
    - **enable_email**: Enable email notifications
    - **enable_sms**: Enable SMS notifications
    - **study_reminder**: Enable study reminders
    - **homework_reminder**: Enable homework reminders
    - **achievement_reminder**: Enable achievement notifications
    """
    try:
        from app.services.parent_service import NotificationSettingsService

        settings = NotificationSettingsService.update_settings(
            db,
            current_user.id,
            child_user_id,
            settings_data
        )
        return NotificationSettingsResponse.model_validate(settings)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update notification settings: {str(e)}"
        )
