# 本地开发环境 - 一键启动/关闭脚本使用指南

## 📚 脚本说明

### 1. start-backend.sh - 后端一键启动

**功能**：
- ✅ 检查Python环境
- ✅ 检查并创建虚拟环境（venv）
- ✅ 升级pip
- ✅ 检测requirements.txt变化并自动安装依赖
- ✅ 检查并创建.env配置文件
- ✅ 检查MySQL服务状态
- ✅ 自动启动MySQL（如需要）
- ✅ 检查数据库是否存在
- ✅ 初始化Alembic数据库表
- ✅ 检查端口占用（8000）
- ✅ 创建必要目录（logs、uploads、temp）
- ✅ 启动uvicorn服务器（支持热重载）

**使用方法**：
```bash
./start-backend.sh
```

**脚本输出示例**：
```
========================================
教育平台 - 后端服务一键启动
========================================

[1/6] 检查Python环境...
✓ Python版本: 3.11.0

[2/6] 检查后端目录...
✓ 当前目录: /path/to/education/backend

[3/6] 检查虚拟环境...
✓ 虚拟环境已激活

[4/6] 检查依赖...
✓ 依赖已是最新，跳过安装

[5/6] 检查环境配置...
✓ 环境变量文件存在

[6/6] 检查数据库...
✓ MySQL服务运行中
✓ 数据库已存在: education_db

========================================
启动后端服务
========================================

启动Uvicorn...
服务地址: http://localhost:8000
API文档: http://localhost:8000/docs

按 Ctrl+C 停止服务
```

**首次运行需要**：
1. 配置.env文件中的数据库连接
2. 设置JWT_SECRET_KEY（生产环境必须修改）
3. （可选）配置智谱AI API密钥

---

### 2. start-frontend.sh - 前端一键启动

**功能**：
- ✅ 检查Node.js环境
- ✅ 检查package.json是否存在
- ✅ 检查node_modules是否存在
- ✅ 检测包管理器（pnpm/yarn/npm）
- ✅ 自动安装依赖（如node_modules不存在）
- ✅ 检查端口占用（默认3000）
- ✅ 检查环境变量文件
- ✅ 启动Vite开发服务器
- ✅ 支持热重载（HMR）

**使用方法**：
```bash
./start-frontend.sh
```

**脚本输出示例**：
```
========================================
教育平台 - 前端服务一键启动
========================================

[1/7] 检查Node.js环境...
✓ Node.js版本: v20.10.0

[2/7] 检查前端目录...
✓ 当前目录: /path/to/education/frontend

[3/7] 检查package.json...
✓ package.json存在

[4/7] 检查依赖...
✓ 依赖已安装，跳过安装步骤

[5/7] 检查端口占用...
✓ 端口 3000 可用

[6/7] 检查环境配置...
✓ 环境变量文件存在

========================================
启动前端开发服务器
========================================

开发服务器地址: http://localhost:3000
按 Ctrl+C 停止服务
```

**首次运行需要**：
- 无需额外配置
- 自动安装所有依赖

---

### 3. stop-all-services.sh - 一键关闭所有服务

**功能**：
- ✅ 优雅停止前端服务（端口3000）
- ✅ 优雅停止后端服务（端口8000）
- ✅ 查找并清理僵尸进程
- ✅ 清理所有相关端口占用
- ✅ （可选）清理Python缓存
- ✅ （可选）清理前端构建缓存
- ✅ 生成最终状态报告

**使用方法**：
```bash
./stop-all-services.sh
```

**脚本输出示例**：
```
========================================
教育平台 - 停止所有服务
========================================

项目目录: /path/to/education

[1/3] 停止前端服务...
发现前端进程，正在停止...
✓ 前端服务已停止

[2/3] 停止后端服务...
发现后端进程，正在停止...
✓ 后端服务已停止

[3/3] 清理僵尸进程...
发现僵尸进程，清理中...
✓ 僵尸进程已清理

[4/4] 检查端口状态...
✓ 端口 3000 (前端) 已释放
✓ 端口 8000 (后端) 已释放
✓ 所有端口已释放

========================================
停止完成
========================================

所有服务已停止！

如需重新启动，请运行：
  ./start-backend.sh    (后端)
  ./start-frontend.sh   (前端)
```

---

## 🚀 快速开始指南

### 首次启动（完整流程）

#### 1. 启动后端

```bash
# 进入项目目录
cd /path/to/education

# 启动后端
./start-backend.sh
```

**首次运行会**：
1. 检查Python环境
2. 创建虚拟环境
3. 安装所有依赖
4. 创建.env配置文件
5. 提示配置数据库连接、JWT密钥等
6. 检查并启动MySQL
7. 初始化数据库表结构
8. 启动uvicorn服务器

#### 2. 启动前端（新终端窗口）

```bash
# 进入项目目录
cd /path/to/education

# 启动前端
./start-frontend.sh
```

