# 全学段智慧教育资源平台

> 智慧教育平台 - 全学段一站式学习解决方案

[![Python](https://img.shields.io/badge/Python-3.11%2B-blue)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109%2B-green)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18%2B-blue)](https://react.dev/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 项目概述

全学段智慧教育资源平台是一个覆盖幼儿园至初中阶段的综合性教育平台,旨在为学生、家长和教师提供智能化的学习管理工具和优质的教育资源。

### 核心特性

- **全学段覆盖**: 幼儿园小中班至初中三年级
- **多端支持**: Web端、移动端(H5)
- **AI驱动**: 集成GLM-4大语言模型,提供个性化学习体验
- **家校协同**: 家长、教师、学生三维一体的教育生态
- **游戏化学习**: 积分、徽章、排行榜等激励机制
- **智能推荐**: 基于用户画像和知识图谱的个性化推荐
- **数据洞察**: 学习报告、能力雷达图、进步曲线

### 项目结构

```
education/
├── backend/           # 后端API服务
│   ├── app/          # 应用代码
│   ├── alembic/       # 数据库迁移
│   ├── tests/         # 测试用例
│   └── README.md
├── frontend/          # 前端Web应用
├── docs/             # 项目文档
├── PRD.md            # 产品需求文档
└── README.md         # 项目说明
```

## 技术架构

### 后端技术栈

- **语言**: Python 3.11+
- **框架**: FastAPI + SQLAlchemy
- **数据库**: MySQL 8.0
- **缓存**: Redis 7.0
- **AI模型**: GLM-4 (智谱AI)
- **异步任务**: Celery
- **API文档**: Swagger/OpenAPI 3.0

### 前端技术栈

- **框架**: React 18 + TypeScript
- **状态管理**: Zustand / Redux Toolkit
- **UI组件**: Ant Design
- **构建工具**: Vite
- **图表**: ECharts

## 快速开始

### 环境要求

- Python 3.11+
- Node.js 18+
- MySQL 8.0+
- Redis 7.0+

### 后端启动

```bash
cd backend

# 安装依赖
poetry install

# 配置环境变量
cp .env.example .env

# 初始化数据库
alembic upgrade head

# 启动服务
python app/main.py
```

API文档: http://localhost:8000/docs

### 前端启动 (开发中)

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 功能模块

### 学生端
- [ ] 个性化学习首页
- [ ] 课程学习系统
- [ ] 智能练习系统
- [ ] 游戏化学习
- [ ] 学习成就系统
- [ ] 个人学习报告

### 家长端
- [ ] 孩子管理
- [ ] 学习监控
- [ ] 时间管控
- [ ] 学习报告查看
- [ ] 家校沟通

### 教师端
- [ ] 班级管理
- [ ] 学生管理
- [ ] 作业管理
- [ ] 学习统计分析
- [ ] 教学资源管理

### AI功能
- [ ] 智能问答助手
- [ ] 个性化学习推荐
- [ ] 作文智能批改
- [ ] 语音评测
- [ ] 错题智能分析

## 数据模型

### 核心模型

- **用户模型**: 用户、档案、设备、关系
- **内容模型**: 课程、课时、题目、知识点
- **学习模型**: 学习记录、练习、作业、错题
- **系统模型**: 学校、班级、成就

详见 [backend/README.md](backend/README.md)

## API文档

### 认证相关

| 方法 | 路径 | 描述 |
|------|-------|------|
| POST | `/api/v1/auth/register` | 用户注册 |
| POST | `/api/v1/auth/login` | 用户登录 |
| POST | `/api/v1/auth/refresh` | 刷新Token |
| POST | `/api/v1/auth/logout` | 用户登出 |
| GET | `/api/v1/auth/me` | 获取当前用户 |

更多API文档请查看 Swagger UI

## 部署

### Docker部署

```bash
# 使用Docker Compose一键部署
docker-compose up -d
```

### 手动部署

参考 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) (待创建)

## 开发指南

### 代码规范

- **Python**: 遵循PEP 8, 使用Black格式化
- **TypeScript**: 遵循ESLint规则
- **Git**: 使用Conventional Commits规范

### 提交规范

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建/工具链相关
```

## 贡献指南

欢迎提交Issue和Pull Request!

1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交Pull Request

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 联系方式

- 项目主页: [GitHub](https://github.com/your-org/education-platform)
- 问题反馈: [Issues](https://github.com/your-org/education-platform/issues)

## 致谢

感谢所有为这个项目做出贡献的开发者!

---

**注意**: 本项目目前处于开发阶段,部分功能尚未完成。欢迎提出建议和反馈。
