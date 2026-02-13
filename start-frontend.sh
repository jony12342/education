#!/bin/bash
#
# 一键启动前端服务
# 功能：检查环境、安装依赖、启动Vite开发服务器
#

set -e # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  教育平台 - 前端服务一键启动${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 1. 检查Node.js环境
echo -e "${YELLOW}[1/7]${NC} 检查Node.js环境..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ 未找到Node.js，请先安装Node.js${NC}"
    echo ""
    echo "建议安装方式："
    echo "  macOS: brew install node"
    echo "  Ubuntu: sudo apt-get install nodejs npm"
    echo "  Windows: 访问 https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version)
echo -e "${GREEN}✓${NC} Node.js版本: $NODE_VERSION"

# 2. 检查并进入前端目录
echo -e "${YELLOW}[2/7]${NC} 检查前端目录..."
if [ ! -d "$FRONTEND_DIR" ]; then
    echo -e "${RED}✗ 前端目录不存在: $FRONTEND_DIR${NC}"
    exit 1
fi

cd "$FRONTEND_DIR"
echo -e "${GREEN}✓${NC} 当前目录: $(pwd)"

# 3. 检查package.json
echo -e "${YELLOW}[3/7]${NC} 检查package.json..."
if [ ! -f "package.json" ]; then
    echo -e "${RED}✗ package.json不存在${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} package.json存在"

# 4. 检查依赖是否已安装
echo -e "${YELLOW}[4/7]${NC} 检查依赖..."
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}  node_modules不存在，开始安装依赖...${NC}"

    # 检查npm或yarn或pnpm
    if command -v pnpm &> /dev/null; then
        PKG_MANAGER="pnpm"
    elif command -v yarn &> /dev/null; then
        PKG_MANAGER="yarn"
    else
        PKG_MANAGER="npm"
    fi

    echo -e "${BLUE}使用 $PKG_MANAGER 安装依赖...${NC}"
    $PKG_MANAGER install

    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} 依赖安装成功"
    else
        echo -e "${RED}✗${NC} 依赖安装失败"
        exit 1
    fi
else
    echo -e "${GREEN}✓${NC} 依赖已安装，跳过安装步骤"
fi

# 5. 检查端口占用
echo ""
echo -e "${YELLOW}[5/7]${NC} 检查端口占用..."
FRONTEND_PORT=$(grep -o "VITE.*PORT.*=" vite.config.ts 2>/dev/null | head -1 | cut -d= -f2 || echo "3000")

if command -v lsof &> /dev/null; then
    PORT_IN_USE=$(lsof -ti:$FRONTEND_PORT 2>/dev/null || echo "")
elif command -v netstat &> /dev/null; then
    PORT_IN_USE=$(netstat -tuln | grep ":$FRONTEND_PORT " 2>/dev/null || echo "")
fi

if [ ! -z "$PORT_IN_USE" ]; then
    echo -e "${RED}✗ 端口 $FRONTEND_PORT 已被占用: $PORT_IN_USE${NC}"
    echo -e "${YELLOW}是否尝试杀掉占用进程？[y/N]${NC}"
    read -r -p "> " response

    if [[ "$response" =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}  杀掉进程...${NC}"
        if command -v lsof &> /dev/null; then
            PIDS=$(lsof -ti:$FRONTEND_PORT | awk '{print $2}')
            for PID in $PIDS; do
                kill -9 $PID 2>/dev/null
            done
        elif command -v netstat &> /dev/null; then
            PIDS=$(netstat -tuln | grep ":$FRONTEND_PORT" | awk '{print $4}' | sort -u)
            for PID in $PIDS; do
                kill -9 $PID 2>/dev/null
            done
        fi
        sleep 1
        echo -e "${GREEN}✓${NC} 端口已释放"
    else
        echo -e "${YELLOW}请手动释放端口后重试${NC}"
        echo -e "  macOS: lsof -ti:$FRONTEND_PORT"
        echo -e "  Linux: netstat -tuln | grep :$FRONTEND_PORT"
        exit 1
    fi
else
    echo -e "${GREEN}✓${NC} 端口 $FRONTEND_PORT 可用"
fi

# 6. 检查环境变量文件
echo -e "${YELLOW}[6/7]${NC} 检查环境配置..."
if [ ! -f ".env.development" ] && [ ! -f ".env.production" ]; then
    echo -e "${YELLOW}未找到环境变量文件，使用默认配置${NC}"
else
    echo -e "${GREEN}✓${NC} 环境变量文件存在"
fi

# 7. 启动前端开发服务器
echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN} 启动前端开发服务器${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "${YELLOW}开发服务器地址: http://localhost:$FRONTEND_PORT${NC}"
echo -e "${YELLOW}按 Ctrl+C 停止服务${NC}"
echo ""

# 启动Vite开发服务器
npm run dev

