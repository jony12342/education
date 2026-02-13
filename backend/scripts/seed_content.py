#!/usr/bin/env python3
"""
内容种子数据脚本
为教育平台创建示例课程、课时、题目和知识点
"""

import asyncio
import sys
from pathlib import Path

# 添加项目根目录到Python路径
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.models import (
    User, UserProfile, Course, Lesson, Question,
    QuestionBank, KnowledgePoint, ContentProgress
)
from app.core.security import get_password_hash
import datetime


async def seed_sample_content():
    """创建示例教育内容"""

    # 创建数据库引擎
    engine = create_async_engine("sqlite:///tmp/education.db")
    async_session_maker = sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session_maker() as session:
        print("🌱 开始创建种子数据...")

        # 1. 创建示例管理员用户
        print("📝 创建管理员...")
        admin = User(
            username="admin",
            email="admin@example.com",
            real_name="系统管理员",
            user_type="admin",
            is_active=True,
            hashed_password=get_password_hash("admin123"),
        )
        session.add(admin)
        await session.flush()

        # 获取管理员ID
        admin_id = admin.id

        # 2. 创建用户资料
        profile = UserProfile(
            user_id=admin_id,
            bio="系统管理员账号",
        )
        session.add(profile)

        # 3. 创建示例课程
        print("📚 创建示例课程...")

        courses = []
        subjects = ['math', 'chinese', 'english']

        for subject in subjects:
            for grade in ['g1', 'g2', 'g3']:
                course = Course(
                    title=f"{get_subject_name(subject)} - {get_grade_name(grade)}",
                    description=f"适合{get_grade_name(grade)}学生的{get_subject_name(subject)}基础课程",
                    subject=subject,
                    grade_level=grade,
                    difficulty_level="easy",
                    estimated_hours=20,
                    is_published=True,
                    created_by=admin_id,
                )
                session.add(course)
                courses.append(course)

        await session.flush()
        print(f"   ✅ 创建了 {len(courses)} 门课程")

        # 4. 创建课时
        print("📖 创建课时...")
        lessons = []

        for idx, course in enumerate(courses):
            # 为每门课程创建3-5个课时
            lesson_count = 3 + (idx % 3)

            for lesson_num in range(1, lesson_count + 1):
                lesson = Lesson(
                    course_id=course.id,
                    title=f"第{lesson_num}课：{get_lesson_title(course.subject, lesson_num)}",
                    description=f"这是{get_subject_name(course.subject)}第{lesson_num}课的详细内容",
                    lesson_type="video" if lesson_num % 2 != 0 else "text",
                    duration=15,
                    sort_order=lesson_num,
                    is_published=True,
                )
                session.add(lesson)
                lessons.append(lesson)

        await session.flush()
        print(f"   ✅ 创建了 {len(lessons)} 个课时")

        # 5. 创建题库
        print("📝 创建题库...")
        question_banks = []

        for course in courses[:3]:  # 为前3门课程创建题库
            qb = QuestionBank(
                title=f"{course.title} - 题库",
                description=f"{course.title}课程的练习题库",
                subject=course.subject,
                grade_level=course.grade_level,
                created_by=admin_id,
            )
            session.add(qb)
            question_banks.append(qb)

        await session.flush()
        print(f"   ✅ 创建了 {len(question_banks)} 个题库")

        # 6. 创建题目
        print("❓ 创建题目...")
        questions = []

        # 数学题目
        math_qb = question_banks[0]
        for i in range(1, 21):
            if i <= 10:
                # 选择题
                q = Question(
                    question_bank_id=math_qb.id,
                    subject="math",
                    grade_level="g1",
                    difficulty_level="easy" if i <= 5 else "medium",
                    points=5,
                    question_type="choice",
                    question_text=f"{i}. {i} + {i} 等于几？",
                    correct_answer=str(i + 1 + i),
                    options=str([i, i + 1, i + 2, i + 3]),
                    explanation=f"{i}+{i}={i+1}",
                    created_by=admin_id,
                )
                questions.append(q)
            else:
                # 填空题
                q = Question(
                    question_bank_id=math_qb.id,
                    subject="math",
                    grade_level="g1",
                    difficulty_level="easy",
                    points=3,
                    question_type="fill_blank",
                    question_text=f"数一数，数二数，数三___，数四___，数五_____",
                    correct_answer="5",
                    explanation="从1数到5",
                    created_by=admin_id,
                )
                questions.append(q)

        # 语文题目
        chinese_qb = question_banks[1]
        for i in range(1, 16):
            q = Question(
                question_bank_id=chinese_qb.id,
                subject="chinese",
                grade_level="g1",
                difficulty_level="easy",
                points=3,
                question_type="choice",
                question_text=f"'日'字的拼音是？",
                correct_answer="'rì'",
                options='["\'rì\'", "\'rí\'", "\'ri\'", "\'rǐ\'"],
                explanation="ri的拼音",
                created_by=admin_id,
            )
            questions.append(q)

        # 英语题目
        english_qb = question_banks[2]
        for i in range(1, 16):
            word = ["apple", "banana", "cat", "dog", "egg", "fish", "girl", "hat"][i % 8]
            q = Question(
                question_bank_id=english_qb.id,
                subject="english",
                grade_level="g1",
                difficulty_level="easy",
                points=2,
                question_type="choice",
                question_text=f"What is '{word}'?",
                correct_answer=word,
                options=f'["{word}", "wrong1", "wrong2", "wrong3"]',
                explanation=f"{word} means {word}",
                created_by=admin_id,
            )
            questions.append(q)

        session.add_all(questions)
        await session.flush()
        print(f"   ✅ 创建了 {len(questions)} 道题目")

        # 7. 创建知识点
        print("💡 创建知识点...")
        knowledge_points = []

        kp_sets = [
            (math_qb.id, ["数的认识", "加法", "减法"], "math"),
            (math_qb.id, ["乘法口诀", "除法基础"], "math"),
            (chinese_qb.id, ["拼音", "汉字笔画"], "chinese"),
            (chinese_qb.id, ["古诗", "造句"], "chinese"),
            (english_qb.id, ["字母", "单词", "语法"], "english"),
        ]

        for qb_id, kps, subject in kp_sets:
            for kp_name in kps:
                kp = KnowledgePoint(
                    question_bank_id=qb_id,
                    name=kp_name,
                    subject=subject,
                    description=f"{kp_name}知识点详解",
                    parent_id=None,
                )
                knowledge_points.append(kp)

        session.add_all(knowledge_points)
        await session.flush()
        print(f"   ✅ 创建了 {len(knowledge_points)} 个知识点")

        # 8. 创建学习进度（模拟学生已完成）
        print("📊 创建学习进度...")
        progress_records = []

        for idx, lesson in enumerate(lessons[:10]):  # 为前10个课时创建进度
            progress = ContentProgress(
                user_id=admin_id,
                content_id=lesson.id,
                content_type="lesson",
                progress_percent=100 if idx < 5 else 0,  # 前5个已完成
                completed=idx < 5,
                last_accessed=datetime.datetime.now() - datetime.timedelta(days=idx),
            )
            progress_records.append(progress)

        session.add_all(progress_records)
        await session.flush()
        print(f"   ✅ 创建了 {len(progress_records)} 条学习进度记录")

        # 提交所有更改
        await session.commit()

        print("\n✨ 种子数据创建完成！")
        print(f"📊 统计：")
        print(f"   - 课程: {len(courses)} 门")
        print(f"   - 课时: {len(lessons)} 个")
        print(f"   - 题库: {len(question_banks)} 个")
        print(f"   - 题目: {len(questions)} 道")
        print(f"   - 知识点: {len(knowledge_points)} 个")
        print(f"   - 学习记录: {len(progress_records)} 条")


