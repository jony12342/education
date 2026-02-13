#!/bin/bash
#
# 一键关闭所有服务
# 功能：停止后端和前端服务、释放端口
#

set -e # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}教育平台 - 停止所有服务${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 获取项目根目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

echo -e "${GREEN}项目目录: $PROJECT_ROOT${NC}"
echo ""

# ==========================================
# 1. 停止前端服务
# ==========================================
echo -e "${YELLOW}[1/3]${NC} 停止前端服务..."

FRONTEND_PIDS=$(lsof -ti:3000 2>/dev/null | awk '{print $2}')
if [ ! -z "$FRONTEND_PIDS" ]; then
    echo -e "${GREEN}发现前端进程，正在停止...${NC}"
    kill -15 $FRONTEND_PIDS 2>/dev/null
    sleep 1

    # 强制杀死
    FRONTEND_PIDS=$(lsof -ti:3000 2>/dev/null | awk '{print $2}')
    if [ ! -z "$FRONTEND_PIDS" ]; then
        echo -e "${YELLOW}强制停止前端进程...${NC}"
        kill -9 $FRONTEND_PIDS 2>/dev/null
    fi

    echo -e "${GREEN}✓${NC} 前端服务已停止"
else
    echo -e "${YELLOW}未发现前端服务运行${NC}"
fi

# ==========================================
# 2. 停止后端服务
# ==========================================
echo ""
echo -e "${YELLOW}[2/3]${NC} 停止后端服务..."

# 查找后端进程（可能是uvicorn或python）
BACKEND_PIDS=$(lsof -ti:8000 2>/dev/null | awk '{print $2}')

if [ ! -z "$BACKEND_PIDS" ]; then
    echo -e "${GREEN}发现后端进程，正在停止...${NC}"
    kill -15 $BACKEND_PIDS 2>/dev/null
    sleep 1

    # 强制杀死
    BACKEND_PIDS=$(lsof -ti:8000 2>/dev/null | awk '{print $2}')
    if [ ! -z "$BACKEND_PIDS" ]; then
        echo -e "${YELLOW}强制停止后端进程...${NC}"
        kill -9 $BACKEND_PIDS 2>/dev/null
    fi

    echo -e "${GREEN}✓${NC} 后端服务已停止"
else
    echo -e "${YELLOW}未发现后端服务运行${NC}"
fi

# ==========================================
# 3. 清理可能的僵尸进程
# ==========================================
echo ""
echo -e "${YELLOW}[3/3]${NC} 清理僵尸进程..."

# 清理3000端口相关的僵尸进程
ZOMBIE_PIDS=$(lsof -ti:3000 2>/dev/null | awk '{print $2}' | xargs ps -p 2>/dev/null | grep -v grep | grep defunct | awk '{print $1}')

if [ ! -z "$ZOMBIE_PIDS" ]; then
    echo -e "${YELLOW}发现僵尸进程，清理中...${NC}"
    echo "$ZOMBIE_PIDS" | xargs kill -9 2>/dev/null
    echo -e "${GREEN}✓${NC} 僵尸进程已清理"
else
    echo -e "${GREEN}✓${NC} 未发现僵尸进程"
fi

# ==========================================
# 4. 检查端口状态
# ==========================================
echo ""
echo -e "${YELLOW}[4/4]${NC} 检查端口状态..."

check_port() {
    local port=$1
    local service_name=$2

    if lsof -Pi :$port >/dev/null 2>&1; then
        echo -e "${RED}✗${NC} 端口 $port ($service_name) 仍被占用"
        return 1
    else
        echo -e "${GREEN}✓${NC} 端口 $port ($service_name) 已释放"
        return 0
    fi
}

ALL_PORTS_CLEAR=true
check_port 3000 "前端" || ALL_PORTS_CLEAR=false
check_port 8000 "后端" || ALL_PORTS_CLEAR=false

if [ "$ALL_PORTS_CLEAR" = true ]; then
    echo -e "${GREEN}所有端口已释放${NC}"
else
    echo -e "${YELLOW}部分端口仍被占用，请手动检查${NC}"
fi

# ==========================================
# 5. 清理临时文件（可选）
# ==========================================
echo ""
echo -e "${YELLOW}是否清理日志和缓存？[y/N]${NC}"
read -r -p "> " response

if [[ "$response" =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}清理临时文件...${NC}"

    # 清理Python缓存
    find "$PROJECT_ROOT/backend" -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null
    find "$PROJECT_ROOT/backend" -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null
    find "$PROJECT_ROOT/backend" -type d -name "*.pyc" -delete 2>/dev/null

    # 清理前端缓存
    rm -rf "$PROJECT_ROOT/frontend/node_modules/.vite" 2>/dev/null
    rm -rf "$PROJECT_ROOT/frontend/dist" 2>/dev/null

    echo -e "${GREEN}✓${NC} 临时文件已清理"
fi

# ==========================================
# 最终报告
# ==========================================
echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}        停止完成${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "${GREEN}所有服务已停止！${NC}"
echo ""
echo -e "${YELLOW}如需重新启动，请运行：${NC}"
echo -e "${BLUE}  ./start-backend.sh    ${NC}(后端)"
echo -e "${BLUE}  ./start-frontend.sh   ${NC}(前端)"
echo ""

