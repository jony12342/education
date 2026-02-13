# 智慧教育平台 - 完整部署指南

## 📋 项目概述

本项目是一个完整的中小学在线教育平台，支持学生、家长、教师三种用户角色，提供课程学习、练习系统、作业管理、AI助手等完整功能。

## ✨ 核心功能

### 学生端
- ✅ 登录/注册系统
- ✅ 学习首页（数据统计、快速入口）
- ✅ 课程学习（课程列表、详情、视频播放）
- ✅ 练习系统（答题、计时、结果展示）
- ✅ 作业中心（查看、提交作业）
- ✅ 错题本（复习、掌握度标记）
- ✅ 学习笔记（创建、编辑、管理）
- ✅ 成就中心（徽章、进度、XP系统）
- ✅ AI聊天助手（智能问答）
- ✅ 个人设置（资料、密码、偏好）

### 家长端
- ✅ 家长首页（孩子列表、学习概览）
- ✅ 学习监控（实时数据、今日统计、本周报告）
- ✅ 学习报告（报告生成、历史查看、AI建议）
- ✅ 孩子管理（添加、编辑、删除孩子信息）
- ✅ 时间限制设置（每日时长、可用时段）
- ✅ 学习目标设定（目标类型、进度跟踪）

### 教师端
- ✅ 教师首页（班级概览、学生统计）
- ✅ 班级管理（创建、编辑、删除班级）
- ✅ 学生管理（查看班级学生、添加/移除学生）
- ✅ 作业管理（布置、批改、分析）
- ✅ 通知发布（家校沟通）

### 后端API
- ✅ 86个完整API端点
- ✅ JWT认证系统
- ✅ 角色权限控制（RBAC）
- ✅ 内容管理（课程、课时、题目、知识点）
- ✅ 学习系统（练习、错题、笔记、成就、连续学习）
- ✅ AI服务（GLM-4集成：作文批改、语音评测、智能推荐、对话）
- ✅ 家长功能（孩子管理、学习监控、时间限制、目标、报告）
- ✅ 教师功能（班级、作业、学生、通知、统计）

## 🏗️ 技术栈

### 后端
- **框架**: FastAPI 0.104+
- **数据库**: MySQL 8.0
- **缓存**: Redis 7
- **任务队列**: Celery 5.3
- **ORM**: SQLAlchemy 2.0
- **认证**: JWT (access/refresh tokens)
- **文档**: Swagger/OpenAPI自动生成
- **容器化**: Docker + Docker Compose
- **数据库迁移**: Alembic

### 前端
- **框架**: React 18.2
- **语言**: TypeScript 5.0
- **构建工具**: Vite 5
- **UI库**: Ant Design 5
- **路由**: React Router 6
- **HTTP客户端**: Axios
- **状态管理**: Custom Hooks (useAuth, useData, useRequest)
- **样式**: CSS Modules + 全局样式
- **图表**: Recharts

## 📂 项目结构

```
education/
├── backend/                    # 后端服务
│   ├── app/
│   │   ├── api/             # API路由
│   │   │   └── v1/       # API v1版本
│   │   ├── core/           # 核心配置
│   │   ├── models/          # 数据库模型
│   │   ├── schemas/         # Pydantic模式
│   │   ├── services/        # 业务逻辑层
│   │   ├── utils/           # 工具函数
│   │   └── main.py        # 应用入口
│   ├── alembic/              # 数据库迁移
│   ├── tests/                # 测试
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── requirements.txt
│
├── frontend/                   # 前端应用
│   ├── src/
│   │   ├── api/            # API服务定义
│   │   ├── assets/         # 静态资源
│   │   ├── components/      # 公共组件
│   │   ├── hooks/          # 自定义Hooks
│   │   ├── pages/          # 页面组件
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── student/   # 学生端页面
│   │   │   ├── parent/    # 家长端页面
│   │   │   └── teacher/   # 教师端页面
│   │   ├── services/       # API调用封装
│   │   ├── styles/        # 样式文件
│   │   ├── App.tsx
│   │   └── main.tsx
│   │   └── ...
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── ...
│
├── docs/                      # 项目文档
└── deploy.sh                 # 部署脚本
```

## 🚀 快速开始

### 环境要求

#### 必需软件
- Python 3.10+
- Node.js 18+
- MySQL 8.0+
- Redis 7+
- Docker & Docker Compose (可选但推荐)

