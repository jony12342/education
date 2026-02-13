"""
Services package initialization.
"""
from app.services.user_service import UserService, UserProfileService
from app.services.content_service import (
    ContentService,
    CourseService,
    LessonService,
    QuestionService,
    KnowledgePointService,
    ContentProgressService,
    UserFavoriteService,
)
from app.services.learning_service import (
    ExerciseRecordService,
    WrongQuestionService,
    StudyPlanService,
    NoteService,
    AchievementService,
    LearningStreakService,
)
from app.services.ai_service import AIService
from app.services.parent_service import (
    ParentService,
    TimeLimitService,
    LearningReportService,
    StudyGoalService,
    NotificationSettingsService,
)
from app.services.teacher_service import TeacherService, AnnouncementService

__all__ = [
    "UserService",
    "UserProfileService",
    "ContentService",
    "CourseService",
    "LessonService",
    "QuestionService",
    "KnowledgePointService",
    "ContentProgressService",
    "UserFavoriteService",
    "ExerciseRecordService",
    "WrongQuestionService",
    "StudyPlanService",
    "NoteService",
    "AchievementService",
    "LearningStreakService",
    "AIService",
    "ParentService",
    "TimeLimitService",
    "LearningReportService",
    "StudyGoalService",
    "NotificationSettingsService",
    "TeacherService",
    "AnnouncementService",
]
