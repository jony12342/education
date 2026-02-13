#!/bin/bash
#
# 一键启动后端服务
# 功能：检查环境、安装依赖、初始化数据库、启动服务
#

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  教育平台 - 后端服务一键启动${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 1. 检查Python环境
echo -e "${YELLOW}[1/6]${NC} 检查Python环境..."
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}✗ 未找到python3，请先安装Python 3.8+${NC}"
    exit 1
fi

PYTHON_VERSION=$(python3 --version | awk '{print $2}')
echo -e "${GREEN}✓${NC} Python版本: $PYTHON_VERSION"

# 2. 检查并进入后端目录
echo -e "${YELLOW}[2/6]${NC} 检查后端目录..."
if [ ! -d "$BACKEND_DIR" ]; then
    echo -e "${RED}✗ 后端目录不存在: $BACKEND_DIR${NC}"
    exit 1
fi

cd "$BACKEND_DIR"
echo -e "${GREEN}✓${NC} 当前目录: $(pwd)"

# 3. 检查虚拟环境
echo -e "${YELLOW}[3/6]${NC} 检查虚拟环境..."

# 获取Python版本
PYTHON_VERSION=$(python3 --version | awk '{print $2}')
PYTHON_MAJOR=$(echo $PYTHON_VERSION | cut -d. -f1,2)

# 检查是否使用Poetry（Poetry会自动管理虚拟环境）
if [ -f "pyproject.toml" ]; then
    echo -e "${YELLOW}  检测到Poetry项目，使用Poetry虚拟环境${NC}"
    POETRY_PROJECT=true

    # Python 3.13+ 的特殊处理（某些包可能需要预编译版本）
    if [[ $(echo "$PYTHON_MAJOR >= 3.13" | bc) -eq 1 ]]; then
        echo -e "${YELLOW}  检测到Python $PYTHON_VERSION，使用预编译包模式${NC}"
        PYTHON_PRECOMPILED_MODE=true
    else
        PYTHON_PRECOMPILED_MODE=false
    fi
else
    POETRY_PROJECT=false
    PYTHON_PRECOMPILED_MODE=false

    if [ ! -d "venv" ]; then
        echo -e "${YELLOW}  创建虚拟环境...${NC}"
        python3 -m venv venv
    fi

    # 激活虚拟环境
    echo -e "${YELLOW}  激活虚拟环境...${NC}"
    source venv/bin/activate
    echo -e "${GREEN}✓${NC} 虚拟环境已激活"
fi

# 4. 检查并安装依赖
echo -e "${YELLOW}[4/6]${NC} 检查依赖..."

