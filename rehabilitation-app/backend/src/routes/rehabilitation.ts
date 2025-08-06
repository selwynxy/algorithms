import express from 'express';
import { prisma } from '../config/database';
import { createError } from '../middleware/errorHandler';

const router = express.Router();

/**
 * @swagger
 * /api/rehabilitation/plans:
 *   get:
 *     summary: 获取康复方案列表
 *     description: 根据诊断或条件查询康复方案
 *     parameters:
 *       - in: query
 *         name: diagnosis
 *         schema:
 *           type: string
 *         description: 诊断关键词
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: 页码
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: 每页数量
 *     responses:
 *       200:
 *         description: 成功获取康复方案列表
 */
router.get('/plans', async (req, res, next) => {
  try {
    const { diagnosis, page = 1, limit = 10 } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (diagnosis) {
      where.OR = [
        { title: { contains: diagnosis as string, mode: 'insensitive' } },
        { description: { contains: diagnosis as string, mode: 'insensitive' } },
        { targetConditions: { has: diagnosis as string } }
      ];
    }

    const total = await prisma.rehabilitationPlan.count({ where });

    const plans = await prisma.rehabilitationPlan.findMany({
      where,
      include: {
        phases: {
          include: {
            exercises: {
              include: {
                exercise: true
              }
            }
          }
        }
      },
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: plans,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/rehabilitation/plans/{id}:
 *   get:
 *     summary: 获取康复方案详情
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 方案ID
 *     responses:
 *       200:
 *         description: 成功获取方案详情
 *       404:
 *         description: 方案不存在
 */
router.get('/plans/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const plan = await prisma.rehabilitationPlan.findUnique({
      where: { id },
      include: {
        phases: {
          include: {
            exercises: {
              include: {
                exercise: true
              }
            }
          },
          orderBy: { phaseNumber: 'asc' }
        }
      }
    });

    if (!plan) {
      throw createError('康复方案不存在', 404);
    }

    res.json({
      success: true,
      data: plan,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    next(error);
  }
});

export default router;