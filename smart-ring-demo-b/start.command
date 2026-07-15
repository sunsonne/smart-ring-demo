#!/bin/bash
# macOS 一键启动脚本
# 首次运行可能被 Gatekeeper 拦,请「右键 → 打开」一次即可

cd "$(dirname "$0")"

echo "==============================="
echo " 智戒健康 · 机构平台 Demo"
echo "==============================="

# 检查 Node
if ! command -v node &> /dev/null; then
  echo "❌ 未检测到 Node.js,请先安装:https://nodejs.org/zh-cn/download/"
  echo "按任意键退出..."
  read -n 1
  exit 1
fi

# 首次安装
if [ ! -d "node_modules" ]; then
  echo "📦 首次启动,正在下载依赖(约 200MB,3-5 分钟)..."
  npm install
fi

# 启动并自动打开浏览器
echo "🚀 启动开发服务器,浏览器将自动打开 http://127.0.0.1:5173"
sleep 2 && open "http://127.0.0.1:5173" &
npm run dev
