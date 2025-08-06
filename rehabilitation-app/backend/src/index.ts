import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

import { config } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';

// 路由导入
import authRoutes from './routes/auth';
import exerciseRoutes from './routes/exercises';
import rehabilitationRoutes from './routes/rehabilitation';
import userRoutes from './routes/users';

const app = express();

// Swagger配置
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '康复训练APP API',
      version: '1.0.0',
      description: '颈肩腰腿痛居家康复训练应用API文档',
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: '开发环境',
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // 指向路由文件
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// 中间件配置
app.use(helmet()); // 安全性头部
app.use(compression()); // 响应压缩
app.use(cors({
  origin: config.corsOrigin,
  credentials: true
}));

// 请求限制
const limiter = rateLimit({
  windowMs: config.rateLimitWindow,
  max: config.rateLimitMax,
  message: {
    error: '请求过于频繁，请稍后再试'
  }
});
app.use(limiter);

app.use(morgan('combined', {
  stream: { write: message => logger.info(message.trim()) }
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API文档
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/rehabilitation', rehabilitationRoutes);
app.use('/api/users', userRoutes);

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在',
    path: req.originalUrl
  });
});

// 错误处理
app.use(errorHandler);

// 启动服务器
async function startServer() {
  try {
    await connectDatabase();
    
    const server = app.listen(config.port, () => {
      logger.info(`🚀 服务器运行在端口 ${config.port}`);
      logger.info(`📚 API文档: http://localhost:${config.port}/api-docs`);
      logger.info(`🏥 健康检查: http://localhost:${config.port}/health`);
    });

    // 优雅关闭
    process.on('SIGTERM', async () => {
      logger.info('收到SIGTERM信号，开始优雅关闭...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      logger.info('收到SIGINT信号，开始优雅关闭...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('服务器启动失败:', error);
    process.exit(1);
  }
}

startServer();