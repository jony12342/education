"""
Content service layer for business logic.
"""
from typing import Optional, List, Tuple
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_

from app.models.content import (
    Content, Course, Lesson, Question, QuestionBank,
    KnowledgePoint, ContentProgress, UserFavorite,
    ContentType, ContentStatus, QuestionType, DifficultyLevel
)
from app.schemas.content import (
    ContentCreate, ContentUpdate,
    CourseCreate, CourseUpdate,
    LessonCreate, LessonUpdate,
    QuestionCreate, QuestionUpdate,
    KnowledgePointCreate, KnowledgePointUpdate,
    UserFavoriteBase, UserFavoriteCreate, UserFavoriteResponse,
)


class ContentService:
    """Content service for managing content-related business logic."""

    @staticmethod
    def get_content(db: Session, content_id: int) -> Optional[Content]:
        """Get content by ID."""
        return db.query(Content).filter(Content.id == content_id).first()

    @staticmethod
    def list_contents(
        db: Session,
        skip: int = 0,
        limit: int = 20,
        subject: Optional[str] = None,
        grade: Optional[int] = None,
        content_type: Optional[str] = None,
        status: Optional[ContentStatus] = None,
    ) -> Tuple[List[Content], int]:
        """List contents with pagination and filters."""
        query = db.query(Content)

        if subject:
            query = query.filter(Content.subject == subject)
        if grade:
            query = query.filter(Content.grade == grade)
        if content_type:
            query = query.filter(Content.content_type == content_type)
        if status:
            query = query.filter(Content.status == status)

        total = query.count()
        contents = query.order_by(Content.created_at.desc()).offset(skip).limit(limit).all()

        return contents, total

    @staticmethod
    def create_content(
        db: Session,
        content_data: ContentCreate,
        author_id: int,
    ) -> Content:
        """Create new content."""
        content = Content(
            title=content_data.title,
            subtitle=content_data.subtitle,
            description=content_data.description,
            content_type=content_data.content_type,
            subject=content_data.subject,
            grade=content_data.grade,
            chapter=content_data.chapter,
            knowledge_points=content_data.knowledge_points,
            difficulty=content_data.difficulty,
            duration=content_data.duration,
            thumbnail=content_data.thumbnail,
            preview_url=content_data.preview_url,
            content_url=content_data.content_url,
            author_id=author_id,
            status=ContentStatus.DRAFT,
            tags=content_data.tags,
        )
        db.add(content)
        db.commit()
        db.refresh(content)

        return content

    @staticmethod
    def update_content(
        db: Session,
        content: Content,
        content_data: ContentUpdate,
    ) -> Content:
        """Update content."""
        update_data = content_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(content, field, value)

        content.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(content)

        return content

    @staticmethod
    def publish_content(db: Session, content: Content) -> Content:
        """Publish content."""
        content.status = ContentStatus.PUBLISHED
        content.published_at = datetime.utcnow()
        content.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(content)

        return content

    @staticmethod
    def archive_content(db: Session, content: Content) -> Content:
        """Archive content."""
        content.status = ContentStatus.ARCHIVED
        content.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(content)

        return content

    @staticmethod
    def increment_view_count(db: Session, content: Content):
        """Increment content view count."""
        content.view_count += 1
        db.commit()


class CourseService:
    """Course service for managing course-related business logic."""

    @staticmethod
    def get_course(db: Session, course_id: int) -> Optional[Course]:
        """Get course by ID."""
        return db.query(Course).filter(Course.id == course_id).first()

    @staticmethod
    def get_course_by_content_id(db: Session, content_id: int) -> Optional[Course]:
        """Get course by content ID."""
        return db.query(Course).filter(Course.content_id == content_id).first()

    @staticmethod
    def list_courses(
        db: Session,
        skip: int = 0,
        limit: int = 20,
        subject: Optional[str] = None,
        grade: Optional[int] = None,
        is_free: Optional[bool] = None,
    ) -> Tuple[List[Course], int]:
        """List courses with pagination and filters."""
        # Join with content table
        query = db.query(Course).join(Content, Course.content_id == Content.id)

        if subject:
            query = query.filter(Content.subject == subject)
        if grade:
            query = query.filter(Content.grade == grade)
        if is_free is not None:
            query = query.filter(Course.is_free == is_free)

        total = query.count()
        courses = query.order_by(Content.created_at.desc()).offset(skip).limit(limit).all()

        return courses, total

    @staticmethod
    def create_course(
        db: Session,
        course_data: CourseCreate,
        author_id: int,
    ) -> Course:
        """Create new course."""
        # First create content
        content = ContentService.create_content(
            db,
            ContentCreate(**course_data.model_dump()),
            author_id
        )

        # Then create course
        course = Course(
            content_id=content.id,
            course_type=course_data.course_type,
            total_lessons=course_data.total_lessons,
            teachers=course_data.teachers,
            prerequisites=course_data.prerequisites,
            learning_objectives=course_data.learning_objectives,
            target_audience=course_data.target_audience,
            course_features=course_data.course_features,
            course_materials=course_data.course_materials,
            is_free=course_data.is_free,
            original_price=course_data.original_price,
            current_price=course_data.current_price,
            validity_days=course_data.validity_days,
            certificate=course_data.certificate,
        )
        db.add(course)
        db.commit()
        db.refresh(course)

        return course

    @staticmethod
    def update_course(
        db: Session,
        course: Course,
        course_data: CourseUpdate,
    ) -> Course:
        """Update course."""
        # Update associated content
        if course_data.content_id is None:
            content_update = ContentUpdate(**course_data.model_dump())
            ContentService.update_content(db, course.content, content_update)

        course.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(course)

        return course


