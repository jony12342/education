"""
Content management API endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.content import ContentType, ContentStatus
from app.schemas.content import (
    ContentCreate, ContentUpdate, ContentResponse,
    CourseCreate, CourseUpdate, CourseResponse,
    LessonCreate, LessonUpdate, LessonResponse,
    QuestionCreate, QuestionUpdate, QuestionResponse,
    KnowledgePointCreate, KnowledgePointUpdate, KnowledgePointResponse,
    ContentProgressResponse, UserFavoriteResponse,
)
from app.services.content_service import (
    ContentService, CourseService, LessonService,
    QuestionService, KnowledgePointService,
    ContentProgressService, UserFavoriteService,
)
from app.utils.deps import get_current_user, get_current_teacher


router = APIRouter(prefix="/content", tags=["Content Management"])


# ==================== Content Endpoints ====================

@router.get("", response_model=list[ContentResponse])
def list_contents(
    subject: Optional[str] = Query(None, description="Filter by subject"),
    grade: Optional[int] = Query(None, ge=1, le=15, description="Filter by grade"),
    content_type: Optional[str] = Query(None, description="Filter by content type"),
    status: Optional[str] = Query(None, description="Filter by status"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    db: Session = Depends(get_db),
):
    """
    List contents with pagination and filters.

    - **subject**: Filter by subject (e.g., 'math', 'chinese')
    - **grade**: Filter by grade (1-15)
    - **content_type**: Filter by content type
    - **status**: Filter by status ('draft', 'published', 'archived')
    - **skip**: Pagination skip
    - **limit**: Pagination limit
    """
    contents, total = ContentService.list_contents(
        db, skip, limit, subject, grade, content_type,
        ContentStatus(status) if status else None
    )

    return contents


@router.get("/{content_id}", response_model=ContentResponse)
def get_content(
    content_id: int,
    db: Session = Depends(get_db),
):
    """
    Get content by ID.

    - **content_id**: Content ID
    """
    content = ContentService.get_content(db, content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )

    # Increment view count
    ContentService.increment_view_count(db, content)

    return content


@router.post("", response_model=ContentResponse, status_code=status.HTTP_201_CREATED)
def create_content(
    content_data: ContentCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Create new content.

    Requires authentication.
    """
    content = ContentService.create_content(db, content_data, current_user.id)
    return content


@router.put("/{content_id}", response_model=ContentResponse)
def update_content(
    content_id: int,
    content_data: ContentUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update content.

    Requires authentication.
    """
    content = ContentService.get_content(db, content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )

    # Check permission (only author can update)
    if content.author_id != current_user.id and current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this content"
        )

    updated_content = ContentService.update_content(db, content, content_data)
    return updated_content


@router.post("/{content_id}/publish", response_model=ContentResponse)
def publish_content(
    content_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Publish content.

    Requires authentication.
    """
    content = ContentService.get_content(db, content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )

    # Check permission
    if content.author_id != current_user.id and current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to publish this content"
        )

    published_content = ContentService.publish_content(db, content)
    return published_content


