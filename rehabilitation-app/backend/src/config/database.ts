import { PrismaClient } from '@prisma/client';
import { createClient } from 'redis';
import { config } from './env';
import { logger } from '../utils/logger';

// Prisma客户端
export const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// Redis客户端
export const redis = createClient({
  url: config.redisUrl,
});

// 连接数据库
export async function connectDatabase() {
  try {
    // 连接PostgreSQL/SQLite
    await prisma.$connect();
    logger.info('✅ 数据库连接成功');
    
    // 尝试连接Redis，但不阻塞应用启动
    try {
      await redis.connect();
      logger.info('✅ Redis连接成功');
    } catch (redisError) {
      logger.warn('⚠️ Redis连接失败，应用将在没有缓存的情况下运行:', redisError);
      // 不抛出错误，继续运行
    }
    
  } catch (error) {
    logger.error('❌ 数据库连接失败:', error);
    throw error;
  }
}

// 断开数据库连接
export async function disconnectDatabase() {
  try {
    await prisma.$disconnect();
    logger.info('✅ 数据库连接已断开');
    
    // 如果Redis已连接，则断开
    if (redis.isOpen) {
      await redis.disconnect();
      logger.info('✅ Redis连接已断开');
    }
  } catch (error) {
    logger.error('❌ 断开数据库连接时出错:', error);
  }
}