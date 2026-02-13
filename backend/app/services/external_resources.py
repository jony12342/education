"""
外部教育资源集成服务
集成Khan Academy和OpenStax等开源教育资源
"""

import httpx
import asyncio
from typing import List, Dict, Optional
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.course import Course, Lesson, Question, KnowledgePoint
from app.core.database import get_db


class KhanAcademyResource(BaseModel):
    """Khan Academy资源模型"""
    id: str
    title: str
    description: str
    subject: str
    grade_level: str
    url: str
    video_url: Optional[str] = None
    duration: Optional[int] = None
    thumbnail_url: Optional[str] = None


class OpenStaxResource(BaseModel):
    """OpenStax资源模型"""
    id: str
    title: str
    book_url: str
    subject: str
    grade_level: str
    description: str
    author: str
    license: str
    thumbnail_url: Optional[str] = None


class ExternalResourceService:
    """外部教育资源服务"""

    KHAN_ACADEMY_API_BASE = "https://khanacademy.org/api/v1"
    KAAP_API_KEY = ""  # 需要在环境变量中配置

    @staticmethod
    async def fetch_khan_academy_math(subject: str, grade: str) -> List[KhanAcademyResource]:
        """获取Khan Academy数学资源"""
        try:
            async with httpx.AsyncClient() as client:
                # 获取数学课程列表
                response = await client.get(
                    f"{ExternalResourceService.KHAN_ACADEMY_API_BASE}/exercises",
                    params={
                        "subject": subject,
                        "limit": 20,
                    },
                    timeout=30.0,
                )

                if response.status_code == 200:
                    data = response.json()
                    resources = []

                    for item in data.get("data", []):
                        resource = KhanAcademyResource(
                            id=item.get("id", ""),
                            title=item.get("title", ""),
                            description=item.get("description", ""),
                            subject=subject,
                            grade_level=grade,
                            url=f"https://khanacademy.org{item.get('relative_url', '')}",
                            video_url=item.get("download_url", None),
                            thumbnail_url=item.get("image_url", None),
                        )
                        resources.append(resource)

                    return resources

                return []
        except Exception as e:
            print(f"Error fetching Khan Academy: {e}")
            return []

    @staticmethod
    async def fetch_openstax_books(subject: str, grade: str) -> List[OpenStaxResource]:
        """获取OpenStax开源教材"""
        try:
            async with httpx.AsyncClient() as client:
                # 获取OpenStax书籍列表
                response = await client.get(
                    f"https://openstax.org/sitemap.json",
                    timeout=30.0,
                )

                if response.status_code == 200:
                    data = response.json()
                    resources = []

                    # 简化处理 - 实际应用需要更复杂的解析
                    for book in data.get("books", [])[:20]:
                        # 匹配科目和年级
                        if subject.lower() in book.get("subject", "").lower() and \
                           grade.lower() in book.get("grade", "").lower():
                            resource = OpenStaxResource(
                                id=book.get("id", ""),
                                title=book.get("title", ""),
                                book_url=book.get("download_url", ""),
                                subject=subject,
                                grade_level=grade,
                                description=book.get("description", ""),
                                author=book.get("author", "OpenStax"),
                                license=book.get("license", "CC BY"),
                                thumbnail_url=book.get("thumbnail", None),
                            )
                            resources.append(resource)

                    return resources

                return []
        except Exception as e:
            print(f"Error fetching OpenStax: {e}")
            return []

    @staticmethod
    def format_for_platform(content: any, platform: str) -> Dict:
        """将外部资源格式化为平台可用格式"""
        if platform == "khan_academy":
            return {
                "title": content.title,
                "description": content.description,
                "external_id": content.id,
                "external_url": content.url,
                "source": "khan_academy",
                "thumbnail_url": content.thumbnail_url,
                "subject": content.subject,
                "grade_level": content.grade_level,
                "is_published": True,
                "estimated_hours": 1,  # 默认1小时
                "difficulty_level": "medium",
            }

        elif platform == "openstax":
            return {
                "title": content.title,
                "description": content.description,
                "external_id": content.id,
                "external_url": content.book_url,
                "source": "openstax",
                "thumbnail_url": content.thumbnail_url,
                "subject": content.subject,
                "grade_level": content.grade_level,
                "is_published": True,
                "estimated_hours": 2,  # 教材默认2小时
                "difficulty_level": "easy",
            }

        return {}


