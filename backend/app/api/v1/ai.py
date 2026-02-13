"""
AI service integration API endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query

from app.core.database import get_db
from app.schemas.ai import (
    EssayEvaluationRequest, EssayEvaluation,
    SpeechEvaluationRequest, SpeechEvaluation,
    RecommendationRequest, RecommendationResponse,
    QuestionAnswerRequest, QuestionAnswer,
    ChatRequest, ChatResponse,
)
from app.services.ai_service import ai_service
from app.utils.deps import get_current_user


router = APIRouter(prefix="/ai", tags=["AI Services"])


# ==================== Essay Evaluation ====================

@router.post("/essay/evaluate", response_model=EssayEvaluation)
async def evaluate_essay(
    request: EssayEvaluationRequest,
    current_user = Depends(get_current_user),
):
    """
    Evaluate student essay using AI.

    Requires authentication.
    - **essay_content**: Essay text content
    - **title**: Essay title (optional)
    - **grade**: Student grade (1-15)
    - **subject**: Subject
    """
    try:
        result = await ai_service.evaluate_essay(request)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Essay evaluation failed: {str(e)}"
        )


# ==================== Speech Evaluation ====================

@router.post("/speech/evaluate", response_model=SpeechEvaluation)
async def evaluate_speech(
    request: SpeechEvaluationRequest,
    current_user = Depends(get_current_user),
):
    """
    Evaluate student speech using AI.

    Requires authentication.
    - **audio_url**: Audio file URL
    - **text**: Reference text
    - **type**: Evaluation type (reading, speaking)
    """
    try:
        result = await ai_service.evaluate_speech(request)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Speech evaluation failed: {str(e)}"
        )


# ==================== Content Recommendation ====================

@router.post("/recommendations/content", response_model=RecommendationResponse)
async def recommend_content(
    request: RecommendationRequest,
    current_user = Depends(get_current_user),
):
    """
    Get personalized content recommendations.

    Requires authentication.
    - **subject**: Filter by subject (optional)
    - **grade**: Student grade (optional)
    - **weak_points**: Weak knowledge points (optional)
    - **interests**: User interests (optional)
    - **limit**: Number of recommendations (default 10)
    """
    try:
        # Override user_id with current user
        request.user_id = current_user.id
        result = await ai_service.recommend_content(request)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Content recommendation failed: {str(e)}"
        )


# ==================== Question Answering ====================

@router.post("/questions/answer", response_model=QuestionAnswer)
async def answer_question(
    request: QuestionAnswerRequest,
    current_user = Depends(get_current_user),
):
    """
    Get AI answer for a question.

    Requires authentication.
    - **question**: Question text
    - **subject**: Subject
    - **grade**: Student grade
    - **context**: Additional context (optional)
    """
    try:
        result = await ai_service.answer_question(request)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Question answering failed: {str(e)}"
        )


# ==================== Chat Assistant ====================

@router.post("/chat", response_model=ChatResponse)
async def chat_with_assistant(
    request: ChatRequest,
    current_user = Depends(get_current_user),
):
    """
    Interactive chat with AI learning assistant.

    Requires authentication.
    - **message**: User message
    - **conversation_history**: Chat history (optional)
    - **user_type**: User type (student, parent, teacher)
    """
    try:
        result = await ai_service.chat(request)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Chat service failed: {str(e)}"
        )


# ==================== AI Configuration ====================

@router.get("/config")
async def get_ai_config(current_user = Depends(get_current_user)):
    """
    Get AI service configuration.

    Returns AI model information.
    """
    from app.services.ai_service import AIConfig

    return {
        "model": AIConfig.MODEL,
        "temperature": AIConfig.TEMPERATURE,
        "max_tokens": AIConfig.MAX_TOKENS,
        "features": {
            "essay_evaluation": True,
            "speech_evaluation": True,
            "content_recommendation": True,
            "question_answering": True,
            "chat_assistant": True,
        }
    }


# ==================== Health Check ====================

@router.get("/health")
async def health_check():
    """
    AI service health check.

    Check if AI service is available.
    """
    try:
        from app.services.ai_service import ai_service

        # Test AI service availability
        is_available = ai_service.client is not None

        return {
            "status": "healthy" if is_available else "unhealthy",
            "service": "GLM-4 AI",
            "model": "glm-4-plus",
        }
    except Exception:
        return {
            "status": "unhealthy",
            "service": "GLM-4 AI",
            "error": str(e),
        }