class LessonService:
    """Lesson service for managing lesson-related business logic."""

    @staticmethod
    def get_lesson(db: Session, lesson_id: int) -> Optional[Lesson]:
        """Get lesson by ID."""
        return db.query(Lesson).filter(Lesson.id == lesson_id).first()

    @staticmethod
    def list_lessons(
        db: Session,
        course_id: int,
        skip: int = 0,
        limit: int = 20,
    ) -> Tuple[List[Lesson], int]:
        """List lessons for a course with pagination."""
        query = db.query(Lesson).filter(Lesson.course_id == course_id)

        total = query.count()
        lessons = query.order_by(Lesson.order.asc()).offset(skip).limit(limit).all()

        return lessons, total

    @staticmethod
    def create_lesson(
        db: Session,
        lesson_data: LessonCreate,
        course_id: int,
    ) -> Lesson:
        """Create new lesson."""
        lesson = Lesson(
            course_id=course_id,
            content_id=lesson_data.content_id,
            title=lesson_data.title,
            lesson_type=lesson_data.lesson_type,
            duration=lesson_data.duration,
            order=lesson_data.order,
            is_preview=lesson_data.is_preview,
            is_free=lesson_data.is_free,
            resources=lesson_data.resources,
        )
        db.add(lesson)
        db.commit()
        db.refresh(lesson)

        # Update course total lessons count
        course = db.query(Course).filter(Course.id == course_id).first()
        if course:
            course.total_lessons += 1

        return lesson


class QuestionService:
    """Question service for managing question-related business logic."""

    @staticmethod
    def get_question(db: Session, question_id: int) -> Optional[Question]:
        """Get question by ID."""
        return db.query(Question).filter(Question.id == question_id).first()

    @staticmethod
    def list_questions(
        db: Session,
        skip: int = 0,
        limit: int = 20,
        subject: Optional[str] = None,
        grade: Optional[int] = None,
        question_type: Optional[QuestionType] = None,
        difficulty: Optional[DifficultyLevel] = None,
        knowledge_point: Optional[str] = None,
    ) -> Tuple[List[Question], int]:
        """List questions with pagination and filters."""
        query = db.query(Question)

        if subject:
            query = query.filter(Question.subject == subject)
        if grade:
            query = query.filter(Question.grade == grade)
        if question_type:
            query = query.filter(Question.question_type == question_type)
        if difficulty:
            query = query.filter(Question.difficulty == difficulty)
        if knowledge_point:
            query = query.filter(Question.knowledge_point == knowledge_point)

        total = query.count()
        questions = query.order_by(Question.created_at.desc()).offset(skip).limit(limit).all()

        return questions, total

    @staticmethod
    def create_question(
        db: Session,
        question_data: QuestionCreate,
        created_by: int,
    ) -> Question:
        """Create new question."""
        question = Question(
            question_type=question_data.question_type,
            subject=question_data.subject,
            grade=question_data.grade,
            knowledge_point=question_data.knowledge_point,
            difficulty=question_data.difficulty,
            content=question_data.content,
            options=question_data.options,
            answer=question_data.answer,
            analysis=question_data.analysis,
            solution=question_data.solution,
            difficulty_score=question_data.difficulty_score,
            source=question_data.source,
            year=question_data.year,
            tags=question_data.tags,
            extend_data=question_data.extend_data,
            created_by=created_by,
        )
        db.add(question)
        db.commit()
        db.refresh(question)

        return question


