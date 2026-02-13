# Alembic数据库迁移指南

## 概述

本项目使用Alembic进行数据库迁移管理，确保数据库结构与Python模型同步。

## 文件结构

```
backend/
├── alembic/
│   ├── versions/           # 迁移脚本目录
│   │   └── *.py          # 迁移脚本文件
│   ├── env.py             # Alembic环境配置
│   └── script.py.mako     # 迁移脚本模板
├── alembic.ini            # Alembic配置文件
└── app/
    └── models/            # 数据库模型定义
```

## 配置说明

### alembic.ini
- `script_location`: 迁移脚本目录（alembic）
- `sqlalchemy.url`: 数据库连接URL（从环境变量读取）
- `file_template`: 迁移文件命名格式

### env.py
- 导入所有数据模型（user, content, learning）
- 配置数据库连接
- 提供在线/离线迁移模式

## 基本使用

### 1. 初始化数据库（首次部署）

```bash
# 创建所有表
alembic upgrade head

# 或使用应用启动时创建
python -c "from app.core.database import init_db; init_db()"
```

### 2. 创建迁移脚本

当修改了数据模型后：

```bash
# 自动生成迁移脚本
alembic revision --autogenerate -m "add user avatar field"

# 手动创建空迁移脚本
alembic revision -m "custom migration"
```

生成的迁移文件位于 `alembic/versions/` 目录，格式：
```
20250115_1030_abc123_add_user_avatar_field.py
```

### 3. 应用迁移

```bash
# 升级到最新版本
alembic upgrade head

# 升级到特定版本
alembic upgrade +1

# 降级一个版本
alembic downgrade -1

# 降级到特定版本
alembic downgrade base
```

### 4. 查看迁移状态

```bash
# 查看当前版本
alembic current

# 查看迁移历史
alembic history

# 查看未应用的迁移
alembic heads
```

## 迁移脚本示例

### 自动生成的迁移

```python
"""add user avatar field

Revision ID: abc123
Revises: def456
Create Date: 2025-01-15 10:30:00

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers
revision: str = 'abc123'
down_revision: Union[str, None] = 'def456'


def upgrade() -> None:
    # 添加字段
    op.add_column('users',
        sa.Column('avatar', sa.String(500), nullable=True)
    )


def downgrade() -> None:
    # 回滚操作
    op.drop_column('users', 'avatar')
```

### 手动编写的迁移

```python
"""seed initial data

Revision ID: xyz789
Revises: abc123
Create Date: 2025-01-15 11:00:00

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.sql import table, column

# revision identifiers
revision: str = 'xyz789'
down_revision: Union[str, None] = 'abc123'


def upgrade() -> None:
    # 插入初始数据
    from app.models.user import User, UserProfile

    # 使用批量操作
    op.bulk_insert(
        User.__table__,
        [
            {'username': 'admin', 'email': 'admin@example.com'},
            {'username': 'teacher1', 'email': 'teacher1@example.com'},
        ]
    )


def downgrade() -> None:
    # 清除初始数据
    op.execute("DELETE FROM users WHERE username IN ('admin', 'teacher1')")
```

## 工作流程

### 开发流程

1. 修改数据模型
```python
# app/models/user.py
class User(Base):
    # ... 现有字段
    phone = Column(String(20), nullable=True)  # 新增字段
```

2. 生成迁移脚本
```bash
alembic revision --autogenerate -m "add user phone field"
```

3. 检查生成的迁移文件
```python
# alembic/versions/20250115_1030_xxx_add_user_phone_field.py
# 确保 upgrade() 和 downgrade() 逻辑正确
```

4. 测试迁移
```bash
# 升级
alembic upgrade head

# 检查数据库结构
mysql -u root -p education_db -e "DESCRIBE users;"

# 降级
alembic downgrade -1

# 再次升级
alembic upgrade head
```

5. 提交代码
```bash
git add alembic/versions/xxx_add_user_phone_field.py
git add app/models/user.py
git commit -m "Add user phone field"
```

### 团队协作流程

**开发者A**:
1. 创建迁移脚本
2. 提交到Git
3. 推送到远程仓库

**开发者B**:
1. 拉取最新代码
2. 自动包含迁移文件
3. 运行 `alembic upgrade head`
4. 数据库自动同步

### 生产部署流程

