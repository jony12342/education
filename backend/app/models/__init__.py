"""
Models package initialization.
"""
from app.models.user import (
    User,
    UserProfile,
    Device,
    AuthToken,
    UserRelation,
    School,
    Class,
    UserType,
    AccountStatus,
    Gender,
    Relationship,
)

from app.models.content import (
    Content,
    Course,
    Lesson,
    Question,
    QuestionBank,
    KnowledgePoint,
    ContentProgress,
    UserFavorite,
    ContentType,
    DifficultyLevel,
    ContentStatus,
    QuestionType,
    CourseType,
)

from app.models.learning import (
    LearningRecord,
    ExerciseRecord,
    WrongQuestion,
    StudyPlan,
    Homework,
    HomeworkSubmission,
    Note,
    Achievement,
    LearningStreak,
    ActivityType,
)

__all__ = [
    # User models
    "User",
    "UserProfile",
    "Device",
    "AuthToken",
    "UserRelation",
    "School",
    "Class",
    "UserType",
    "AccountStatus",
    "Gender",
    "Relationship",

    # Content models
    "Content",
    "Course",
    "Lesson",
    "Question",
    "QuestionBank",
    "KnowledgePoint",
    "ContentProgress",
    "UserFavorite",
    "ContentType",
    "DifficultyLevel",
    "ContentStatus",
    "QuestionType",
    "CourseType",

    # Learning models
    "LearningRecord",
    "ExerciseRecord",
    "WrongQuestion",
    "StudyPlan",
    "Homework",
    "HomeworkSubmission",
    "Note",
    "Achievement",
    "LearningStreak",
    "ActivityType",
]
