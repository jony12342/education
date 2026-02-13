# Education Platform API Reference

Complete API endpoint reference for the education platform backend.

## Base URL
```
Development: http://localhost:8000
API Prefix: /api/v1
```

## Authentication
All endpoints except `/register` and `/login` require JWT authentication:
```
Authorization: Bearer <access_token>
```

---

## Authentication Endpoints

### User Registration
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "string",
  "password": "string",
  "user_type": "student|parent|teacher|admin",
  "email": "string",
  "phone": "string"
}
```

### User Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "string",
  "password": "string",
  "device_info": "string"
}

Response:
{
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer",
  "expires_in": 3600
}
```

### Token Refresh
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "string"
}
```

### User Logout
```http
POST /api/v1/auth/logout
Authorization: Bearer <token>
Content-Type: application/json

{
  "refresh_token": "string"
}
```

### Get Current User
```http
GET /api/v1/auth/me
Authorization: Bearer <token>
```

### Get User Profile
```http
GET /api/v1/auth/me/profile
Authorization: Bearer <token>
```

---

## Content Management Endpoints

### Content CRUD
```http
# Create Content
POST /api/v1/content
Authorization: Bearer <token>
Content-Type: application/json

{
  "content_type": "video|audio|text|document|interactive|mixed",
  "title": "string",
  "description": "string",
  "subject": "string",
  "grade": 1-15,
  "knowledge_points": ["id1", "id2"],
  "file_url": "string",
  "transcript": "string"
}

# List Content
GET /api/v1/content?subject=math&grade=5&page=1&limit=20

# Get Content by ID
GET /api/v1/content/{id}

# Update Content
PUT /api/v1/content/{id}

# Delete Content
DELETE /api/v1/content/{id}

# Publish/Archive
PATCH /api/v1/content/{id}/status
```

### Course Management
```http
# Create Course
POST /api/v1/content/courses
{
  "title": "string",
  "description": "string",
  "subject": "string",
  "grade": 1-15,
  "price": 0,
  "validity_days": 365,
  "cover_image": "string"
}

# Get Course by ID
GET /api/v1/content/courses/{id}

# List Courses
GET /api/v1/content/courses?subject=math&grade=5

# Update Course
PUT /api/v1/content/courses/{id}
```

### Lesson Management
```http
# Create Lesson
POST /api/v1/content/lessons
{
  "course_id": 1,
  "title": "string",
  "description": "string",
  "content_type": "video",
  "file_url": "string",
  "duration": 1800,
  "order_index": 1
}

# List Lessons by Course
GET /api/v1/content/courses/{course_id}/lessons

# Update Lesson
PUT /api/v1/content/lessons/{id}
```

### Question Bank
```http
# Create Question
POST /api/v1/content/questions
{
  "question_type": "single_choice|multiple_choice|fill_blank|essay|calculation|cloze",
  "subject": "string",
  "grade": 1-15,
  "difficulty": "easy|medium|hard",
  "question_text": "string",
  "options": ["A", "B", "C", "D"],
  "answer": "string",
  "analysis": "string",
  "knowledge_points": ["id1"]
}

# Search Questions
GET /api/v1/content/questions/search?q=keyword&subject=math&difficulty=medium

# List Questions
GET /api/v1/content/questions?subject=math&grade=5&page=1

# Get Question by ID
GET /api/v1/content/questions/{id}

# Update Question
PUT /api/v1/content/questions/{id}

# Delete Question
DELETE /api/v1/content/questions/{id}
```

### Knowledge Points
```http
# List Knowledge Points
GET /api/v1/content/knowledge-points?subject=math&grade=5

# Get Hierarchy
GET /api/v1/content/knowledge-points/tree?subject=math&grade=5
```

### Progress Tracking
```http
# Update Progress
POST /api/v1/content/progress
{
  "content_id": 1,
  "progress_percentage": 50.0,
  "is_completed": false
}

