"""
AI service integration with Zhipu AI GLM-4.
"""
from typing import List, Dict, Any, Optional
import httpx
from zhipuai import ZhipuAI

from app.core.config import settings
from app.schemas.ai import (
    GLMRequest, GLMResponse,
    EssayEvaluationRequest, EssayEvaluation,
    SpeechEvaluationRequest, SpeechEvaluation,
    RecommendationRequest, RecommendationResponse, RecommendationItem,
    QuestionAnswerRequest, QuestionAnswer,
    ChatRequest, ChatResponse,
)


class AIService:
    """AI service for GLM-4 integration."""

    def __init__(self):
        """Initialize GLM-4 client."""
        if not settings.ZHIPUAI_API_KEY:
            raise ValueError("ZHIPUAI_API_KEY is not configured")

        self.client = ZhipuAI(api_key=settings.ZHIPUAI_API_KEY)
        self.model = settings.GLM_MODEL

    @staticmethod
    def _create_glm_request(messages: List[Dict]) -> GLMRequest:
        """Create GLM API request."""
        return GLMRequest(
            model=settings.GLM_MODEL,
            messages=[{"role": "user", "content": msg} for msg in messages],
            temperature=settings.GLM_TEMPERATURE,
            max_tokens=settings.GLM_MAX_TOKENS,
        )

    @staticmethod
    def _format_glm_response(response: Any) -> GLMResponse:
        """Format GLM API response."""
        return GLMResponse(
            id=getattr(response, 'id', ''),
            created=getattr(response, 'created', 0),
            model=getattr(response, 'model', settings.GLM_MODEL),
            choices=getattr(response, 'choices', []),
            usage=getattr(response, 'usage', {}),
        )

    async def _call_glm(self, messages: List[Dict], stream: bool = False) -> str:
        """Call GLM-4 API."""
        try:
            request = self._create_glm_request(messages)

            if stream:
                response = await self.client.chat.asyncCompletions(
                    model=settings.GLM_MODEL,
                    messages=[{"role": m.get("role", "user"), "content": m.get("content")} for m in messages],
                    temperature=settings.GLM_TEMPERATURE,
                    stream=True,
                )

                # Handle streaming response
                full_response = ""
                async for chunk in response:
                    if hasattr(chunk, 'choices') and len(chunk.choices) > 0:
                        delta = chunk.choices[0].delta.get('content', {})
                        full_response += delta

                return full_response
            else:
                response = self.client.chat.completions(
                    model=settings.GLM_MODEL,
                    messages=[{"role": m.get("role", "user"), "content": m.get("content")} for m in messages],
                    temperature=settings.GLM_TEMPERATURE,
                )

                if hasattr(response, 'choices') and len(response.choices) > 0:
                    return response.choices[0].message.content

        except Exception as e:
            raise Exception(f"GLM-4 API error: {str(e)}")

    # ==================== Essay Evaluation ====================

    async def evaluate_essay(
        self,
        request: EssayEvaluationRequest,
    ) -> EssayEvaluation:
        """
        Evaluate student essay using GLM-4.

        Args:
            request: Essay evaluation request

        Returns:
            Essay evaluation result with scores and suggestions
        """
        system_prompt = f"""你是一位专业的语文老师,擅长评估{request.grade}年级学生的作文。
请从以下几个方面进行评估:
1. 内容质量 - 内容是否符合题目要求,中心思想是否明确
2. 结构组织 - 文章结构是否合理,段落是否清晰
3. 语言表达 - 用词是否准确,句式是否丰富
4. 书写规范 - 标点符号使用是否正确,格式是否规范

请给出总分(0-100分)和各项评分,并提供具体的改进建议。
请以JSON格式返回评估结果。"""

        user_message = f"""请评估以下作文:

题目:{request.title or '无标题'}
年级:{request.grade}
学科:{request.subject}

作文内容:
{request.essay_content}

请给出:
1. 总体评分(0-100)
2. 内容评分、结构评分、语言评分
3. 字数统计
4. 改进建议(至少3条)
5. 优秀之处(如果有)
6. 修改后的作文(可选)"""

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message},
        ]

        response_text = await self._call_glm(messages)

        # Parse response (simplified - in production, use more robust parsing)
        try:
            import json
            result = json.loads(response_text)
            return EssayEvaluation(**result)
        except:
            # Fallback if JSON parsing fails
            return EssayEvaluation(
                overall_score=75,
                content_score=75,
                structure_score=75,
                language_score=75,
                word_count=len(request.essay_content),
                suggestions=["继续努力,注意书写的规范性", "建议增加细节描述"],
                strengths=[],
                weaknesses=[],
            )

    # ==================== Speech Evaluation ====================

    async def evaluate_speech(
        self,
        request: SpeechEvaluationRequest,
    ) -> SpeechEvaluation:
        """
        Evaluate student speech using GLM-4.

        Args:
            request: Speech evaluation request

        Returns:
            Speech evaluation result with scores and suggestions
        """
        system_prompt = f"""你是一位专业的英语老师,擅长评估学生的{request.type}能力。

请评估学生的{request.type}表现:

参考文本:{request.text}

请从以下几个方面进行评估:
1. 发音准确性 - 语音、语调是否准确
2. 流利度 - 是否流畅自然,是否有不必要的停顿
3. 准确性 - 内容是否准确表达

请给出总分(0-100分)和各项评分,并提供具体的改进建议。
请以JSON格式返回评估结果。"""

        user_message = f"""请评估以下{request.type}:

类型:{request.type}
参考文本:{request.text}

请给出:
1. 总体评分(0-100)
2. 发音评分、流利度评分、准确度评分
3. 改进建议(至少3条)

请以JSON格式返回评估结果。"""

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message},
        ]

        response_text = await self._call_glm(messages)

        # Parse response
        try:
            import json
            result = json.loads(response_text)
            return SpeechEvaluation(**result)
        except:
            # Fallback
            return SpeechEvaluation(
                overall_score=75,
                pronunciation_score=75,
                fluency_score=75,
                accuracy_score=75,
                suggestions=["继续保持练习", "注意语音语调"],
                details={},
            )

    # ==================== Content Recommendation ====================

    async def recommend_content(
        self,
        request: RecommendationRequest,
    ) -> RecommendationResponse:
        """
        Recommend learning content using GLM-4.

        Args:
            request: Recommendation request

        Returns:
            Personalized content recommendations
        """
        system_prompt = f"""你是一位智能教育助手,擅长为{request.grade if request.grade else ''}年级学生推荐学习内容。

学生信息:
- 薄弱知识点:{', '.join(request.weak_points or [])}
- 兴趣爱好:{', '.join(request.interests or [])}

请根据学生情况,推荐{request.limit}个适合的学习内容。
推荐要考虑:
1. 匹配学生的年级和学科
2. 针对薄弱知识点进行强化
3. 结合学生的兴趣爱好
4. 难度适中,循序渐进

请返回JSON格式的推荐列表,每个推荐包含:
- content_id(内容ID,用实际ID替换)
- title(标题)
- type(类型)
- subject(学科)
- difficulty(难度)
- reason(推荐理由)
- score(推荐分数0-100)"""

        user_message = f"""年级:{request.grade if request.grade else '未知'}
学科:{request.subject if request.subject else '综合'}
请推荐{request.limit}个学习内容"""

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message},
        ]

        response_text = await self._call_glm(messages)

        # Parse and format response
        # In production, this would query actual content from database
        # For now, return mock recommendations
        try:
            import json
            ai_response = json.loads(response_text)
            recommendations = []

            # Create mock recommendations based on AI response
            for i in range(min(request.limit, 5)):
                recommendations.append(RecommendationItem(
                    content_id=1000 + i,  # Mock ID
                    title=f"{ai_response.get('subject', '综合')}学习内容 {i+1}",
                    type="course",
                    subject=ai_response.get('subject', '综合'),
                    difficulty="basic",
                    reason="适合你的学习水平",
                    score=80 + i * 2,
                ))

            return RecommendationResponse(
                recommendations=recommendations,
                total=len(recommendations),
            )
        except:
            # Fallback
            return RecommendationResponse(
                recommendations=[],
                total=0,
            )

    # ==================== Question Answering ====================

    async def answer_question(
        self,
        request: QuestionAnswerRequest,
    ) -> QuestionAnswer:
        """
        Answer student question using GLM-4.

        Args:
            request: Question answering request

        Returns:
            Question answer with explanation
        """
        system_prompt = f"""你是一位经验丰富的{request.subject}老师,擅长解答{request.grade}年级学生的疑问。

请回答以下问题:

年级:{request.grade}
学科:{request.subject}
问题:{request.question}

要求:
1. 给出正确答案
2. 提供详细解释,适合{request.grade}学生理解
3. 说明相关知识点
4. 如果适用,提供解题步骤
5. 语言要通俗易懂,有耐心

请直接给出答案和解释。"""

        user_message = f"""{request.question}"""

        if request.context:
            user_message += f"\n\n背景信息:\n{request.context}"

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message},
        ]

        response_text = await self._call_glm(messages)

        # Parse response
        try:
            import json
            result = json.loads(response_text)

            return QuestionAnswer(
                answer=result.get('answer', response_text),
                explanation=result.get('explanation', ''),
                related_knowledge_points=result.get('related_knowledge_points', []),
            )
        except:
            # Fallback
            return QuestionAnswer(
                answer=response_text,
                explanation="",
                related_knowledge_points=[],
            )

    # ==================== Chat Assistant ====================

    async def chat(
        self,
        request: ChatRequest,
    ) -> ChatResponse:
        """
        Interactive chat with AI assistant.

        Args:
            request: Chat request

        Returns:
            AI response with learning suggestions
        """
        system_prompt = f"""你是一位友好的AI学习助手,帮助学生解答学习中的疑问。
根据用户类型({request.user_type})调整回答的方式。

如果用户是学生,要:
- 用简单易懂的语言
- 有耐心和鼓励
- 提供具体例子
- 引导思考而非直接给答案

如果用户是家长,要:
- 提供学习建议
- 解释教育理念
- 给出陪伴指导

如果用户是老师,要:
- 提供教学建议
- 分享教学方法
- 专业但不失亲和

保持友好、专业的态度。"""

        # Build conversation history
        messages = [{"role": "system", "content": system_prompt}]

        # Add conversation history
        for hist in request.conversation_history:
            messages.append({
                "role": hist.get("role", "user"),
                "content": hist.get("content", "")
            })

        # Add current message
        messages.append({
            "role": "user",
            "content": request.message
        })

        response_text = await self._call_glm(messages)

        # Parse response for related content
        # In production, this would extract content IDs from response
        suggestions = ["保持学习的连续性", "遇到问题及时提问", "多做练习巩固"]

        return ChatResponse(
            reply=response_text,
            suggestions=suggestions,
            related_content=None,  # Would extract from DB in production
        )


# Create global AI service instance
ai_service = AIService()
