#!/bin/bash

# 数据库初始化脚本
# 用于自动化设置整个数据库环境

set -e  # 遇到错误立即退出

echo "🚀 开始初始化康复训练APP数据库..."

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker未安装，请先安装Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose未安装，请先安装Docker Compose"
    exit 1
fi

# 进入后端目录
cd "$(dirname "$0")/../backend"

echo "📦 安装依赖包..."
npm install

echo "🐳 启动Docker服务..."
npm run docker:up

echo "⏳ 等待数据库服务启动..."
sleep 15

# 检查数据库连接
echo "🔍 检查数据库连接..."
timeout=60
counter=0

while ! docker exec rehabilitation-postgres pg_isready -U postgres -d rehabilitation_db > /dev/null 2>&1; do
    if [ $counter -ge $timeout ]; then
        echo "❌ 数据库连接超时"
        exit 1
    fi
    echo "等待数据库启动... ($counter/$timeout)"
    sleep 2
    counter=$((counter + 2))
done

echo "✅ 数据库连接成功"

echo "🔧 生成Prisma客户端..."
npm run db:generate

echo "📊 运行数据库迁移..."
npm run db:migrate

echo "🌱 插入种子数据..."
npm run db:seed

echo "🎉 数据库初始化完成！"
echo ""
echo "📋 服务信息:"
echo "  - PostgreSQL: http://localhost:5432"
echo "  - Redis: http://localhost:6379"  
echo "  - pgAdmin: http://localhost:5050"
echo "  - Prisma Studio: npm run db:studio"
echo ""
echo "🔑 登录信息:"
echo "  - 数据库用户: postgres / password"
echo "  - pgAdmin: admin@rehabilitation.com / admin123"
echo "  - 测试用户: test@example.com / 123456"
echo ""
echo "🚀 现在可以启动后端服务: npm run dev"