# Get Progress
GET /api/v1/content/progress?content_id=1
```

### User Favorites
```http
# Add Favorite
POST /api/v1/content/favorites
{
  "content_id": 1
}

# List Favorites
GET /api/v1/content/favorites?type=course&limit=20

# Remove Favorite
DELETE /api/v1/content/favorites/{id}
```

---

## Learning System Endpoints

### Exercise Records
```http
# Create Exercise Record
POST /api/v1/learning/exercises
{
  "subject": "math",
  "question_count": 10,
  "correct_count": 8,
  "wrong_count": 2,
  "study_minutes": 15,
  "question_ids": [1, 2, 3],
  "answers": {"1": "A", "2": "B"},
  "exercise_type": "practice|test"
}

# List Exercise Records
GET /api/v1/learning/exercises?subject=math&days=7

# Get Statistics
GET /api/v1/learning/exercises/stats?subject=math&days=30

# Get by Subject
GET /api/v1/learning/exercises/subjects/{subject_name}
```

### Wrong Questions
```http
# Add Wrong Question
POST /api/v1/learning/wrong-questions
{
  "question_id": 1,
  "subject": "math",
  "error_type": "concept|calculation|carelessness",
  "wrong_answer": "string",
  "note": "string"
}

# List Wrong Questions
GET /api/v1/learning/wrong-questions?subject=math&mastered=false

# Update Wrong Question
PUT /api/v1/learning/wrong-questions/{id}
{
  "note": "string",
  "review_count": 1
}

# Review Wrong Questions
POST /api/v1/learning/wrong-questions/review
{
  "question_ids": [1, 2, 3]
}

# Mark as Mastered
PATCH /api/v1/learning/wrong-questions/{id}/master
```

### Study Plans
```http
# Create Study Plan
POST /api/v1/learning/study-plans
{
  "subject": "math",
  "goal_type": "daily_minutes|weekly_exercises",
  "target_value": 60,
  "start_date": "2025-01-01",
  "end_date": "2025-12-31"
}

# List Study Plans
GET /api/v1/learning/study-plans?status=active

# Update Progress
PUT /api/v1/learning/study-plans/{id}/progress
{
  "completed_value": 30
}
```

### Notes
```http
# Create Note
POST /api/v1/learning/notes
{
  "content_id": 1,
  "title": "string",
  "content": "string",
  "tags": ["tag1", "tag2"],
  "is_public": false
}

# List Notes
GET /api/v1/learning/notes?folder=default&tag=math

# Delete Note
DELETE /api/v1/learning/notes/{id}
```

### Achievements
```http
# List Achievements
GET /api/v1/learning/achievements

# Check Progress
GET /api/v1/learning/achievements/check
```

### Learning Streak
```http
# Get Current Streak
GET /api/v1/learning/streak

# Record Activity
POST /api/v1/learning/streak/record
```

---

## AI Service Endpoints

### Essay Evaluation
```http
POST /api/v1/ai/essay/evaluate
Authorization: Bearer <token>
Content-Type: application/json

{
  "essay_content": "string",
  "title": "string (optional)",
  "grade": 5,
  "subject": "chinese|english"
}

Response:
{
  "overall_score": 85,
  "content_score": 90,
  "structure_score": 80,
  "language_score": 85,
  "creativity_score": 75,
  "feedback": "string",
  "suggestions": ["suggestion1", "suggestion2"]
}
```

### Speech Evaluation
```http
POST /api/v1/ai/speech/evaluate
{
  "audio_url": "string",
  "text": "reference text",
  "type": "reading|speaking"
}

Response:
{
  "overall_score": 90,
  "pronunciation_score": 92,
  "fluency_score": 88,
  "accuracy_score": 85,
  "feedback": "string",
  "detailed_analysis": {...}
}
```

### Content Recommendations
```http
POST /api/v1/ai/recommendations/content
{
  "user_id": 1,
  "subject": "math",
  "grade": 5,
  "weak_points": ["algebra", "geometry"],
  "interests": ["puzzle", "game"],
  "limit": 10
}

