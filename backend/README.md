# 智慧教育平台 - 后端 API

全学段智慧教育资源平台后端服务

## 技术栈

- **Python**: 3.11+
- **Web框架**: FastAPI
- **数据库**: MySQL 8.0
- **缓存**: Redis 7.0
- **ORM**: SQLAlchemy
- **AI模型**: GLM-4 (智谱AI)
- **异步任务**: Celery + RabbitMQ/Redis

## 项目结构

```
backend/
├── app/
│   ├── api/              # API路由
│   │   └── v1/         # API v1版本
│   ├── core/             # 核心配置
│   │   ├── config.py      # 配置管理
│   │   ├── database.py    # 数据库连接
│   │   ├── security.py    # 认证授权
│   │   └── redis.py      # Redis客户端
│   ├── models/           # 数据库模型
│   │   ├── user.py       # 用户模型
│   │   ├── content.py    # 内容模型
│   │   └── learning.py   # 学习记录模型
│   ├── schemas/          # Pydantic schemas
│   ├── services/         # 业务逻辑层
│   ├── utils/           # 工具函数
│   └── main.py         # 应用入口
├── alembic/            # 数据库迁移
├── tests/               # 测试用例
├── pyproject.toml       # 项目依赖
└── .env.example         # 环境变量模板
```

## 快速开始

### 1. 安装依赖

使用Poetry安装依赖:

```bash
poetry install
```

或使用pip:

```bash
pip install -r requirements.txt
```

### 2. 配置环境变量

复制环境变量模板并修改:

```bash
cp .env.example .env
```

编辑 `.env` 文件,配置数据库、Redis等连接信息。

### 3. 初始化数据库

```bash
# 创建数据库
mysql -u root -p -e "CREATE DATABASE education_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 运行数据库迁移
alembic upgrade head

# 或者初始化所有表
python -c "from app.core.database import init_db; init_db()"
```

### 4. 启动服务

开发模式:

```bash
python app/main.py
```

生产模式:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### 5. 访问API文档

启动后访问以下地址:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Health check: http://localhost:8000/health

## API 端点

### 认证相关 `/api/v1/auth`

- `POST /register` - 用户注册
- `POST /login` - 用户登录
- `POST /refresh` - 刷新Token
- `POST /logout` - 用户登出
- `GET /me` - 获取当前用户信息
- `GET /me/profile` - 获取当前用户档案

## 数据库模型

### 用户模型
- `User` - 用户基础信息
- `UserProfile` - 用户详细档案
- `Device` - 设备信息
- `AuthToken` - 认证令牌
- `UserRelation` - 用户关系
- `School` - 学校信息
- `Class` - 班级信息

### 内容模型
- `Content` - 内容基础表
- `Course` - 课程
- `Lesson` - 课时
- `Question` - 题目
- `QuestionBank` - 题库
- `KnowledgePoint` - 知识点
- `ContentProgress` - 内容进度
- `UserFavorite` - 用户收藏

### 学习模型
- `LearningRecord` - 学习记录
- `ExerciseRecord` - 练习记录
- `WrongQuestion` - 错题本
- `StudyPlan` - 学习计划
- `Homework` - 作业
- `HomeworkSubmission` - 作业提交
- `Note` - 笔记
- `Achievement` - 成就
- `LearningStreak` - 学习连续天数

## 开发指南

### 代码规范

使用Black进行代码格式化:

```bash
black app/
```

使用isort排序imports:

```bash
isort app/
```

### 运行测试

```bash
pytest app/tests/
```

### 类型检查

```bash
mypy app/
```

## 部署

### Docker部署

```bash
# 构建镜像
docker build -t education-platform-backend .

# 运行容器
docker run -p 8000:8000 --env-file .env education-platform-backend
```

### Docker Compose

```bash
docker-compose up -d
```

## 环境变量说明

主要环境变量:

- `DB_HOST` - 数据库主机
- `DB_NAME` - 数据库名称
- `DB_USER` - 数据库用户
- `DB_PASSWORD` - 数据库密码
- `REDIS_HOST` - Redis主机
- `REDIS_PORT` - Redis端口
- `JWT_SECRET_KEY` - JWT密钥
- `ZHIPUAI_API_KEY` - 智谱AI API密钥

详细配置见 `.env.example` 文件。

## 许可证

[MIT License](LICENSE)