# 检查项目使用Poetry还是pip
if [ -f "pyproject.toml" ]; then
    echo -e "${YELLOW}  检测到Poetry项目${NC}"

    # Python 3.13+ 使用pip安装预编译包（避免编译问题）
    if [ "$PYTHON_PRECOMPILED_MODE" = true ]; then
        echo -e "${YELLOW}  使用pip安装预编译包（Python $PYTHON_VERSION兼容模式）${NC}"

        # 创建venv（如果不存在）
        if [ ! -d "venv" ]; then
            echo -e "${YELLOW}  创建虚拟环境...${NC}"
            python3 -m venv venv
        fi

        # 激活虚拟环境
        source venv/bin/activate
        echo -e "${GREEN}✓${NC} 虚拟环境已激活"

        # 检查是否需要安装依赖
        if [ ! -f ".requirements_hash" ] || [ "$(md5 -q pyproject.toml)" != "$(cat .requirements_hash 2>/dev/null || echo '')" ]; then
            echo -e "${YELLOW}  安装项目依赖（使用pip）...${NC}"

            # 从pyproject.toml提取依赖并安装
            echo -e "${YELLOW}  升级pip...${NC}"
            pip install --upgrade pip -q

            echo -e "${YELLOW}  安装核心依赖...${NC}"
            pip install --no-cache-dir \
                fastapi uvicorn[standard] sqlalchemy alembic \
                pymysql cryptography pydantic pydantic-settings \
                python-jose passlib[bcrypt] python-multipart aiofiles \
                "redis[hiredis]" celery httpx zhipuai \
                pandas numpy scikit-learn python-dateutil \
                pillow paddleocr opencv-python \
                pytest pytest-asyncio pytest-cov \
                black isort flake8 mypy \
                tiktoken \
                langchain langchain-openai \
                email-validator python-dotenv -q

            md5 -q pyproject.toml > .requirements_hash
            echo -e "${GREEN}✓${NC} 依赖安装完成"
        else
            echo -e "${GREEN}✓${NC} 依赖已是最新，跳过安装"
        fi
    else
        # Python 3.12- 使用Poetry正常安装
        echo -e "${YELLOW}  使用Poetry安装依赖${NC}"

        # 加载Rust环境（用于编译tiktoken等需要Rust的包）
        if [ -f "$HOME/.cargo/env" ]; then
            source "$HOME/.cargo/env"
            echo -e "${GREEN}✓${NC} Rust环境已加载: $(rustc --version)"
        fi

        # 检查poetry是否安装
        if ! command -v poetry &> /dev/null; then
            echo -e "${YELLOW}  Poetry未安装，正在安装...${NC}"
            curl -sSL https://install.python-poetry.org | python3 -
            export PATH="$HOME/.local/bin:$PATH"
        fi

        echo -e "${GREEN}✓${NC} Poetry已安装: $(poetry --version)"

        # 检查pyproject.toml是否变化
        if [ ! -f ".poetry_lock_hash" ] || [ "$(md5 -q pyproject.toml)" != "$(cat .poetry_lock_hash 2>/dev/null || echo '')" ]; then
            echo -e "${YELLOW}  安装项目依赖（Poetry）...${NC}"
            poetry install
            md5 -q pyproject.toml > .poetry_lock_hash
            echo -e "${GREEN}✓${NC} 依赖安装完成"
        else
            echo -e "${GREEN}✓${NC} 依赖已是最新，跳过安装"
        fi
    fi

elif [ -f "requirements.txt" ]; then
    echo -e "${YELLOW}  检测到pip项目${NC}"

    # 检查依赖是否需要安装
    if ! python3 -c "import pkg_resources" 2>/dev/null; then
        echo -e "${YELLOW}  安装pkg_resources...${NC}"
        pip install pkg-resources
    fi

    # 升级pip
    echo -e "${YELLOW}  升级pip...${NC}"
    pip install --upgrade pip -q

    # 安装依赖（如果requirements.txt有变化）
    echo -e "${YELLOW}  安装Python依赖...${NC}"
    if [ ! -f ".requirements_hash" ] || [ "$(md5sum requirements.txt | awk '{print $1}')" != "$(cat .requirements_hash 2>/dev/null || echo '')" ]; then
        echo -e "${GREEN}  检测到依赖变化，开始安装...${NC}"
        pip install -r requirements.txt
        md5sum requirements.txt | awk '{print $1}' > .requirements_hash
        echo -e "${GREEN}✓${NC} 依赖安装完成"
    else
        echo -e "${GREEN}✓${NC} 依赖已是最新，跳过安装"
    fi
else
    echo -e "${RED}✗ 未找到pyproject.toml或requirements.txt${NC}"
    exit 1
fi

# 5. 检查环境变量文件
echo -e "${YELLOW}[5/6]${NC} 检查环境配置..."
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        echo -e "${YELLOW}  复制.env.example到.env${NC}"
        cp .env.example .env
        echo -e "${RED}⚠${NC}  请编辑.env文件，配置以下必要信息："
        echo -e "${RED}     - DATABASE_URL（数据库连接）${NC}"
        echo -e "${RED}     - JWT_SECRET_KEY（JWT密钥）${NC}"
        echo -e "${RED}     - ZHIPUAI_API_KEY（智谱AI密钥，如需AI功能）${NC}"
        echo -e "${YELLOW}  配置完成后按任意键继续...${NC}"
        read -s -r -p ""
        echo ""
    else
        echo -e "${RED}✗ .env和.env.example都不存在${NC}"
        echo -e "${YELLOW}  创建默认.env文件...${NC}"
        cat > .env << EOF
# 数据库配置
DATABASE_URL=mysql+pymysql://root:password@localhost:3306/education_db

# JWT配置
JWT_SECRET_KEY=your-secret-key-change-in-production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# 服务器配置
HOST=0.0.0.0.0
PORT=8000
CORS_ORIGINS=http://localhost:3000