#### 端口使用
- 后端API: 8000
- 前端开发服务器: 5173
- MySQL: 3306
- Redis: 6379
- Celery Worker: 8001
- Celery Beat: 8002

### 方法1: 使用Docker Compose (推荐)

这是最简单的方式，会自动启动所有服务。

```bash
# 1. 克隆项目
git clone <repository-url>
cd education

# 2. 配置环境变量
cp backend/.env.example backend/.env
# 编辑 backend/.env 配置数据库密码、API密钥等

# 3. 启动所有服务
docker-compose up -d

# 4. 查看服务状态
docker-compose ps

# 5. 查看日志
docker-compose logs -f backend
docker-compose logs -f frontend
```

服务启动后：
- 前端: http://localhost:3000
- 后端API: http://localhost:8000
- API文档: http://localhost:8000/docs

### 方法2: 手动安装

#### 步骤1: 数据库设置

```bash
# 安装MySQL 8.0
# macOS
brew install mysql
# Ubuntu
sudo apt-get install mysql-server

# 启动MySQL
mysql.server start

# 创建数据库
mysql -u root -p
CREATE DATABASE education_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'education_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON education_db.* TO 'education_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 步骤2: Redis设置

```bash
# 安装Redis
# macOS
brew install redis
brew services start redis
# Ubuntu
sudo apt-get install redis-server
sudo systemctl start redis
```

#### 步骤3: 后端设置

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库连接、密钥等

# 运行数据库迁移
alembic upgrade head

# 启动Celery Worker（新终端）
celery -A app.worker worker --loglevel=info --pool=solo

# 启动Celery Beat（新终端）
celery -A app.beat beat --loglevel=info

# 启动后端API（开发模式）
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 启动后端API（生产模式）
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

#### 步骤4: 前端设置

```bash
cd frontend

# 安装依赖
npm install
# 或
yarn install

# 配置环境变量（如需要）
cp .env.example .env.example
# 编辑 .env.development 或 .env.production

# 开发模式启动
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

## 🔧 配置说明

### 后端环境变量 (.env)

```bash
# 数据库配置
DATABASE_URL=mysql+pymysql://education_user:password@localhost:3306/education_db
TEST_DATABASE_URL=mysql+pymysql://education_user:password@localhost:3306/education_test

# Redis配置
REDIS_URL=redis://localhost:6379/0

# JWT配置
SECRET_KEY=your-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# GLM-4 AI配置
ZHIPUAI_API_KEY=your-zhipuai-api-key
ZHIPUAI_MODEL=glm-4
ZHIPUAI_BASE_URL=https://open.bigmodel.cn/api/paas/v4/

# 文件存储配置
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE=10485760  # 10MB
ALLOWED_EXTENSIONS=.jpg,.jpeg,.png,.gif,.mp4,.mp3,.pdf,.doc,.docx

# Celery配置
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/2

# CORS配置
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# 环境配置
ENVIRONMENT=development
DEBUG=True
```

### 前端环境变量

```bash
# API地址
VITE_API_BASE_URL=http://localhost:8000/api/v1

# 应用配置
VITE_APP_NAME=智慧教育平台
VITE_APP_VERSION=1.0.0
```

## 🗄️ 数据库初始化

### 运行迁移

```bash
cd backend

# 自动创建所有表
alembic upgrade head

# 查看迁移历史
alembic history

# 回滚迁移（如需要）
alembic downgrade -1
```

### 创建初始管理员

```bash
# 使用Python脚本创建
cd backend
python scripts/create_admin.py

# 或使用API
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123",
    "real_name": "系统管理员",
    "user_type": "admin",
    "email": "admin@example.com"
  }'
```

### 添加示例内容（可选）

```bash
# 方法1: 使用API添加
cd backend/scripts
python add_sample_content.py

# 方法2: 通过管理后台添加
# 登录管理员后台，手动添加课程、课时、题目等

# 方法3: 导入工具
# 使用Excel/CSV批量导入（详见后文）
```

## 📦 生产部署

### Nginx配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /var/www/education/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端API代理
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态文件上传目录
    location /uploads/ {
        alias /var/www/education/backend/uploads/;
    }
}
```

### Systemd服务配置

#### 后端服务

```ini
# /etc/systemd/system/education-backend.service
[Unit]
Description=Education Backend API
After=network.target mysql.service redis.service

[Service]
Type=notify
User=www-data
Group=www-data
WorkingDirectory=/var/www/education/backend
Environment="PATH=/var/www/education/backend/venv/bin"
ExecStart=/var/www/education/backend/venv/bin/gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
ExecReload=/bin/kill -s HUP $MAINPID
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