Response:
{
  "recommendations": [
    {
      "content_id": 1,
      "title": "string",
      "type": "video",
      "relevance_score": 0.95,
      "reason": "string"
    }
  ]
}
```

### Question Answering
```http
POST /api/v1/ai/questions/answer
{
  "question": "string",
  "subject": "math",
  "grade": 5,
  "context": "additional context"
}

Response:
{
  "answer": "string",
  "explanation": "string",
  "related_concepts": ["concept1", "concept2"]
}
```

### Chat Assistant
```http
POST /api/v1/ai/chat
{
  "message": "string",
  "conversation_history": [
    {"role": "user", "content": "previous message"},
    {"role": "assistant", "content": "previous response"}
  ],
  "user_type": "student|parent|teacher"
}

Response:
{
  "response": "string",
  "suggestions": ["suggestion1", "suggestion2"]
}
```

### AI Configuration
```http
GET /api/v1/ai/config

Response:
{
  "model": "glm-4-plus",
  "temperature": 0.7,
  "max_tokens": 2000,
  "features": {
    "essay_evaluation": true,
    "speech_evaluation": true,
    "content_recommendation": true,
    "question_answering": true,
    "chat_assistant": true
  }
}
```

### Health Check
```http
GET /api/v1/ai/health

Response:
{
  "status": "healthy|unhealthy",
  "service": "GLM-4 AI",
  "model": "glm-4-plus"
}
```

---

## Parent Management Endpoints

### Child Management
```http
# List Children
GET /api/v1/parent/children
Authorization: Bearer <token>

# Add Child
POST /api/v1/parent/children
{
  "real_name": "string",
  "grade": 5,
  "class_id": 1,
  "school_id": 1,
  "birthday": "2015-01-01",
  "gender": "male|female|other",
  "interests": ["math", "music"],
  "weak_subjects": ["english"],
  "avatar": "string",
  "relationship": "father|mother|grandfather|guardian"
}

# Update Child Profile
PUT /api/v1/parent/children/{child_id}
{
  "real_name": "string",
  "grade": 6,
  "interests": ["math"],
  "avatar": "string"
}

# Get Child Details
GET /api/v1/parent/children/{child_id}
```

### Time Limits
```http
# Create Time Limit
POST /api/v1/parent/time-limits
{
  "daily_minutes": 120,
  "weekdays_only": false,
  "start_time": "08:00",
  "end_time": "21:00",
  "allowed_apps": ["learning", "reading"],
  "applies_to": [1, 2]
}

# List Time Limits
GET /api/v1/parent/time-limits

# Update Time Limit
PUT /api/v1/parent/time-limits/{limit_id}
{
  "daily_minutes": 90,
  "weekdays_only": true
}
```

### Learning Reports
```http
POST /api/v1/parent/reports
{
  "child_id": 1,
  "report_type": "daily|weekly|monthly",
  "start_date": "2025-01-01",
  "end_date": "2025-01-31"
}

Response:
{
  "total_study_minutes": 480,
  "total_exercises": 25,
  "total_correct_rate": 85.5,
  "completed_lessons": 10,
  "active_days": 5,
  "subject_stats": [
    {
      "subject": "math",
      "study_minutes": 180,
      "exercises": 12,
      "correct_rate": 90.0
    }
  ],
  "suggestions": ["suggestion1", "suggestion2"]
}
```

### Study Goals
```http
# Create Study Goal
POST /api/v1/parent/goals
{
  "child_id": 1,
  "subject": "math",
  "target_score": 90,
  "target_minutes": 120,
  "deadline": "2025-12-31"
}

# List Study Goals
GET /api/v1/parent/goals?child_id=1&status=active
```

### Notifications
```http
PUT /api/v1/parent/notifications
{
  "enable_push": true,
  "enable_email": true,
  "enable_sms": false,
  "study_reminder": true,
  "homework_reminder": true,
  "achievement_reminder": true
}
```

---

## Teacher Management Endpoints ✨ NEW

### Class Management
```http
# List Classes
GET /api/v1/teacher/classes
Authorization: Bearer <token>

