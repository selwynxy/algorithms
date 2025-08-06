import express from 'express';

const router = express.Router();

// 认证相关路由将在后续实现
router.get('/health', (req, res) => {
  res.json({ message: 'Auth service is running' });
});

export default router;