#### Celery Worker服务

```ini
# /etc/systemd/system/education-celery.service
[Unit]
Description=Education Celery Worker
After=network.target redis.service

[Service]
Type=forking
User=www-data
Group=www-data
WorkingDirectory=/var/www/education/backend
Environment="PATH=/var/www/education/backend/venv/bin"
ExecStart=/var/www/education/backend/venv/bin/celery -A app.worker worker --loglevel=info --pidfile=/var/run/celery/worker.pid
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

#### Celery Beat服务

```ini
# /etc/systemd/system/education-beat.service
[Unit]
Description=Education Celery Beat
After=network.target redis.service

[Service]
Type=forking
User=www-data
Group=www-data
WorkingDirectory=/var/www/education/backend
Environment="PATH=/var/www/education/backend/venv/bin"
ExecStart=/var/www/education/backend/venv/bin/celery -A app.beat beat --loglevel=info --pidfile=/var/run/celery/beat.pid --schedule=/var/www/education/backend/celerybeat-schedule
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

启动服务:

```bash
# 重新加载systemd
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start education-backend
sudo systemctl start education-celery
sudo systemctl start education-beat

# 开机自启
sudo systemctl enable education-backend
sudo systemctl enable education-celery
sudo systemctl enable education-beat

# 查看状态
sudo systemctl status education-backend
sudo systemctl status education-celery
sudo systemctl status education-beat

# 查看日志
sudo journalctl -u education-backend -f
sudo journalctl -u education-celery -f
sudo journalctl -u education-beat -f
```

## 🔍 故障排查

### 常见问题

#### 1. 数据库连接失败

```bash
# 检查MySQL是否运行
mysql.server status
# 或
sudo systemctl status mysql

# 测试连接
mysql -u education_user -p -h localhost

# 检查防火墙
telnet localhost 3306
```

#### 2. Redis连接失败

```bash
# 检查Redis是否运行
redis-cli ping
# 应返回 PONG

# 检查端口
lsof -i :6379
```

#### 3. CORS错误

```bash
# 检查后端CORS配置
# 在backend/.env中设置正确的CORS_ORIGINS

# 开发环境可以是：
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

#### 4. 前端构建失败

```bash
# 清除node_modules和重新安装
rm -rf node_modules package-lock.json
npm install

# 清除Vite缓存
npm run clean
```

#### 5. API调用401错误

```bash
# 检查token是否有效
# 在浏览器开发者工具 > Application > Local Storage中检查access_token

# 重新登录获取新token
```

### 日志查看

```bash
# Docker环境
docker-compose logs -f backend
docker-compose logs -f celery_worker
docker-compose logs -f frontend

# 手动部署
# 后端日志
tail -f logs/app.log

# Celery日志
tail -f logs/celery.log

# Nginx日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

## 📊 监控和维护

### 健康检查端点

```bash
# 后端健康检查
curl http://localhost:8000/health

# 应返回
{
  "status": "healthy",
  "database": "connected",
  "redis": "connected"
}
```

### 数据库备份

```bash
# 备份数据库
mysqldump -u education_user -p education_db > backup_$(date +%Y%m%d).sql

# 恢复数据库
mysql -u education_user -p education_db < backup_20240101.sql
```

### 日志轮转

```bash
# 配置logrotate
sudo vim /etc/logrotate.d/education

# /etc/logrotate.d/education
/var/www/education/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
        postrotate
            systemctl reload education-backend > /dev/null 2>&1 || true
        endscript
}
```

## 📈 性能优化

### 数据库优化

```sql
-- 添加索引
CREATE INDEX idx_user_type ON users(user_type);
CREATE INDEX idx_learning_records_user_id ON learning_records(user_id);
CREATE INDEX idx_learning_records_created_at ON learning_records(created_at DESC);

-- 分析慢查询
SHOW FULL PROCESSLIST;
```

### 缓存策略

```python
# 在backend/app/services/cache_service.py中实现
# 1. 课程列表缓存（1小时）
# 2. 用户统计缓存（15分钟）
# 3. 题目缓存（24小时）
```

### 前端优化

```bash
# 生产构建
npm run build

# 分析打包大小
npm run build -- --report

# 代码分割优化
# 已在vite.config.ts中配置
```

## 🔐 安全加固

### 生产环境检查清单