Response:
[
  {
    "id": 1,
    "name": "Class 5A",
    "grade": 5,
    "school_id": 1,
    "student_count": 30,
    "created_at": "2025-01-01"
  }
]

# Get Class Students
GET /api/v1/teacher/classes/{class_id}/students

# Get Class Statistics
GET /api/v1/teacher/classes/{class_id}/statistics?subject=math

Response:
{
  "total_students": 30,
  "active_students": 25,
  "total_homework": 15,
  "submitted_homework": 12,
  "total_exercises": 450,
  "average_correct_rate": 85.5
}
```

### Homework Management
```http
# Create Homework
POST /api/v1/teacher/homework
{
  "class_id": 1,
  "title": "Math Homework 1",
  "description": "Complete exercises 1-10",
  "subject": "math",
  "grade": 5,
  "question_ids": [1, 2, 3, 4, 5],
  "assigned_at": "2025-01-01",
  "deadline": "2025-01-15",
  "total_score": 100,
  "pass_score": 60,
  "weight": 0.1,
  "ai_graded": true,
  "auto_release": true,
  "attachments": ["file1.pdf"]
}

# Update Homework
PUT /api/v1/teacher/homework/{homework_id}
{
  "deadline": "2025-01-20",
  "total_score": 100,
  "status": "active|closed|archived"
}

# Get Homework Submissions
GET /api/v1/teacher/homework/{homework_id}/submissions?status=submitted

# Batch Grade Submissions
POST /api/v1/teacher/homework/{homework_id}/grade
{
  "scores": {
    "1": 85,
    "2": 90,
    "3": 78
  },
  "feedback": {
    "1": "Good work!",
    "2": "Excellent!",
    "3": "Keep practicing."
  }
}

Response:
{
  "message": "Successfully graded 3 submissions",
  "graded_count": 3
}
```

### Student Progress
```http
GET /api/v1/teacher/students/{student_id}/progress?subject=math

Response:
{
  "student_id": 1,
  "subject": "math",
  "total_exercises": 45,
  "avg_accuracy": 88.5,
  "wrong_questions": 8,
  "completed_homework": 12,
  "avg_homework_score": 85.0,
  "lessons_completed": 8,
  "total_study_minutes": 360,
  "last_updated": "2025-01-15"
}
```

### Announcements
```http
# Create Announcement
POST /api/v1/teacher/announcements
{
  "title": "Midterm Exam Notice",
  "content": "The midterm exam will be held on...",
  "target_type": "all|class|grade",
  "target_grades": [5, 6],
  "priority": "normal|important|urgent",
  "attachments": ["notice.pdf"]
}

# List Announcements
GET /api/v1/teacher/announcements?class_id=1&limit=20

# Update Announcement
PUT /api/v1/teacher/announcements/{announcement_id}
{
  "title": "Updated Notice",
  "priority": "urgent",
  "is_pinned": true
}

# Delete Announcement
DELETE /api/v1/teacher/announcements/{announcement_id}
```

---

## Common Error Responses

### 400 Bad Request
```json
{
  "detail": "Validation error"
}
```

### 401 Unauthorized
```json
{
  "detail": "Invalid authentication credentials"
}
```

### 403 Forbidden
```json
{
  "detail": "You don't have access to this resource"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```

---

## Rate Limiting

API requests are rate limited (to be configured):
- Default: 100 requests per 15 minutes per user
- Burst: 20 requests per minute

## Pagination

List endpoints support pagination:
```
?offset=0&limit=20
```

## Sorting

List endpoints support sorting:
```
?sort_by=created_at&order=desc
```

## Filtering

Most list endpoints support filtering by various fields:
```
?subject=math&grade=5&status=active
```

---

**Documentation Auto-Generated**: FastAPI Swagger UI
**Swagger UI**: http://localhost:8000/docs
**ReDoc**: http://localhost:8000/redoc