@router.delete("/{content_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_content(
    content_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Delete (archive) content.

    Requires authentication.
    """
    content = ContentService.get_content(db, content_id)
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )

    # Check permission
    if content.author_id != current_user.id and current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this content"
        )

    ContentService.archive_content(db, content)


# ==================== Course Endpoints ====================

@router.get("/courses", response_model=list[CourseResponse])
def list_courses(
    subject: Optional[str] = Query(None, description="Filter by subject"),
    grade: Optional[int] = Query(None, ge=1, le=15, description="Filter by grade"),
    is_free: Optional[bool] = Query(None, description="Filter by free/paid"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    db: Session = Depends(get_db),
):
    """
    List courses with pagination and filters.

    - **subject**: Filter by subject
    - **grade**: Filter by grade
    - **is_free**: Filter by free/paid
    - **skip**: Pagination skip
    - **limit**: Pagination limit
    """
    courses, total = CourseService.list_courses(
        db, skip, limit, subject, grade, is_free
    )

    return courses


@router.get("/courses/{course_id}", response_model=CourseResponse)
def get_course(
    course_id: int,
    db: Session = Depends(get_db),
):
    """
    Get course by ID.

    - **course_id**: Course ID
    """
    course = CourseService.get_course(db, course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )

    return course


@router.post("/courses", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    course_data: CourseCreate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Create new course.

    Requires teacher or admin authentication.
    """
    course = CourseService.create_course(db, course_data, current_user.id)
    return course


@router.put("/courses/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Update course.

    Requires teacher or admin authentication.
    """
    course = CourseService.get_course(db, course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )

    updated_course = CourseService.update_course(db, course, course_data)
    return updated_course


# ==================== Lesson Endpoints ====================

@router.get("/courses/{course_id}/lessons", response_model=list[LessonResponse])
def list_lessons(
    course_id: int,
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    db: Session = Depends(get_db),
):
    """
    List lessons for a course.

    - **course_id**: Course ID
    - **skip**: Pagination skip
    - **limit**: Pagination limit
    """
    lessons, total = LessonService.list_lessons(db, course_id, skip, limit)
    return lessons


@router.get("/lessons/{lesson_id}", response_model=LessonResponse)
def get_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
):
    """
    Get lesson by ID.

    - **lesson_id**: Lesson ID
    """
    lesson = LessonService.get_lesson(db, lesson_id)
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found"
        )

    return lesson


@router.post("/courses/{course_id}/lessons", response_model=LessonResponse, status_code=status.HTTP_201_CREATED)
def create_lesson(
    course_id: int,
    lesson_data: LessonCreate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Create new lesson for a course.

    Requires teacher or admin authentication.
    """
    # Check if course exists
    course = CourseService.get_course(db, course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )

    lesson = LessonService.create_lesson(db, lesson_data, course_id)
    return lesson


# ==================== Question Endpoints ====================

@router.get("/questions", response_model=list[QuestionResponse])
def list_questions(
    subject: Optional[str] = Query(None, description="Filter by subject"),
    grade: Optional[int] = Query(None, ge=1, le=15, description="Filter by grade"),
    question_type: Optional[str] = Query(None, description="Filter by question type"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty"),
    knowledge_point: Optional[str] = Query(None, description="Filter by knowledge point"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    db: Session = Depends(get_db),
):
    """
    List questions with pagination and filters.

    - **subject**: Filter by subject
    - **grade**: Filter by grade
    - **question_type**: Filter by question type
    - **difficulty**: Filter by difficulty
    - **knowledge_point**: Filter by knowledge point
    - **skip**: Pagination skip
    - **limit**: Pagination limit
    """
    questions, total = QuestionService.list_questions(
        db, skip, limit, subject, grade, question_type, difficulty, knowledge_point
    )

    return questions


@router.get("/questions/{question_id}", response_model=QuestionResponse)
def get_question(
    question_id: int,
    db: Session = Depends(get_db),
):
    """
    Get question by ID.

    - **question_id**: Question ID
    """
    question = QuestionService.get_question(db, question_id)
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )

    return question


@router.post("/questions", response_model=QuestionResponse, status_code=status.HTTP_201_CREATED)
def create_question(
    question_data: QuestionCreate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Create new question.

    Requires teacher or admin authentication.
    """
    question = QuestionService.create_question(db, question_data, current_user.id)
    return question


# ==================== Knowledge Point Endpoints ====================

@router.get("/knowledge-points", response_model=list[KnowledgePointResponse])
def list_knowledge_points(
    subject: Optional[str] = Query(None, description="Filter by subject"),
    grade: Optional[int] = Query(None, ge=1, le=15, description="Filter by grade"),
    parent_id: Optional[int] = Query(None, description="Filter by parent ID"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    db: Session = Depends(get_db),
):
    """
    List knowledge points with pagination and filters.

    - **subject**: Filter by subject
    - **grade**: Filter by grade
    - **parent_id**: Filter by parent knowledge point ID
    - **skip**: Pagination skip
    - **limit**: Pagination limit
    """
    kps, total = KnowledgePointService.list_knowledge_points(
        db, skip, limit, subject, grade, parent_id
    )

    return kps


@router.get("/knowledge-points/{kp_id}", response_model=KnowledgePointResponse)
def get_knowledge_point(
    kp_id: int,
    db: Session = Depends(get_db),
):
    """
    Get knowledge point by ID.

    - **kp_id**: Knowledge point ID
    """
    kp = KnowledgePointService.get_knowledge_point(db, kp_id)
    if not kp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Knowledge point not found"
        )

    return kp


@router.post("/knowledge-points", response_model=KnowledgePointResponse, status_code=status.HTTP_201_CREATED)
def create_knowledge_point(
    kp_data: KnowledgePointCreate,
    current_user = Depends(get_current_teacher),
    db: Session = Depends(get_db),
):
    """
    Create new knowledge point.

    Requires teacher or admin authentication.
    """
    kp = KnowledgePointService.create_knowledge_point(db, kp_data)
    return kp


# ==================== User Content Progress Endpoints ====================

@router.get("/my/progress/{content_id}", response_model=ContentProgressResponse)
def get_my_progress(
    content_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get current user's progress for a content.

    Requires authentication.
    """
    progress = ContentProgressService.get_progress(db, current_user.id, content_id)
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Progress not found"
        )

    return progress


@router.post("/my/progress/{content_id}", response_model=ContentProgressResponse)
def update_progress(
    content_id: int,
    progress_percentage: float = Query(..., ge=0, le=100, description="Progress percentage (0-100)"),
    time_spent: int = Query(..., gt=0, description="Time spent in seconds"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update progress for a content.

    Requires authentication.
    """
    progress = ContentProgressService.update_progress(
        db, current_user.id, content_id, progress_percentage, time_spent
    )

    return progress


# ==================== User Favorites Endpoints ====================

@router.get("/my/favorites", response_model=list[UserFavoriteResponse])
def list_my_favorites(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of records to return"),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    List current user's favorites.

    Requires authentication.

    - **skip**: Pagination skip
    - **limit**: Pagination limit
    """
    favorites, total = UserFavoriteService.list_favorites(db, current_user.id, skip, limit)
    return favorites


@router.post("/my/favorites", response_model=UserFavoriteResponse, status_code=status.HTTP_201_CREATED)
def add_favorite(
    content_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Add content to favorites.

    Requires authentication.

    - **content_id**: Content ID to add to favorites
    """
    from app.schemas.content import UserFavoriteBase
    favorite_data = UserFavoriteBase(content_id=content_id)
    favorite = UserFavoriteService.add_favorite(db, current_user.id, favorite_data)

    if not favorite:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Content already in favorites"
        )

    return favorite


@router.delete("/my/favorites/{content_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(
    content_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Remove content from favorites.

    Requires authentication.

    - **content_id**: Content ID to remove from favorites
    """
    removed = UserFavoriteService.remove_favorite(db, current_user.id, content_id)

    if not removed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not in favorites"
        )
