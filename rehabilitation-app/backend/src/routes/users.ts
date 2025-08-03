import express from 'express';

const router = express.Router();

// 用户相关路由将在后续实现
router.get('/health', (req, res) => {
  res.json({ message: 'User service is running' });
});

export default router;