# Redis配置
REDIS_URL=redis://localhost:6379/0

# AI配置（可选）
ZHIPUAI_API_KEY=

# 其他配置
ENVIRONMENT=development
DEBUG=True
EOF
        echo -e "${GREEN}✓${NC} 已创建默认.env文件"
    fi
else
    echo -e "${GREEN}✓${NC} 环境变量文件存在"
fi

# 6. 检查数据库
echo -e "${YELLOW}[6/6]${NC} 检查数据库..."

# 从DATABASE_URL解析数据库连接
DB_TYPE=$(echo $DATABASE_URL | grep -o '^[^:]*' 2>/dev/null || echo "")
DB_HOST=$(echo $DATABASE_URL | grep -o '@[^:]*' | sed 's/@//' | sed 's/:.*//' | sed 's/\/.*//' 2>/dev/null || echo "localhost")
DB_PORT=$(echo $DATABASE_URL | grep -o ':[^/]*' | sed 's/://' | sed 's/\/.*//' | sed 's/://' | grep -o '[0-9]*' 2>/dev/null || echo "3306")
DB_NAME=$(echo $DATABASE_URL | grep -o '/[^?]*' | sed 's///' 2>/dev/null || echo "education_db")

# MySQL数据库检查
if [[ "$DB_TYPE" =~ "mysql" ]]; then
    echo -e "${YELLOW}  检查MySQL服务...${NC}"

    # 检查MySQL是否运行
    if command -v mysql &> /dev/null; then
        MYSQL_RUNNING=$(mysqladmin ping -h "$DB_HOST" -P "$DB_PORT" 2>/dev/null && echo "running" || echo "stopped")

        if [ "$MYSQL_RUNNING" = "running" ]; then
            echo -e "${GREEN}✓${NC} MySQL服务运行中"
        else
            echo -e "${YELLOW}  MySQL服务未运行，尝试启动...${NC}"

            # macOS
            if [[ "$OSTYPE" == "darwin"* ]]; then
                brew services start mysql 2>/dev/null && echo -e "${GREEN}✓${NC} MySQL已启动（brew）" || \
                echo -e "${YELLOW}  请手动启动MySQL: brew services start mysql${NC}"
            # Linux
            else
                sudo systemctl start mysql 2>/dev/null && echo -e "${GREEN}✓${NC} MySQL已启动（systemd）" || \
                echo -e "${YELLOW}  请手动启动MySQL: sudo systemctl start mysql${NC}"
            fi
        fi
    else
        echo -e "${YELLOW}  未找到MySQL命令行工具${NC}"
        echo -e "${YELLOW}  尝试使用Python连接MySQL...${NC}"

        # 简单的连接测试
        if python3 -c "import pymysql; conn = pymysql.connect(host='$DB_HOST', port=$DB_PORT, user='root', password='password'); conn.close()" 2>/dev/null; then
            echo -e "${GREEN}✓${NC} MySQL可访问"
        else
            echo -e "${RED}⚠${NC} 无法连接MySQL，请确保MySQL已安装并运行"
        fi
    fi

    # 检查数据库是否存在
    if command -v mysql &> /dev/null; then
        DB_EXISTS=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u root -ppassword -e "SHOW DATABASES LIKE '$DB_NAME';" 2>/dev/null | grep -c "$DB_NAME")

        if [ -z "$DB_EXISTS" ]; then
            echo -e "${YELLOW}  数据库不存在，创建数据库...${NC}"
            mysql -h "$DB_HOST" -P "$DB_PORT" -u root -ppassword -e "CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
            echo -e "${GREEN}✓${NC} 数据库已创建: $DB_NAME"
        else
            echo -e "${GREEN}✓${NC} 数据库已存在: $DB_NAME"
        fi
    fi

# SQLite数据库检查（备用）
elif [[ "$DB_TYPE" =~ "sqlite" ]]; then
    DB_PATH=$(echo $DATABASE_URL | grep -o '///.*' | sed 's:///')

    if [ ! -f "$DB_PATH" ]; then
        echo -e "${YELLOW}  SQLite数据库不存在，将自动创建${NC}"
    else
        echo -e "${GREEN}✓${NC} SQLite数据库存在: $DB_PATH"
    fi
fi

# 7. 初始化数据库表结构
echo -e "${YELLOW}[7/7]${NC} 初始化数据库..."