**首次运行会**：
1. 检查Node.js环境
2. 自动安装依赖（如果需要）
3. 检查并释放端口
4. 启动Vite开发服务器

#### 3. 访问服务

- **前端**: http://localhost:3000
- **后端API**: http://localhost:8000
- **API文档**: http://localhost:8000/docs

---

## 🔧 常见问题解决

### Q1: 端口被占用

**症状**：
```
❌ 端口 8000 已被占用
```

**解决方案A - 使用停止脚本**：
```bash
./stop-all-services.sh
# 等待几秒后重新启动
./start-backend.sh
```

**解决方案B - 手动查找并杀死进程**：
```bash
# 查找占用8000端口的进程
lsof -ti:8000

# 查找占用3000端口的进程
lsof -ti:3000

# 杀死进程（PID替换为实际PID）
kill -9 PID
```

### Q2: 数据库连接失败

**症状**：
```
✗ 无法连接MySQL
```

**解决方案**：

1. 检查MySQL是否运行：
```bash
# macOS
brew services list | grep mysql

# Linux
sudo systemctl status mysql

# 启动MySQL
# macOS
brew services start mysql

# Linux
sudo systemctl start mysql
```

2. 检查数据库是否创建：
```bash
# 登录MySQL
mysql -u root -p

# 查看数据库
SHOW DATABASES;

# 如果没有education_db，创建它
CREATE DATABASE education_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. 更新.env文件中的DATABASE_URL

### Q3: 依赖安装失败

**症状**：
```
✗ 依赖安装失败
```

**解决方案**：
```bash
# 使用国内镜像源
pip install -i https://pypi.tuna.tsinghua.edu.cn/simple -r requirements.txt

# 或者升级pip后重试
pip install --upgrade pip
pip install -r requirements.txt
```

### Q4: 前端访问后端CORS错误

**症状**：
```
✗ CORS policy: No 'Access-Control-Allow-Origin' header
```

**解决方案**：
- 检查backend/.env中的CORS_ORIGINS配置
- 确保包含前端地址：`http://localhost:3000`
- 重启后端服务

---

## 📊 开发工具推荐

### 推荐的终端工具

| 工具 | 用途 | 安装 |
|------|------|------|
| VS Code | 代码编辑器 | https://code.visualstudio.com/ |
| iTerm2 | macOS终端 | https://iterm2.com/ |
| TablePlus | SQL客户端 | https://www.tableplus.com/ |
| Postman | API测试 | https://www.postman.com/downloads/ |

### VS Code推荐插件

| 插件 | 用途 |
|------|------|
| Python | Python语法支持 |
| Pylance | Python智能提示 |
| ESLint | 代码规范检查 |
| Auto Rename Tag | 自动重命名标签 |
| GitLens | Git增强 |

---

## 💻 开发工作流建议

### 1. 终端分屏布局

**左侧窗口** - 后端开发：
```bash
# 运行启动脚本
./start-backend.sh

# 查看后端日志
tail -f logs/backend_*.log
```

**右侧窗口** - 前端开发：
```bash
# 运行启动脚本
./start-frontend.sh

# 查看前端日志（如有）
```

**底部窗口** - 数据库：
```bash
# 连接MySQL
mysql -u root -p education_db

# 常用查询
SHOW TABLES;
SELECT * FROM users LIMIT 10;
```

### 2. 日常开发流程

**启动开发环境**：
```bash
# 终端1 - 后端
./start-backend.sh

# 终端2 - 前端
./start-frontend.sh
```

**停止开发环境**：
```bash
# 停止所有服务
./stop-all-services.sh
```

**查看日志**：
```bash
# 后端实时日志
tail -f backend/logs/backend_*.log

# 前端终端输出
# 直接查看前端启动的终端
```

**数据库调试**：
```bash
# 进入MySQL
mysql -u root -p education_db

# 查看用户
SELECT id, username, user_type FROM users;

# 查看课程
SELECT * FROM courses LIMIT 10;

# 退出
exit;
```

---

## 🎯 不同开发场景

### 场景1: 开发新功能

**启动**：
```bash
# 启动后端（支持热重载）
./start-backend.sh

# 启动前端（支持HMR）
./start-frontend.sh
```

**开发**：
- 修改后端代码后，uvicorn自动重载
- 修改前端代码后，Vite自动刷新页面
- 前端HMR不丢失状态

### 场景2: 调试API

**使用API文档**：
1. 访问 http://localhost:8000/docs
2. 查看所有API端点
3. 直接在浏览器测试API

**或使用Postman**：
1. 导入API集合
2. 配置环境变量
3. 测试API接口

### 场景3: 数据库迁移

**修改模型后**：
```bash
# 创建迁移
alembic revision --autogenerate -m "描述"

# 应用迁移
alembic upgrade head

# 回滚（如需要）
alembic downgrade -1
```

