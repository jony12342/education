# Docker容器化部署指南

## 概述

本项目使用Docker和Docker Compose进行容器化部署，实现一键启动所有服务。

## 架构图

```
┌─────────────────────────────────────────────────────────┐
│                   Nginx (80/443)                  │
│              (反向代理 + 负载均衡)                 │
└────────────────┬────────────────────────────────────┘
                 │
                 ├─────────────────┬───────────────┐
                 │                 │               │
┌────────▼────────┐  ┌────────▼────┐  ┌─────▼──────┐
│  Backend (8000) │  │  MySQL(3306)│  │ Redis(6379)│
│  FastAPI应用     │  │  数据库      │  │  缓存      │
│  + Celery Worker │  │             │  │            │
└─────────────────┘  └─────────────┘  └─────────────┘
```

## 服务说明

### 1. Backend (backend)
- **端口**: 8000
- **功能**: FastAPI应用服务器
- **依赖**: MySQL, Redis
- **健康检查**: http://localhost:8000/health

### 2. MySQL (mysql)
- **端口**: 3306
- **功能**: 关系型数据库
- **数据卷**: mysql_data
- **配置**: docker/mysql/my.cnf

### 3. Redis (redis)
- **端口**: 6379
- **功能**: 缓存和消息队列
- **数据卷**: redis_data
- **配置**: docker/redis/redis.conf

### 4. Celery Worker (celery_worker)
- **功能**: 异步任务处理
- **依赖**: Redis, MySQL
- **并发**: 4个worker

### 5. Celery Beat (celery_beat)
- **功能**: 定时任务调度
- **依赖**: Redis
- **任务**: 定期报告生成、数据清理等

### 6. Nginx (nginx)
- **端口**: 80, 443
- **功能**: 反向代理和静态文件服务
- **配置**: docker/nginx/nginx.conf

## 快速开始

### 前置要求

1. 安装Docker (>=20.10)
2. 安装Docker Compose (>=2.0)
3. 服务器配置建议:
   - CPU: 2核+
   - 内存: 4GB+
   - 磁盘: 20GB+

### 部署步骤

#### 1. 克隆代码

```bash
git clone <repository-url>
cd education
```

#### 2. 配置环境变量

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑配置
vim .env
```

**必填配置**:
```bash
# 数据库
DB_PASSWORD=your_secure_password

# 应用密钥
SECRET_KEY=your-secret-key-generate-by-openssl-rand-hex-32

# AI服务
ZHIPUAI_API_KEY=your_zhipuai_api_key
```

#### 3. 一键启动

```bash
# 方式1: 使用部署脚本
./deploy.sh build   # 构建镜像
./deploy.sh start   # 启动服务

# 方式2: 直接使用docker-compose
docker-compose up -d

# 仅启动backend
docker-compose up -d backend
```

#### 4. 运行数据库迁移

```bash
# 使用脚本
./deploy.sh migrate

# 或直接执行
docker-compose exec backend alembic upgrade head
```

#### 5. 检查服务状态

```bash
# 查看所有服务
docker-compose ps

# 健康检查
./deploy.sh health

# 查看日志
./deploy.sh logs
```

## 部署脚本使用

### build - 构建镜像

```bash
./deploy.sh build
```

重新构建Docker镜像，当代码有修改时使用。

### start - 启动服务

```bash
./deploy.sh start
```

启动所有服务，包括:
- 数据库
- 缓存
- 后端API
- Celery worker
- Celery beat
- Nginx

### stop - 停止服务

```bash
./deploy.sh stop
```

优雅停止所有服务。

### restart - 重启服务

```bash
./deploy.sh restart
```

重启所有服务，用于配置更新后。

### logs - 查看日志

```bash
# 查看所有日志
./deploy.sh logs

# 查看特定服务日志
./deploy.sh logs backend
./deploy.sh logs mysql
./deploy.sh logs celery_worker
```

### status - 查看状态

```bash
./deploy.sh status
```

显示所有容器的运行状态。

### backup - 备份数据库

```bash
./deploy.sh backup
```

创建数据库备份，保存在 `backups/` 目录。

### restore - 恢复数据库

```bash
./deploy.sh restore backups/db_backup_20250115.sql
```

从备份文件恢复数据库。

### cleanup - 清理资源

```bash
./deploy.sh cleanup
```

停止并删除所有容器和volumes（**慎用**）。

## 生产环境部署

### 1. 使用生产配置

创建 `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  backend:
    environment:
      - DEBUG=False
      - ENVIRONMENT=production
    restart: always
    # ... 其他配置

  nginx:
    ports:
      - "80:80"
      - "443:443"
    # 配置SSL证书
    volumes:
      - /etc/letsencrypt/live/yourdomain.com/fullchain.pem:/etc/nginx/ssl/cert.pem:ro
      - /etc/letsencrypt/live/yourdomain.com/privkey.pem:/etc/nginx/ssl/key.pem:ro
```

### 2. SSL证书配置

使用Let's Encrypt免费证书:

```bash
# 安装certbot
sudo apt-get install certbot

# 获取证书
sudo certbot certonly --standalone -d yourdomain.com