class KnowledgePointService:
    """Knowledge point service for managing knowledge point business logic."""

    @staticmethod
    def get_knowledge_point(db: Session, kp_id: int) -> Optional[KnowledgePoint]:
        """Get knowledge point by ID."""
        return db.query(KnowledgePoint).filter(KnowledgePoint.id == kp_id).first()

    @staticmethod
    def list_knowledge_points(
        db: Session,
        skip: int = 0,
        limit: int = 20,
        subject: Optional[str] = None,
        grade: Optional[int] = None,
        parent_id: Optional[int] = None,
    ) -> Tuple[List[KnowledgePoint], int]:
        """List knowledge points with pagination and filters."""
        query = db.query(KnowledgePoint)

        if subject:
            query = query.filter(KnowledgePoint.subject == subject)
        if grade:
            query = query.filter(KnowledgePoint.grade == grade)
        if parent_id is not None:
            if parent_id == 0:
                query = query.filter(KnowledgePoint.parent_id.is_(None))
            else:
                query = query.filter(KnowledgePoint.parent_id == parent_id)

        total = query.count()
        kps = query.order_by(KnowledgePoint.level.asc(), KnowledgePoint.code.asc()).offset(skip).limit(limit).all()

        return kps, total

    @staticmethod
    def create_knowledge_point(
        db: Session,
        kp_data: KnowledgePointCreate,
    ) -> KnowledgePoint:
        """Create new knowledge point."""
        kp = KnowledgePoint(
            code=kp_data.code,
            name=kp_data.name,
            subject=kp_data.subject,
            grade=kp_data.grade,
            chapter=kp_data.chapter,
            parent_id=kp_data.parent_id,
            level=kp_data.level,
            description=kp_data.description,
            importance=kp_data.importance,
            learning_hours=kp_data.learning_hours,
            related_points=kp_data.related_points,
            question_ids=kp_data.question_ids,
            resource_ids=kp_data.resource_ids,
            prerequisites=kp_data.prerequisites,
        )
        db.add(kp)
        db.commit()
        db.refresh(kp)

        return kp


class ContentProgressService:
    """Content progress service for tracking user learning progress."""

    @staticmethod
    def get_progress(db: Session, user_id: int, content_id: int) -> Optional[ContentProgress]:
        """Get content progress by user and content."""
        return db.query(ContentProgress).filter(
            ContentProgress.user_id == user_id,
            ContentProgress.content_id == content_id
        ).first()

    @staticmethod
    def update_progress(
        db: Session,
        user_id: int,
        content_id: int,
        progress_percentage: float,
        time_spent: int,
    ) -> ContentProgress:
        """Update or create content progress."""
        progress = ContentProgressService.get_progress(db, user_id, content_id)

        if progress:
            # Update existing progress
            progress.progress_percentage = max(progress_percentage, progress.progress_percentage)
            progress.total_time_spent += time_spent
            progress.last_accessed_at = datetime.utcnow()

            if progress_percentage >= 100 and not progress.is_completed:
                progress.is_completed = True
                progress.completed_at = datetime.utcnow()

        else:
            # Create new progress
            progress = ContentProgress(
                user_id=user_id,
                content_id=content_id,
                progress_percentage=progress_percentage,
                total_time_spent=time_spent,
                last_accessed_at=datetime.utcnow(),
                is_completed=progress_percentage >= 100,
                completed_at=datetime.utcnow() if progress_percentage >= 100 else None,
            )
            db.add(progress)

        db.commit()
        db.refresh(progress)

        return progress


class UserFavoriteService:
    """User favorite service for managing user favorites."""

    @staticmethod
    def list_favorites(
        db: Session,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
    ) -> Tuple[List[UserFavorite], int]:
        """List user favorites with pagination."""
        query = db.query(UserFavorite).filter(UserFavorite.user_id == user_id)

        total = query.count()
        favorites = query.order_by(UserFavorite.created_at.desc()).offset(skip).limit(limit).all()

        return favorites, total

    @staticmethod
    def add_favorite(
        db: Session,
        user_id: int,
        favorite_data: UserFavoriteBase,
    ) -> UserFavorite:
        """Add content to user favorites."""
        # Check if already favorited
        existing = db.query(UserFavorite).filter(
            UserFavorite.user_id == user_id,
            UserFavorite.content_id == favorite_data.content_id
        ).first()

        if existing:
            return existing

        favorite = UserFavorite(
            user_id=user_id,
            **favorite_data.model_dump()
        )
        db.add(favorite)
        db.commit()
        db.refresh(favorite)

        # Update favorite count on content
        content = db.query(Content).filter(Content.id == favorite_data.content_id).first()
        if content:
            content.favorite_count += 1

        return favorite

    @staticmethod
    def remove_favorite(db: Session, user_id: int, content_id: int) -> bool:
        """Remove content from user favorites."""
        favorite = db.query(UserFavorite).filter(
            UserFavorite.user_id == user_id,
            UserFavorite.content_id == content_id
        ).first()

        if favorite:
            db.delete(favorite)
            db.commit()

            # Update favorite count on content
            content = db.query(Content).filter(Content.id == content_id).first()
            if content and content.favorite_count > 0:
                content.favorite_count -= 1

            return True

        return False
