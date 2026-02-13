"""
Teacher management API endpoints.
"""
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query

from app.core.database import get_db
from app.schemas.teacher import (
    HomeworkCreate,
    HomeworkUpdate,
    HomeworkResponse,
    GradeSubmissionsRequest,
    ClassStatsResponse,
    StudentProgressResponse,
    AnnouncementCreate,
    AnnouncementUpdate,
    AnnouncementResponse,
)
from app.schemas.user import UserProfileResponse
from app.schemas.learning import HomeworkSubmissionResponse
from app.services.teacher_service import TeacherService, AnnouncementService
from app.utils.deps import get_current_teacher, get_current_user
from sqlalchemy.orm import Session


router = APIRouter(prefix="/teacher", tags=["Teacher Management"])


# ==================== Class Management ====================

@router.get("/classes", response_model=List[dict])
async def get_teacher_classes(
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Get all classes taught by the teacher.

    Requires teacher authentication.
    Returns list of classes with student count and basic statistics.
    """
    try:
        classes = TeacherService.get_classes(db, current_user.id)

        result = []
        for cls in classes:
            # Get student count for this class
            from app.models.user import UserProfile
            from app.models.user import User

            student_count = db.query(UserProfile).filter(
                UserProfile.class_id == cls.id,
                UserProfile.user_id == User.id,
                User.user_type == 'student'
            ).count()

            result.append({
                "id": cls.id,
                "name": cls.name,
                "grade": cls.grade,
                "school_id": cls.school_id,
                "student_count": student_count,
                "created_at": cls.created_at,
            })

        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch classes: {str(e)}"
        )


@router.get("/classes/{class_id}/students", response_model=List[UserProfileResponse])
async def get_class_students(
    class_id: int,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Get all students in a specific class.

    Requires teacher authentication.
    - **class_id**: Class ID
    """
    try:
        from app.models.user import UserProfile, User

        # Verify teacher has access to this class
        classes = TeacherService.get_classes(db, current_user.id)
        class_ids = [c.id for c in classes]

        if class_id not in class_ids:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this class"
            )

        # Get students
        students = db.query(UserProfile).filter(
            UserProfile.class_id == class_id,
            UserProfile.user_id == User.id,
            User.user_type == 'student'
        ).all()

        return students
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch students: {str(e)}"
        )


@router.get("/classes/{class_id}/statistics", response_model=ClassStatsResponse)
async def get_class_statistics(
    class_id: int,
    subject: Optional[str] = None,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Get class statistics and performance metrics.

    Requires teacher authentication.
    - **class_id**: Class ID
    - **subject**: Filter by subject (optional)
    """
    try:
        # Verify teacher has access to this class
        classes = TeacherService.get_classes(db, current_user.id)
        class_ids = [c.id for c in classes]

        if class_id not in class_ids:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this class"
            )

        stats = TeacherService.get_class_statistics(db, class_id)

        return ClassStatsResponse(**stats)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch statistics: {str(e)}"
        )


# ==================== Homework Management ====================

@router.post("/homework", response_model=HomeworkResponse)
async def create_homework(
    homework_data: HomeworkCreate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Create a new homework assignment.

    Requires teacher authentication.
    - **class_id**: Target class ID
    - **title**: Homework title
    - **description**: Assignment description
    - **question_ids**: List of question IDs to include
    - **deadline**: Assignment deadline
    - **total_score**: Total points for this homework
    - **ai_graded**: Enable AI auto-grading (optional)
    - **auto_release**: Auto-release grades when graded (optional)
    """
    try:
        homework = TeacherService.create_homework(db, current_user.id, homework_data)
        return HomeworkResponse.model_validate(homework)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create homework: {str(e)}"
        )