# 证书路径
/etc/letsencrypt/live/yourdomain.com/fullchain.pem
/etc/letsencrypt/live/yourdomain.com/privkey.pem
```

### 3. 启动生产服务

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 4. 配置自动重启

```yaml
services:
  backend:
    restart: always  # 总是自动重启
    # 或
    restart: on-failure:5  # 失败后重启，最多5次
```

## 数据持久化

### Volumes配置

```yaml
volumes:
  mysql_data:
    driver: local
  redis_data:
    driver: local
  upload_data:
    driver: local
```

数据存储在Docker volumes中，容器删除后数据仍然保留。

### 备份策略

```bash
# 定时备份 - 添加到crontab
0 2 * * * /path/to/deploy.sh backup

# 保留最近7天
find backups/ -name "db_backup_*.sql" -mtime +7 -delete
```

## 监控和日志

### 查看实时日志

```bash
# 所有服务
docker-compose logs -f

# 特定服务
docker-compose logs -f backend

# 最近100行
docker-compose logs --tail=100 backend
```

### 日志管理

```bash
# 日志位置
logs/
├── backend.log
├── mysql.log
├── redis.log
└── nginx/
    ├── access.log
    └── error.log

# 日志轮转
docker-compose logs --tail=1000 backend > logs/backend.log
```

## 性能优化

### 1. 数据库优化

```ini
# docker/mysql/my.cnf
[mysqld]
innodb_buffer_pool_size=512M
max_connections=200
```

### 2. Redis优化

```conf
# docker/redis/redis.conf
maxmemory 256mb
maxmemory-policy allkeys-lru
```

### 3. 应用优化

```yaml
# docker-compose.yml
backend:
  environment:
    - WORKERS=4  # CPU核心数
    - DB_POOL_SIZE=10
    - DB_MAX_OVERFLOW=20
```

## 故障排查

### 常见问题

#### 1. 容器无法启动

```bash
# 查看详细日志
docker-compose logs backend

# 检查端口占用
sudo netstat -tulpn | grep :8000

# 检查磁盘空间
df -h
```

#### 2. 数据库连接失败

```bash
# 检查MySQL容器
docker-compose exec mysql mysql -u root -p

# 检查网络
docker network inspect education_education_network

# 重启MySQL
docker-compose restart mysql
```

#### 3. 权限问题

```bash
# 检查文件权限
ls -la uploads/

# 修复权限
sudo chown -R 1000:1000 uploads/
```

#### 4. 内存不足

```bash
# 查看容器资源使用
docker stats

# 限制内存使用
docker-compose up -d --scale backend=1 --memory="2g"
```

### 健康检查

```bash
# 自动检查
./deploy.sh health

# 手动检查
curl http://localhost:8000/health
docker-compose exec mysql mysqladmin ping -h localhost
docker-compose exec redis redis-cli ping
```

## 更新部署

### 代码更新流程

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 重新构建镜像
./deploy.sh build

# 3. 重启服务（零停机）
docker-compose up -d --no-deps --build backend

# 4. 运行迁移
./deploy.sh migrate
```

### 回滚策略

```bash
# 1. 切换到上一个版本
git checkout <previous-commit>

# 2. 重新构建和部署
./deploy.sh build
./deploy.sh restart
```

## 安全建议

### 1. 网络安全

```yaml
# 只暴露必要端口
ports:
  - "8000:8000"  # 内网
  - "80:80"     # 外网（通过nginx）
```

### 2. 数据库安全

```bash
# 修改root密码
docker-compose exec mysql mysql -u root -p
ALTER USER 'root'@'%' IDENTIFIED BY 'new_password';

# 创建专用数据库用户
CREATE USER 'education_user'@'%' IDENTIFIED BY 'strong_password';
GRANT ALL ON education_platform.* TO 'education_user'@'%';
```

### 3. 环境变量

```bash
# 不要提交.env到Git
echo ".env" >> .gitignore

# 使用密钥管理服务
# AWS Secrets Manager
# Azure Key Vault
# HashiCorp Vault
```

## 扩展和伸缩

### 垂直扩展（增加资源）

```yaml
backend:
  deploy:
    resources:
      limits:
        cpus: '2.0'
        memory: 4G
      reservations:
        cpus: '1.0'
        memory: 2G
```

### 水平扩展（增加实例）

```bash
# 启动多个backend实例
docker-compose up -d --scale backend=3

# 使用负载均衡
# nginx自动轮询多个backend实例
```

## 参考命令

```bash
# 进入容器shell
docker-compose exec backend bash
docker-compose exec mysql bash

# 在容器中执行命令
docker-compose exec backend python -m pytest

# 查看容器资源
docker stats

# 清理未使用的镜像
docker image prune -a

# 清理未使用的volumes
docker volume prune

# 复制文件从容器
docker-compose exec backend cat /app/app/main.py > local_main.py

# 复制文件到容器
docker cp local_file.txt backend:/app/uploads/
```

## 总结

使用Docker Compose可以实现:
- ✅ 一键启动所有服务
- ✅ 环境一致性（开发、测试、生产）
- ✅ 快速部署和回滚
- ✅ 资源隔离和限制
- ✅ 自动重启和健康检查
- ✅ 数据持久化和备份
- ✅ 水平扩展能力

## 获取帮助

```bash
./deploy.sh help
```

或查看项目文档:
- [README.md](../backend/README.md)
- API文档: http://localhost:8000/docs
- 健康检查: http://localhost:8000/health