def get_subject_name(subject: str) -> str:
    """获取科目中文名"""
    names = {
        "math": "数学",
        "chinese": "语文",
        "english": "英语",
        "science": "科学",
    }
    return names.get(subject, subject)


def get_grade_name(grade: str) -> str:
    """获取年级中文名"""
    names = {
        "k1": "幼儿园小班",
        "k2": "幼儿园中班",
        "k3": "幼儿园大班",
        "g1": "一年级",
        "g2": "二年级",
        "g3": "三年级",
        "g4": "四年级",
        "g5": "五年级",
        "g6": "六年级",
    }
    return names.get(grade, grade)


def get_lesson_title(subject: str, lesson_num: int) -> str:
    """获取课时标题"""
    titles = {
        "math": [
            "认识数字1-10", "20以内加法", "认识图形", "比较大小",
            "10以内减法", "认识钟表", "分类与整理", "认识方位",
        ],
        "chinese": [
            "认识拼音", "单韵母", "声母", "复韵母", "整体认读",
            "基本笔画", "偏旁部首", "汉字结构", "看图说话",
        ],
        "english": [
            "Hello", "Good Morning", "Colors", "Numbers 1-10",
            "Family", "Animals", "Food", "School",
        ],
        "science": [
            "认识植物", "动物世界", "水的三态", "天气变化",
            "认识四季", "磁铁实验", "声音的传播",
        ],
    }
    subject_titles = titles.get(subject, ["学习内容"])
    return subject_titles[(lesson_num - 1) % len(subject_titles)]


if __name__ == "__main__":
    asyncio.run(seed_sample_content())