@router.put("/homework/{homework_id}", response_model=HomeworkResponse)
async def update_homework(
    homework_id: int,
    homework_data: HomeworkUpdate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Update existing homework.

    Requires teacher authentication.
    - **homework_id**: Homework ID
    """
    try:
        from app.models.learning import Homework

        homework = db.query(Homework).filter(
            Homework.id == homework_id,
            Homework.teacher_id == current_user.id
        ).first()

        if not homework:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Homework not found"
            )

        updated_homework = TeacherService.update_homework(db, homework, homework_data)
        return HomeworkResponse.model_validate(updated_homework)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update homework: {str(e)}"
        )


@router.get("/homework/{homework_id}/submissions", response_model=List[HomeworkSubmissionResponse])
async def get_homework_submissions(
    homework_id: int,
    status_filter: Optional[str] = Query(None, description="Filter by status: submitted, graded"),
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Get all submissions for a homework assignment.

    Requires teacher authentication.
    - **homework_id**: Homework ID
    - **status_filter**: Filter by submission status (optional)
    """
    try:
        from app.models.learning import Homework

        # Verify homework belongs to this teacher
        homework = db.query(Homework).filter(
            Homework.id == homework_id,
            Homework.teacher_id == current_user.id
        ).first()

        if not homework:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Homework not found"
            )

        submissions = TeacherService.get_homework_submissions(db, homework_id)

        # Apply status filter if provided
        if status_filter:
            submissions = [s for s in submissions if s.status == status_filter]

        return [HomeworkSubmissionResponse.model_validate(s) for s in submissions]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch submissions: {str(e)}"
        )


@router.post("/homework/{homework_id}/grade")
async def grade_submissions(
    homework_id: int,
    grade_data: GradeSubmissionsRequest,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Batch grade homework submissions.

    Requires teacher authentication.
    - **homework_id**: Homework ID
    - **scores**: Dictionary mapping student_id to score
    - **feedback**: Dictionary mapping student_id to feedback text (optional)
    """
    try:
        from app.models.learning import Homework

        # Verify homework belongs to this teacher
        homework = db.query(Homework).filter(
            Homework.id == homework_id,
            Homework.teacher_id == current_user.id
        ).first()

        if not homework:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Homework not found"
            )

        graded_count = TeacherService.batch_grade_submissions(db, homework_id, grade_data)

        return {
            "message": f"Successfully graded {graded_count} submissions",
            "graded_count": graded_count
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to grade submissions: {str(e)}"
        )


# ==================== Student Progress ====================

@router.get("/students/{student_id}/progress", response_model=StudentProgressResponse)
async def get_student_progress(
    student_id: int,
    subject: Optional[str] = None,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Get detailed progress report for a specific student.

    Requires teacher authentication.
    - **student_id**: Student user ID
    - **subject**: Filter by subject (optional)
    """
    try:
        from app.models.user import UserProfile, User
        from app.models.learning import ExerciseRecord, WrongQuestion, HomeworkSubmission
        from app.models.content import ContentProgress
        from datetime import datetime, timedelta

        # Verify student exists and is in teacher's class
        student_profile = db.query(UserProfile).filter(
            UserProfile.user_id == student_id
        ).first()

        if not student_profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student not found"
            )

        # Verify teacher has access to this student's class
        classes = TeacherService.get_classes(db, current_user.id)
        class_ids = [c.id for c in classes]

        if student_profile.class_id not in class_ids:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this student"
            )

        # Get exercise statistics
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)

        exercise_query = db.query(ExerciseRecord).filter(
            ExerciseRecord.user_id == student_id,
            ExerciseRecord.created_at >= thirty_days_ago
        )

        if subject:
            exercise_query = exercise_query.filter(ExerciseRecord.subject == subject)

        exercise_records = exercise_query.all()

        total_exercises = len(exercise_records)
        total_questions = sum([r.question_count or 0 for r in exercise_records])
        correct_count = sum([r.correct_count or 0 for r in exercise_records])
        avg_accuracy = (correct_count / total_questions * 100) if total_questions > 0 else 0

        # Get wrong question count
        wrong_query = db.query(WrongQuestion).filter(
            WrongQuestion.user_id == student_id
        )

        if subject:
            wrong_query = wrong_query.filter(WrongQuestion.subject == subject)

        wrong_questions = wrong_query.count()

        # Get homework statistics
        hw_query = db.query(HomeworkSubmission).join(
            Homework, Homework.id == HomeworkSubmission.homework_id
        ).filter(
            HomeworkSubmission.student_id == student_id,
            Homework.teacher_id == current_user.id
        )

        if subject:
            hw_query = hw_query.filter(Homework.subject == subject)

        homework_submissions = hw_query.all()
        completed_homework = len([s for s in homework_submissions if s.status == 'graded'])
        avg_homework_score = 0
        if completed_homework > 0:
            total_score = sum([s.score or 0 for s in homework_submissions if s.status == 'graded'])
            avg_homework_score = total_score / completed_homework

        # Get learning progress
        progress_query = db.query(ContentProgress).filter(
            ContentProgress.user_id == student_id
        )

        if subject:
            progress_query = progress_query.filter(ContentProgress.subject == subject)

        progress_records = progress_query.all()
        lessons_completed = len([p for p in progress_records if p.is_completed])

        # Calculate study time
        total_study_minutes = sum([r.study_minutes or 0 for r in exercise_records])

        return StudentProgressResponse(
            student_id=student_id,
            subject=subject or "all",
            total_exercises=total_exercises,
            avg_accuracy=float(f"{avg_accuracy:.2f}"),
            wrong_questions=wrong_questions,
            completed_homework=completed_homework,
            avg_homework_score=float(f"{avg_homework_score:.2f}"),
            lessons_completed=lessons_completed,
            total_study_minutes=total_study_minutes,
            last_updated=datetime.utcnow(),
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch student progress: {str(e)}"
        )