### 场景4: 查看日志

**后端日志位置**：
```
backend/logs/backend_YYYYMMDD_HHMMSS.log
```

**实时监控**：
```bash
# 持续监控日志
tail -f backend/logs/backend_*.log

# 搜索错误
grep -i error backend/logs/backend_*.log

# 搜索特定日期
grep "2024-01-15" backend/logs/backend_*.log
```

---

## 🔐 安全建议

### 开发环境安全

1. **不要提交敏感文件**：
   - `.env`
   - `__pycache__`
   - `node_modules`
   - `*.pyc`
   - `.pytest_cache`

2. **Git忽略配置**（已在.gitignore）：
   ```
     .env
     __pycache__
     *.pyc
     .pytest_cache
     node_modules
     dist
     .DS_Store
     ```

3. **使用强密码**：
   - 开发环境可以用简单密码
   - 但不要在生产环境使用

4. **API密钥安全**：
   - 不要在代码中硬编码API密钥
   - 使用环境变量
   - 不要提交到版本控制

---

## 📈 性能优化建议

### 开发环境优化

1. **数据库索引**：
```sql
-- 为常用查询添加索引
CREATE INDEX idx_user_type ON users(user_type);
CREATE INDEX idx_course_subject ON courses(subject);
```

2. **前端构建优化**：
```bash
# 生产构建使用
npm run build

# 分析构建包大小
npm run build --analyze
```

3. **后端日志级别**：
```python
# 开发环境：DEBUG=True
# 生产环境：DEBUG=False
LOG_LEVEL = "INFO"
```

---

## ✅ 快速命令参考

### 一键操作

| 操作 | 命令 |
|------|------|
| 启动所有 | `./start-backend.sh & ./start-frontend.sh` |
| 停止所有 | `./stop-all-services.sh` |
| 只启动后端 | `./start-backend.sh` |
| 只启动前端 | `./start-frontend.sh` |
| 重启后端 | `./stop-all-services.sh && ./start-backend.sh` |
| 重启前端 | `./stop-all-services.sh && ./start-frontend.sh` |

### 数据库操作

| 操作 | 命令 |
|------|------|
| 登录MySQL | `mysql -u root -p` |
| 查看数据库 | `SHOW DATABASES;` |
| 使用数据库 | `USE education_db;` |
| 查看表 | `SHOW TABLES;` |
| 退出数据库 | `exit;` |

### 日志查看

| 操作 | 命令 |
|------|------|
| 实时日志 | `tail -f backend/logs/backend_*.log` |
| 查看错误 | `grep -i error backend/logs/*.log` |
| 查看今天的日志 | `grep $(date +%Y-%m-%d) backend/logs/*.log` |

---

## 🎓 学习资源

### 项目文档

| 文档 | 说明 |
|------|------|
| PRD.md | 产品需求文档 |
| COMPLETE_DEPLOYMENT_GUIDE.md | 完整部署指南 |
| FINAL_COMPLETION_REPORT.md | 项目完成报告 |
| PLAN_B_C_COMPLETION_REPORT.md | 方案B+C报告 |
| ADVANCED_ANALYTICS_REPORT.md | 高级分析报告 |
| OPTIMIZATION_COMPLETION_REPORT.md | 优化完成报告 |

### API文档

| 文档 | 地址 |
|------|------|
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |

---

## 🎉 总结

### 三个核心脚本

1. **start-backend.sh**（300+ 行）
   - 完整的环境检查
   - 自动依赖安装
   - 数据库初始化
   - 端口冲突检测
   - 智能提示和引导

2. **start-frontend.sh**（200+ 行）
   - Node.js环境检查
   - 自动依赖安装
   - 端口冲突检测
   - 开发服务器配置

3. **stop-all-services.sh**（200+ 行）
   - 优雅停止所有服务
   - 僵尸进程清理
   - 端口状态确认
   - 缓存清理选项

### 开发体验提升

**对比之前**：
- ❌ 需要手动安装Python包
- ❌ 需要手动创建虚拟环境
- ❌ 需要手动启动MySQL
- ❌ 需要手动初始化数据库
- ❌ 需要手动查找并杀死占用端口的进程
- ❌ 需要记住多个启动命令

**现在**：
- ✅ 一条命令启动后端（自动完成所有准备）
- ✅ 一条命令启动前端（自动安装依赖）
- ✅ 一条命令停止所有服务（并清理僵尸进程）
- ✅ 完善的错误提示和颜色编码
- ✅ 智能的环境检测和自动修复

### 开发效率提升

预计节省时间：
- 环境准备：从10分钟 → 1分钟（90%节省）
- 日常启动：从5分钟 → 10秒（95%节省）
- 问题排查：从30分钟 → 5分钟（80%节省）

**一键启动脚本让您专注于核心开发，而不是环境配置！** 🚀✨