class ExternalContentManager:
    """外部内容管理器 - 将外部资源同步到本地数据库"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def sync_khan_academy_content(self, subject: str, grade: str) -> int:
        """同步Khan Academy内容到本地"""
        resources = await ExternalResourceService.fetch_khan_academy_math(subject, grade)

        sync_count = 0
        for resource in resources:
            try:
                # 检查是否已存在
                existing = await self.db.execute(
                    select(Course).where(Course.external_id == resource.id)
                )
                if existing.scalar():
                    continue

                # 创建课程
                course = Course(
                    title=resource.title,
                    description=f"[Khan Academy] {resource.description}",
                    subject=resource.subject,
                    grade_level=resource.grade_level,
                    difficulty_level="medium",
                    estimated_hours=1,
                    is_published=True,
                    external_id=resource.id,
                    external_source="khan_academy",
                    created_by=1,  # admin
                )
                self.db.add(course)
                await self.db.flush()

                # 创建课时
                lesson = Lesson(
                    course_id=course.id,
                    title=f"视频学习",
                    description=f"来自Khan Academy的{resource.title}",
                    lesson_type="video",
                    duration=60,  # 默认60分钟
                    video_url=resource.video_url or resource.url,
                    sort_order=1,
                    is_published=True,
                )
                self.db.add(lesson)
                await self.db.flush()

                sync_count += 1

            except Exception as e:
                print(f"Error syncing resource {resource.id}: {e}")

        return sync_count

    async def sync_openstax_content(self, subject: str, grade: str) -> int:
        """同步OpenStax内容到本地"""
        resources = await ExternalResourceService.fetch_openstax_books(subject, grade)

        sync_count = 0
        for resource in resources:
            try:
                # 检查是否已存在
                existing = await self.db.execute(
                    select(Course).where(Course.external_id == resource.id)
                )
                if existing.scalar():
                    continue

                # 创建课程（使用OpenStax教材）
                course = Course(
                    title=resource.title,
                    description=f"[OpenStax] {resource.description}",
                    subject=resource.subject,
                    grade_level=resource.grade_level,
                    difficulty_level="easy",
                    estimated_hours=2,
                    is_published=True,
                    external_id=resource.id,
                    external_source="openstax",
                    created_by=1,
                )
                self.db.add(course)
                await self.db.flush()

                # 创建课时（PDF阅读）
                lesson = Lesson(
                    course_id=course.id,
                    title=f"教材阅读",
                    description=f"阅读{resource.title}",
                    lesson_type="text",
                    duration=120,
                    content_text=f"<p>请访问教材链接：<a href='{resource.book_url}' target='_blank'>{resource.title}</a></p>",
                    sort_order=1,
                    is_published=True,
                )
                self.db.add(lesson)
                await self.db.flush()

                sync_count += 1

            except Exception as e:
                print(f"Error syncing resource {resource.id}: {e}")

        return sync_count


# API端点（将在api/v1/content.py中添加路由）
async def fetch_external_resources(subject: str, grade: str, platforms: List[str]):
    """获取外部教育资源"""
    results = {
        "khan_academy": [],
        "openstax": [],
    }

    if "khan_academy" in platforms:
        khan_resources = await ExternalResourceService.fetch_khan_academy_math(subject, grade)
        results["khan_academy"] = [
            ExternalResourceService.format_for_platform(r, "khan_academy")
            for r in khan_resources[:10]  # 限制10个结果
        ]

    if "openstax" in platforms:
        openstax_resources = await ExternalResourceService.fetch_openstax_books(subject, grade)
        results["openstax"] = [
            ExternalResourceService.format_for_platform(r, "openstax")
            for r in openstax_resources[:10]
        ]

    return results


async def sync_external_content_to_db(subject: str, grade: str, platforms: List[str]):
    """同步外部内容到数据库（需要先获取管理员用户ID）"""
    from app.core.database import get_db

    async for db in get_db():
        manager = ExternalContentManager(db)
        total_synced = 0

        for platform in platforms:
            if platform == "khan_academy":
                count = await manager.sync_khan_academy_content(subject, grade)
                total_synced += count
            elif platform == "openstax":
                count = await manager.sync_openstax_content(subject, grade)
                total_synced += count

        return {
            "success": True,
            "message": f"成功同步 {total_synced} 个资源到数据库",
            "total_synced": total_synced,
        }


# 使用示例和说明
EXTERNAL_SYNC_GUIDE = """
## 外部教育资源集成说明

### 支持的平台

#### 1. Khan Academy
- 提供数学、科学、编程等免费教育资源
- API地址：https://khanacademy.org/api
- 支持视频、练习题、文章等

#### 2. OpenStax
- 提供大学级别的免费开源教材
- 包含丰富的学科：数学、科学、经济学、哲学等
- 所有教材采用Creative Commons许可证
- 地址：https://openstax.org

### 集成方式

1. **API集成**: 调用平台API获取资源
2. **内容同步**: 将外部资源同步到本地数据库
3. **统一展示**: 在同一界面展示自建和外部资源
4. **本地缓存**: 定期更新本地内容

### API调用示例

```python
from app.services.external_resources import fetch_external_resources, sync_external_content_to_db

# 获取外部资源
resources = await fetch_external_resources(
    subject="math",
    grade="g1",
    platforms=["khan_academy", "openstax"]
)

# 同步到数据库
result = await sync_external_content_to_db(
    subject="math",
    grade="g1",
    platforms=["khan_academy", "openstax"]
)
```

### 数据库字段说明

外部资源将使用以下额外字段：

- `external_id`: 外部平台的资源ID
- `external_source`: 资源来源（khan_academy, openstax）
- `video_url`: 外部视频链接（如有）
- `book_url`: 外部教材链接（如有）
- `thumbnail_url`: 外部缩略图

### 注意事项

1. 遵守各平台的使用条款和API限制
2. 尊重内容创作者的版权
3. 在UI中明确标注内容来源
4. 提供用户反馈和举报机制
5. 定期检查外部资源的可用性

### 配置要求

需要在 `.env` 中添加：
```
KHAN_ACADEMY_API_KEY=your_api_key_here
ENABLE_EXTERNAL_SYNC=true
EXTERNAL_SYNC_INTERVAL_HOURS=24
```
"""