# ==================== Announcements ====================

@router.post("/announcements", response_model=AnnouncementResponse)
async def create_announcement(
    announcement_data: AnnouncementCreate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Create a new class announcement.

    Requires teacher authentication.
    - **title**: Announcement title
    - **content**: Announcement content
    - **target_type**: Target audience (all, class, grade)
    - **target_grades**: List of target grade IDs (optional)
    - **priority**: Priority level (normal, important, urgent)
    - **attachments**: List of attachment URLs (optional)
    """
    try:
        announcement = AnnouncementService.create_announcement(
            db,
            current_user.id,
            announcement_data.title,
            announcement_data.content,
            announcement_data.target_type,
            announcement_data.target_grades,
            announcement_data.priority,
            announcement_data.attachments,
        )

        return AnnouncementResponse(**announcement)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create announcement: {str(e)}"
        )


@router.get("/announcements", response_model=List[AnnouncementResponse])
async def get_announcements(
    class_id: Optional[int] = None,
    limit: int = Query(20, ge=1, le=100),
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Get announcements for teacher's classes.

    Requires teacher authentication.
    - **class_id**: Filter by class ID (optional)
    - **limit**: Number of records to return (default 20)
    """
    try:
        announcements = AnnouncementService.get_announcements(
            db,
            current_user.id,
            class_id,
            limit,
        )

        return [AnnouncementResponse(**a) for a in announcements]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch announcements: {str(e)}"
        )


@router.put("/announcements/{announcement_id}", response_model=AnnouncementResponse)
async def update_announcement(
    announcement_id: int,
    title: Optional[str] = None,
    content: Optional[str] = None,
    priority: Optional[str] = None,
    is_pinned: Optional[bool] = None,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Update announcement.

    Requires teacher authentication.
    - **announcement_id**: Announcement ID
    """
    try:
        announcement = AnnouncementService.update_announcement(
            db,
            announcement_id,
            title,
            content,
            priority,
            is_pinned,
        )

        return AnnouncementResponse(**announcement)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update announcement: {str(e)}"
        )


@router.delete("/announcements/{announcement_id}")
async def delete_announcement(
    announcement_id: int,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Delete announcement.

    Requires teacher authentication.
    - **announcement_id**: Announcement ID
    """
    try:
        result = AnnouncementService.delete_announcement(db, announcement_id)

        if not result:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Announcement not found"
            )

        return {"message": "Announcement deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete announcement: {str(e)}"
        )
