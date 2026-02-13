"""
AI service integration with Zhipu AI GLM-4.
"""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class AIConfig:
    """AI configuration."""
    API_KEY: str = ""
    MODEL: str = "glm-4-plus"
    TEMPERATURE: float = 0.7
    MAX_TOKENS: int = 2000


class GLMMessage(BaseModel):
    """GLM message format."""
    role: str = Field(default="user", description="Message role: user, assistant")
    content: str = Field(..., description="Message content")


class GLMRequest(BaseModel):
    """GLM API request format."""
    model: Optional[str] = Field("glm-4-plus", description="Model to use")
    messages: List[GLMMessage] = Field(..., min_length=1, description="Conversation messages")
    temperature: float = Field(0.7, ge=0, le=1, description="Temperature for randomness")
    top_p: float = Field(0.9, ge=0, le=1, description="Top probability for nucleus sampling")
    stream: bool = Field(False, description="Whether to stream response")


class GLMResponse(BaseModel):
    """GLM API response format."""
    id: str = Field(..., description="Response ID")
    created: int = Field(..., description="Creation timestamp")
    model: str = Field(..., description="Model used")
    choices: Optional[List[Dict]] = None
    usage: Optional[Dict] = None


class EssayEvaluationRequest(BaseModel):
    """Essay evaluation request."""
    essay_content: str = Field(..., min_length=10, description="Essay content")
    title: Optional[str] = Field(None, max_length=200, description="Essay title")
    grade: int = Field(..., ge=1, le=15, description="Student grade")
    subject: str = Field(..., max_length=50, description="Subject")


class EssayEvaluation(BaseModel):
    """Essay evaluation result."""
    overall_score: int = Field(..., ge=0, le=100, description="Overall score 0-100")
    content_score: int = Field(..., ge=0, le=100, description="Content score")
    structure_score: int = Field(..., ge=0, le=100, description="Structure score")
    language_score: int = Field(..., ge=0, le=100, description="Language score")
    word_count: int = Field(..., ge=0, description="Word count")
    suggestions: List[str] = Field(default_factory=list, description="Improvement suggestions")
    strengths: List[str] = Field(default_factory=list, description="Essay strengths")
    weaknesses: List[str] = Field(default_factory=list, description="Areas to improve")
    corrected_text: Optional[str] = Field(None, description="Corrected essay text")
    corrected_grammar: Optional[List[Dict]] = Field(None, description="Grammar corrections")


class SpeechEvaluationRequest(BaseModel):
    """Speech evaluation request."""
    audio_url: str = Field(..., description="Audio file URL")
    text: str = Field(..., min_length=1, description="Reference text")
    type: str = Field("reading", description="Type: reading, speaking")


class SpeechEvaluation(BaseModel):
    """Speech evaluation result."""
    overall_score: int = Field(..., ge=0, le=100, description="Overall score 0-100")
    pronunciation_score: int = Field(..., ge=0, le=100, description="Pronunciation score")
    fluency_score: int = Field(..., ge=0, le=100, description="Fluency score")
    accuracy_score: int = Field(..., ge=0, le=100, description="Accuracy score")
    suggestions: List[str] = Field(default_factory=list, description="Improvement suggestions")
    details: Optional[Dict] = None


class RecommendationRequest(BaseModel):
    """Content recommendation request."""
    user_id: int = Field(..., description="User ID")
    subject: Optional[str] = Field(None, max_length=50, description="Filter by subject")
    grade: Optional[int] = Field(None, ge=1, le=15, description="Filter by grade")
    weak_points: Optional[List[str]] = Field(None, description="Weak knowledge points")
    interests: Optional[List[str]] = Field(None, description="User interests")
    limit: int = Field(10, ge=1, le=50, description="Number of recommendations")


class RecommendationItem(BaseModel):
    """Content recommendation item."""
    content_id: int
    title: str
    type: str
    subject: str
    difficulty: str
    reason: str
    score: float


class RecommendationResponse(BaseModel):
    """Content recommendation response."""
    recommendations: List[RecommendationItem]
    total: int


class QuestionAnswerRequest(BaseModel):
    """Question answering request."""
    question: str = Field(..., min_length=5, description="Question text")
    subject: str = Field(..., max_length=50, description="Subject")
    grade: int = Field(..., ge=1, le=15, description="Grade")
    context: Optional[str] = Field(None, description="Additional context")


class QuestionAnswer(BaseModel):
    """Question answering response."""
    answer: str = Field(..., description="Answer text")
    explanation: str = Field(..., description="Explanation")
    related_knowledge_points: List[str] = Field(default_factory=list, description="Related knowledge points")


class ChatRequest(BaseModel):
    """Chat conversation request."""
    message: str = Field(..., min_length=1, description="User message")
    conversation_history: List[Dict[str, str]] = Field(default_factory=list, description="Conversation history")
    user_type: str = Field("student", description="User type for context")


class ChatResponse(BaseModel):
    """Chat conversation response."""
    reply: str = Field(..., description="AI reply")
    suggestions: List[str] = Field(default_factory=list, description="Learning suggestions")
    related_content: Optional[List[int]] = Field(None, description="Related content IDs")