1. 备份数据库
```bash
mysqldump -u root -p education_db > backup_$(date +%Y%m%d).sql
```

2. 拉取最新代码
```bash
git pull origin main
```

3. 安装依赖
```bash
poetry install
```

4. 应用迁移
```bash
alembic upgrade head
```

5. 重启应用
```bash
# 使用systemd或supervisor重启
sudo systemctl restart education-platform
```

## 最佳实践

### 1. 迁移命名规范

```bash
# ✅ 好的命名
alembic revision -m "add user avatar field"
alembic revision -m "create homework table"
alembic revision -m "fix learning record timestamp"

# ❌ 不好的命名
alembic revision -m "update"
alembic revision -m "fix stuff"
```

### 2. 迁移文件管理

```bash
# ✅ DO: 保留所有迁移文件
# 迁移文件记录了数据库演进历史

# ❌ DON'T: 手动删除迁移文件
# 会导致团队协作问题
```

### 3. 自动生成 vs 手动编写

**使用 `--autogenerate`**:
- ✅ 添加/删除表
- ✅ 添加/删除列
- ✅ 修改列属性
- ✅ 添加/删除索引
- ✅ 修改外键

**手动编写**:
- ✅ 数据迁移（填充、清洗）
- ✅ 复杂的SQL操作
- ✅ 性能优化
- ✅ 存储过程/触发器

### 4. 数据安全

```bash
# 生产环境操作前务必备份
mysqldump -u root -p education_db > backup.sql

# 测试迁移
alembic upgrade head

# 验证数据完整性
python -m pytest tests/test_migration.py

# 如有问题，立即回滚
alembic downgrade -1
```

### 5. 迁移脚本审查

审查检查清单：
- [ ] `upgrade()` 逻辑正确
- [ ] `downgrade()` 可回滚
- [ ] 外键关系正确
- [ ] 索引创建正确
- [ ] 数据迁移有错误处理
- [ ] 没有数据丢失风险

## 常见问题

### Q1: 迁移失败怎么办？

```bash
# 查看当前版本
alembic current

# 查看错误详情
alembic upgrade head --sql

# 强制标记为特定版本（谨慎使用）
alembic stamp head
```

### Q2: 如何解决迁移冲突？

多个开发者同时创建迁移时可能产生冲突：

```bash
# 方案1: 重新生成迁移
git pull
alembic merge -m "merge migrations"
alembic revision --autogenerate -m "combined changes"

# 方案2: 调整依赖关系
# 编辑迁移文件，修改 down_revision
```

### Q3: 如何处理大量数据迁移？

```python
def upgrade() -> None:
    # 分批处理，避免内存溢出
    batch_size = 1000
    offset = 0

    while True:
        op.execute(f"""
            UPDATE users
            SET new_field = old_field
            LIMIT {batch_size} OFFSET {offset}
        """)
        offset += batch_size

        # 检查是否完成
        result = op.execute("SELECT COUNT(*) FROM users WHERE new_field IS NULL")
        if result.scalar() == 0:
            break
```

### Q4: 开发环境如何重置？

```bash
# 方案1: 删除所有表重新创建
alembic downgrade base
alembic upgrade head

# 方案2: 使用数据库初始化
python -c "from app.core.database import drop_db, init_db; drop_db(); init_db()"

# 方案3: 使用fresh数据库
mysql -u root -p -e "DROP DATABASE IF EXISTS education_db; CREATE DATABASE education_db;"
alembic upgrade head
```

## 环境变量配置

确保 `.env` 文件包含数据库配置：

```bash
# 数据库配置
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=education_platform
DB_USER=root
DB_PASSWORD=your_password

# 数据库连接池
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_TIMEOUT=30
DB_POOL_RECYCLE=3600
```

## 总结

- ✅ 使用Alembic管理数据库版本
- ✅ 修改模型后立即生成迁移
- ✅ 提交迁移文件到Git
- ✅ 部署前备份数据库
- ✅ 测试迁移脚本
- ✅ 保持迁移历史完整

## 参考文档

- [Alembic官方文档](https://alembic.sqlalchemy.org/)
- [SQLAlchemy文档](https://docs.sqlalchemy.org/)
- [FastAPI数据库教程](https://fastapi.tiangolo.com/tutorial/sql-databases/)
