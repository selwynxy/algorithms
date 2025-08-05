# 数据库初始化指南

## 快速开始

### 1. 启动数据库服务
```bash
# 在项目根目录执行
cd rehabilitation-app/backend
npm run docker:up
```

这将启动：
- PostgreSQL (端口 5432)
- Redis (端口 6379) 
- pgAdmin (端口 5050)

### 2. 初始化数据库
```bash
# 安装依赖
npm install

# 生成Prisma客户端
npm run db:generate

# 运行数据库迁移
npm run db:migrate

# 插入种子数据
npm run db:seed
```

### 3. 一键完整设置
```bash
# 这个命令会依次执行：启动Docker → 等待数据库就绪 → 迁移 → 种子数据
npm run setup
```

## 数据库管理

### pgAdmin访问
- URL: http://localhost:5050
- 邮箱: admin@rehabilitation.com
- 密码: admin123

### Prisma Studio
```bash
npm run db:studio
```
访问: http://localhost:5555

### 重置数据库
```bash
npm run db:reset
```

## 数据库结构

### 核心表
- `users` - 用户基本信息
- `user_profiles` - 用户档案
- `symptoms` - 症状记录
- `diagnoses` - 诊断信息
- `exercises` - 运动库
- `rehabilitation_plans` - 康复方案
- `rehab_phases` - 康复阶段
- `training_sessions` - 训练记录

### 示例数据
- 8个专业康复运动（腰椎和颈椎）
- 2个完整的康复方案
- 1个测试用户账号

## 连接信息

### PostgreSQL
- 主机: localhost
- 端口: 5432
- 数据库: rehabilitation_db
- 用户名: postgres
- 密码: password

### Redis
- 主机: localhost
- 端口: 6379
- 密码: redispassword

## 故障排除

### 端口冲突
如果端口被占用，修改 `docker/docker-compose.yml` 中的端口映射。

### 数据库连接失败
1. 检查Docker容器是否正常运行: `docker ps`
2. 查看容器日志: `docker logs rehabilitation-postgres`
3. 检查网络连接: `docker network ls`

### 迁移失败
1. 重置数据库: `npm run db:reset`
2. 重新生成客户端: `npm run db:generate`
3. 重新迁移: `npm run db:migrate`