# 检查alembic是否已初始化
if [ -d "alembic/versions" ] && [ "$(ls -A alembic/versions | wc -l)" -gt 0 ]; then
    echo -e "${GREEN}✓${NC} Alembic已初始化"

    # 询问是否升级数据库
    echo -e "${YELLOW}  检测到现有数据库版本，是否升级到最新？[y/N]${NC}"
    read -r -n 1 response

    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}  升级数据库表结构...${NC}"
        alembic upgrade head
        echo -e "${GREEN}✓${NC} 数据库已升级到最新版本"
    fi
else
    echo -e "${YELLOW}  创建数据库表...${NC}"
    alembic upgrade head
    echo -e "${GREEN}✓${NC} 数据库表初始化完成"
fi

# 8. 检查端口占用
echo ""
echo -e "${BLUE}========================================${NC}"
BACKEND_PORT=$(grep -o "PORT=[0-9]*" .env | head -1 | cut -d= -f2)
echo -e "${YELLOW}检查端口占用: $BACKEND_PORT${NC}"

if command -v lsof &> /dev/null; then
    PORT_IN_USE=$(lsof -ti:$BACKEND_PORT 2>/dev/null || echo "")
elif command -v netstat &> /dev/null; then
    PORT_IN_USE=$(netstat -tuln | grep ":$BACKEND_PORT " 2>/dev/null || echo "")
fi

if [ ! -z "$PORT_IN_USE" ]; then
    echo -e "${RED}✗ 端口$BACKEND_PORT已被占用: $PORT_IN_USE${NC}"
    echo -e "${YELLOW}  是否尝试杀掉占用进程？[y/N]${NC}"
    read -r -n 1 response

    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}  杀掉进程...${NC}"
        if command -v lsof &> /dev/null; then
            lsof -ti:$BACKEND_PORT | xargs kill -9 2>/dev/null
        elif command -v netstat &> /dev/null; then
            PIDS=$(netstat -tuln | grep ":$BACKEND_PORT " | awk '{print $4}' | sort -u)
            for PID in $PIDS; do
                kill -9 $PID 2>/dev/null
            done
        fi
        sleep 1
        echo -e "${GREEN}✓${NC} 端口已释放"
    fi
else
    echo -e "${GREEN}✓${NC} 端口$BACKEND_PORT可用"
fi

# 9. 创建必要目录
echo -e "${YELLOW}创建必要目录...${NC}"
mkdir -p logs uploads temp
echo -e "${GREEN}✓${NC} 目录已创建"

# 10. 启动后端服务
echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}  启动后端服务${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 检查日志目录
LOG_FILE="logs/backend_$(date +%Y%m%d_%H%M%S).log"
mkdir -p logs

# 启动uvicorn服务
echo -e "${YELLOW}  启动Uvicorn...${NC}"
echo -e "${GREEN}  服务地址: http://localhost:$BACKEND_PORT${NC}"
echo -e "${GREEN}  API文档: http://localhost:$BACKEND_PORT/docs${NC}"
echo ""
echo -e "${YELLOW}按 Ctrl+C 停止服务${NC}"
echo ""

# 使用uvicorn启动（根据项目类型选择启动方式）
if [ "$POETRY_PROJECT" = true ]; then
    if [ "$PYTHON_PRECOMPILED_MODE" = true ]; then
        echo -e "${YELLOW}  使用venv启动Uvicorn（Python $PYTHON_VERSION兼容模式）${NC}"
        # venv已激活，直接运行
        uvicorn app.main:app \
            --host 0.0.0.0 \
            --port $BACKEND_PORT \
            --reload \
            --log-level info \
            --access-log
    else
        echo -e "${YELLOW}  使用Poetry启动Uvicorn...${NC}"
        poetry run uvicorn app.main:app \
            --host 0.0.0.0 \
            --port $BACKEND_PORT \
            --reload \
            --log-level info \
            --access-log
    fi
else
    echo -e "${YELLOW}  使用venv启动Uvicorn...${NC}"
    uvicorn app.main:app \
        --host 0.0.0.0 \
        --port $BACKEND_PORT \
        --reload \
        --log-level info \
        --access-log \
        --log-config $BACKEND_DIR/alembic.ini
fi

