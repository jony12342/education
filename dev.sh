#!/bin/bash
#
# 快速启动 - 同时启动后端和前端服务
# 使用方法：./dev.sh
#

set -e # 遇到错误立即退出

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  教育平台 - 快速启动${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 检查脚本
if [ ! -f "./start-backend.sh" ]; then
    echo -e "${RED}✗ start-backend.sh 不存在${NC}"
    exit 1
fi

if [ ! -f "./start-frontend.sh" ]; then
    echo -e "${RED}✗ start-frontend.sh 不存在${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} 启动脚本检查完成"
echo ""

# 询问启动模式
echo -e "${YELLOW}请选择启动模式：${NC}"
echo -e "${YELLOW}1. 完整模式（后端 + 前端）${NC}"
echo -e "${YELLOW}2. 仅后端${NC}"
echo -e "${YELLOW}3. 仅前端${NC}"
echo ""
read -p "> 启动模式 (1/2/3): " mode

case $mode in
    1)
        echo -e "${GREEN}启动完整开发环境...${NC}"
        echo ""
        echo -e "${BLUE}========================================${NC}"
        echo -e "${BLUE}后端服务启动中...${NC}"
        echo -e "${BLUE}========================================${NC}"

        # 后台启动后端
        ./start-backend.sh &
        BACKEND_PID=$!

        # 等待后端启动
        sleep 3

        echo -e "${BLUE}前端服务启动中...${NC}"
        echo -e "${BLUE}========================================${NC}"

        # 启动前端
        ./start-frontend.sh &
        FRONTEND_PID=$!

        echo ""
        echo -e "${GREEN}✓${NC} 完整开发环境已启动！"
        echo ""
        echo -e "${YELLOW}后端进程ID: $BACKEND_PID${NC}"
        echo -e "${YELLOW}前端进程ID: $FRONTEND_PID${NC}"
        echo ""
        echo -e "${BLUE}后端地址: http://localhost:8000${NC}"
        echo -e "${BLUE}前端地址: http://localhost:3000${NC}"
        echo -e "${BLUE}API文档: http://localhost:8000/docs${NC}"
        echo ""
        echo -e "${YELLOW}按 Ctrl+C 停止所有服务${NC}"

        # 等待任意键退出
        wait
        ;;

    2)
        echo -e "${GREEN}仅启动后端服务...${NC}"
        ./start-backend.sh
        ;;

    3)
        echo -e "${GREEN}仅启动前端服务...${NC}"
        ./start-frontend.sh
        ;;

    *)
        echo -e "${RED}✗ 无效选择${NC}"
        exit 1
        ;;
esac