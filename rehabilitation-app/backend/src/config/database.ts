import { PrismaClient } from '@prisma/client';
import { createClient } from 'redis';

// PostgreSQL数据库连接
export const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// Redis缓存连接
export const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

// 数据库连接初始化
export const connectDatabase = async () => {
  try {
    await prisma.$connect();
    console.log('✅ PostgreSQL数据库连接成功');
    
    await redis.connect();
    console.log('✅ Redis缓存连接成功');
  } catch (error) {
    console.error('❌ 数据库连接失败:', error);
    process.exit(1);
  }
};

// 优雅关闭数据库连接
export const disconnectDatabase = async () => {
  try {
    await prisma.$disconnect();
    await redis.disconnect();
    console.log('✅ 数据库连接已关闭');
  } catch (error) {
    console.error('❌ 数据库关闭失败:', error);
  }
};