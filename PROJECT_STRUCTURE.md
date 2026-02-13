# 项目文件结构

## 目录树

```
education/
├── README.md                      # 项目总览
├── PRD.md                         # 产品需求文档
├── IMPLEMENTATION.md                # 实现总结
├── PROJECT_STRUCTURE.md             # 本文件 - 项目结构说明
├── .gitignore                     # Git忽略规则
│
├── backend/                       # 后端服务
│   ├── README.md                   # 后端文档
│   ├── pyproject.toml             # Python项目配置
│   ├── .env.example              # 环境变量模板
│   │
│   ├── app/                      # 应用代码
│   │   ├── __init__.py
│   │   ├── main.py               # 应用入口
│   │   │
│   │   ├── api/                  # API路由
│   │   │   ├── v1/             # API v1版本
│   │   │   │   ├── __init__.py
│   │   │   │   ├── auth.py     # 认证端点
│   │   │   │   ├── users.py    # 用户端点(待实现)
│   │   │   │   ├── content.py  # 内容端点(待实现)
│   │   │   │   └── learning.py # 学习端点(待实现)
│   │   │   └── endpoints/     # 其他端点(预留)
│   │   │
│   │   ├── core/                # 核心配置
│   │   │   ├── __init__.py
│   │   │   ├── config.py       # 配置管理
│   │   │   ├── database.py     # 数据库连接
│   │   │   ├── security.py     # 认证授权
│   │   │   └── redis.py       # Redis客户端
│   │   │
│   │   ├── models/              # 数据模型
│   │   │   ├── __init__.py
│   │   │   ├── user.py        # 用户模型
│   │   │   ├── content.py     # 内容模型
│   │   │   └── learning.py    # 学习记录模型
│   │   │
│   │   ├── schemas/             # Pydantic schemas
│   │   │   ├── __init__.py
│   │   │   ├── user.py        # 用户schemas
│   │   │   ├── content.py     # 内容schemas(待实现)
│   │   │   └── learning.py    # 学习schemas(待实现)
│   │   │
│   │   ├── services/            # 业务逻辑层
│   │   │   ├── __init__.py
│   │   │   ├── user_service.py # 用户服务
│   │   │   ├── content_service.py # 内容服务(待实现)
│   │   │   └── learning_service.py # 学习服务(待实现)
│   │   │
│   │   └── utils/              # 工具函数
│   │       ├── deps.py         # FastAPI依赖项
│   │       ├── helpers.py      # 辅助函数(待实现)
│   │       └── validators.py   # 验证器(待实现)
│   │
│   ├── alembic/               # 数据库迁移
│   │   └── versions/          # 迁移版本文件
│   │
│   └── tests/                 # 测试用例
│       ├── __init__.py
│       ├── conftest.py         # pytest配置
│       ├── test_auth.py        # 认证测试
│       ├── test_users.py       # 用户测试
│       └── test_api.py         # API测试
│
├── frontend/                    # 前端应用(待创建)
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   │
│   ├── public/                 # 静态资源
│   │   ├── favicon.ico
│   │   └── assets/
│   │
│   └── src/                    # 源代码
│       ├── main.tsx             # 入口文件
│       ├── App.tsx              # 根组件
│       │
│       ├── pages/               # 页面组件
│       │   ├── student/        # 学生端页面
│       │   ├── parent/         # 家长端页面
│       │   ├── teacher/        # 教师端页面
│       │   └── auth/           # 认证页面
│       │
│       ├── components/          # 通用组件
│       │   ├── common/         # 通用组件
│       │   ├── student/        # 学生端组件
│       │   ├── parent/         # 家长端组件
│       │   └── teacher/        # 教师端组件
│       │
│       ├── services/            # API服务
│       │   ├── api.ts          # API客户端
│       │   ├── auth.ts         # 认证服务
│       │   ├── user.ts         # 用户服务
│       │   ├── content.ts      # 内容服务
│       │   └── learning.ts     # 学习服务
│       │
│       ├── store/              # 状态管理
│       │   ├── index.ts        # Store配置
│       │   ├── authSlice.ts    # 认证状态
│       │   ├── userSlice.ts    # 用户状态
│       │   └── contentSlice.ts # 内容状态
│       │
│       ├── hooks/              # 自定义Hooks
│       ├── utils/              # 工具函数
│       ├── types/              # TypeScript类型定义
│       └── styles/             # 样式文件
│
└── docs/                       # 项目文档
    ├── API.md                   # API文档
    ├── DATABASE.md              # 数据库设计文档
    ├── DEPLOYMENT.md            # 部署文档
    └── DEVELOPMENT.md           # 开发指南
```

## 核心模块说明

### 后端核心模块

#### 1. app/core - 核心配置层
- **config.py**: 应用配置管理,使用Pydantic Settings管理所有环境变量
- **database.py**: SQLAlchemy数据库引擎和会话管理
- **security.py**: JWT token生成和验证,密码加密
- **redis.py**: Redis客户端封装,支持同步和异步操作

#### 2. app/models - 数据模型层
- **user.py**: 用户、档案、设备、学校、班级等模型
- **content.py**: 内容、课程、课时、题目、知识点等模型
- **learning.py**: 学习记录、练习、作业、成就等模型

#### 3. app/schemas - 数据验证层
- 定义所有API请求和响应的Pydantic模型
- 提供数据验证和序列化
- 自动生成API文档

#### 4. app/services - 业务逻辑层
- 封装核心业务逻辑
- 数据库CRUD操作
- 跨模型的数据处理
- 可复用的业务规则

#### 5. app/api - API路由层
- **v1/auth.py**: 认证相关API(注册、登录、Token刷新)
- 其他API端点按功能模块划分

#### 6. app/utils - 工具函数层
- **deps.py**: FastAPI依赖项(用户认证、权限检查)
- 其他辅助工具函数

### 前端核心模块(待实现)

#### 1. src/pages - 页面组件
- **student/**: 学生端相关页面
- **parent/**: 家长端相关页面
- **teacher/**: 教师端相关页面
- **auth/**: 登录注册页面

#### 2. src/components - 可复用组件
- 按用户角色分类的组件
- 通用UI组件

#### 3. src/services - API服务层
- 封装后端API调用
- 统一的HTTP请求处理
- 错误处理

#### 4. src/store - 状态管理
- 全局状态管理
- 按功能模块划分

## 数据流

### 请求流程
```
Client Request
    ↓
FastAPI Route (app/api/v1/*.py)
    ↓
Dependency Injection (app/utils/deps.py)
    ↓
Service Layer (app/services/*.py)
    ↓
Database Model (app/models/*.py)
    ↓
Database (MySQL/Redis)
    ↓
Response
```

### 认证流程
```
Login Request
    ↓
UserService.authenticate_user()
    ↓
Verify Password
    ↓
Generate JWT Tokens
    ↓
Save Refresh Token to Database
    ↓
Return Tokens to Client
```

## 扩展指南

### 添加新的API端点

1. 在 `app/models/` 中定义数据模型
2. 在 `app/schemas/` 中定义Pydantic schemas
3. 在 `app/services/` 中实现业务逻辑
4. 在 `app/api/v1/` 中创建路由
5. 在 `app/api/v1/__init__.py` 中注册路由

### 添加新的前端页面

1. 在 `src/pages/` 中创建页面组件
2. 在路由配置中添加路由
3. 创建对应的services和hooks
4. 添加必要的types定义