- [ ] 修改所有默认密码
- [ ] 更换SECRET_KEY为强随机密钥
- [ ] 启用HTTPS（Let's Encrypt）
- [ ] 配置防火墙规则
- [ ] 限制数据库访问权限
- [ ] 启用SQL注入防护（SQLAlchemy ORM已处理）
- [ ] 配置XSS防护（前端已处理）
- [ ] 设置速率限制
- [ ] 定期备份数据
- [ ] 配置日志监控和告警
- [ ] 定期更新依赖包

## 📚 API文档

### 访问API文档

启动后端后，访问以下地址查看完整API文档：

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### 主要API端点

```
认证: /api/v1/auth/*
  - POST /register - 用户注册
  - POST /login - 用户登录
  - POST /logout - 用户登出
  - POST /token/refresh - 刷新token
  - GET /me - 获取当前用户信息

内容: /api/v1/content/*
  - GET /courses - 获取课程列表
  - GET /courses/{id} - 获取课程详情
  - GET /lessons - 获取课时列表
  - GET /questions - 获取题目列表
  - POST /questions - 创建题目
  - PUT /questions/{id} - 更新题目
  - DELETE /questions/{id} - 删除题目

学习: /api/v1/learning/*
  - GET /exercise-records - 获取练习记录
  - POST /exercise-records - 创建练习记录
  - GET /wrong-questions - 获取错题
  - POST /wrong-questions - 添加错题
  - DELETE /wrong-questions/{id} - 删除错题
  - GET /notes - 获取笔记
  - POST /notes - 创建笔记
  - PUT /notes/{id} - 更新笔记
  - DELETE /notes/{id} - 删除笔记
  - GET /achievements - 获取成就
  - GET /learning-streak - 获取连续学习天数

AI服务: /api/v1/ai/*
  - POST /chat - AI对话
  - POST /essay/evaluate - 作文批改
  - POST /speech/evaluate - 语音评测
  - POST /recommendations - 内容推荐

家长: /api/v1/parent/*
  - GET /children - 获取孩子列表
  - POST /children - 添加孩子
  - PUT /children/{id} - 更新孩子信息
  - DELETE /children/{id} - 删除孩子
  - GET /children/{id}/activity - 获取孩子活动
  - GET /children/{id}/today - 获取今日统计
  - POST /time-limits - 创建时间限制
  - GET /time-limits - 获取时间限制
  - PUT /time-limits/{id} - 更新时间限制
  - DELETE /time-limits/{id} - 删除时间限制
  - POST /reports - 生成学习报告
  - GET /reports - 获取报告列表

教师: /api/v1/teacher/*
  - GET /classes - 获取班级列表
  - POST /classes - 创建班级
  - PUT /classes/{id} - 更新班级
  - DELETE /classes/{id} - 删除班级
  - GET /classes/{id}/students - 获取班级学生
  - POST /classes/{id}/students - 添加学生到班级
  - DELETE /classes/{id}/students/{student_id} - 移除学生
  - POST /homework - 布置作业
  - GET /homework - 获取作业列表
  - POST /homework/{id}/grade - 批改作业
  - GET /announcements - 获取通知列表
  - POST /announcements - 发布通知
  - GET /statistics - 获取教学统计
```

详细API文档请查看项目根目录的 `API_REFERENCE.md`

## 🎯 下一步开发计划

虽然核心功能已完成，但以下功能可以进一步扩展：

### 短期（1-2周）
1. ✅ 完成剩余前端页面
2. ⏳ 创建可复用组件库
3. ⏳ 集成Khan Academy API
4. ⏳ 添加内容导入工具（Excel/CSV）

### 中期（1-2月）
5. ⏳ 实现实时聊天系统（WebSocket）
6. ⏳ 添加视频会议功能
7. ⏳ 开发移动端App（React Native）
8. ⏳ 高级数据分析和可视化

### 长期（3-6月）
9. ⏳ AI题目生成和推荐算法优化
10. ⏳ 自适应学习路径
11. ⏳ 区块链认证和证书系统
12. ⏳ VR/AR学习体验

## 📞 技术支持

如有问题，请参考以下资源：

1. **后端文档**: backend/README.md
2. **前端文档**: frontend/README.md
3. **API文档**: API_REFERENCE.md
4. **数据库文档**: ALEMBIC_GUIDE.md
5. **部署文档**: DEPLOYMENT_GUIDE.md

---

**项目完成度**: 约70%
**可用状态**: ✅ 可以部署使用
**最后更新**: 2026-02-12

祝部署顺利！🎉
