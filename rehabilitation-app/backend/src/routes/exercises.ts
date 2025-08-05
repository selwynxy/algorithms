import express from 'express';
import { prisma } from '../config/database';
import { createError } from '../middleware/errorHandler';

const router = express.Router();

/**
 * @swagger
 * /api/exercises:
 *   get:
 *     summary: 获取运动列表
 *     description: 根据查询条件获取运动列表
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [STRETCHING, STRENGTHENING, MOBILITY, STABILITY, COORDINATION, CARDIO, RELAXATION]
 *         description: 运动类别
 *       - in: query
 *         name: difficulty
 *         schema:
 *           type: string
 *           enum: [BEGINNER, INTERMEDIATE, ADVANCED]
 *         description: 难度等级
 *       - in: query
 *         name: bodyPart
 *         schema:
 *           type: string
 *         description: 身体部位
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 关键词搜索
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: 页码
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: 每页数量
 *     responses:
 *       200:
 *         description: 成功获取运动列表
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Exercise'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 */
router.get('/', async (req, res, next) => {
  try {
    const {
      category,
      difficulty,
      bodyPart,
      keyword,
      page = 1,
      limit = 20
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // 构建查询条件
    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (keyword) {
      where.OR = [
        { name: { contains: keyword as string } },
        { description: { contains: keyword as string } }
      ];
    }

    // 获取总数
    const total = await prisma.exercise.count({ where });

    // 获取数据，并解析JSON字段
    const exercises = await prisma.exercise.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' }
    });

    // 解析JSON字段
    const formattedExercises = exercises.map(exercise => ({
      ...exercise,
      targetMuscles: JSON.parse(exercise.targetMuscles),
      instructions: JSON.parse(exercise.instructions),
      imageUrls: JSON.parse(exercise.imageUrls),
      precautions: JSON.parse(exercise.precautions),
      contraindications: JSON.parse(exercise.contraindications),
      equipment: JSON.parse(exercise.equipment)
    }));

    res.json({
      success: true,
      data: formattedExercises,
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
 * /api/exercises/{id}:
 *   get:
 *     summary: 获取单个运动详情
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 运动ID
 *     responses:
 *       200:
 *         description: 成功获取运动详情
 *       404:
 *         description: 运动不存在
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const exercise = await prisma.exercise.findUnique({
      where: { id }
    });

    if (!exercise) {
      throw createError('运动不存在', 404);
    }

    // 解析JSON字段
    const formattedExercise = {
      ...exercise,
      targetMuscles: JSON.parse(exercise.targetMuscles),
      instructions: JSON.parse(exercise.instructions),
      imageUrls: JSON.parse(exercise.imageUrls),
      precautions: JSON.parse(exercise.precautions),
      contraindications: JSON.parse(exercise.contraindications),
      equipment: JSON.parse(exercise.equipment)
    };

    res.json({
      success: true,
      data: formattedExercise,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/exercises/search/by-diagnosis:
 *   post:
 *     summary: 根据诊断推荐运动
 *     description: 根据用户的诊断信息推荐适合的运动
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               diagnosis:
 *                 type: string
 *                 description: 诊断名称
 *               severity:
 *                 type: string
 *                 enum: [MILD, MODERATE, SEVERE]
 *                 description: 严重程度
 *               bodyPart:
 *                 type: string
 *                 description: 主要影响部位
 *             required:
 *               - diagnosis
 *     responses:
 *       200:
 *         description: 成功获取推荐运动
 */
router.post('/search/by-diagnosis', async (req, res, next) => {
  try {
    const { diagnosis, severity = 'MODERATE', bodyPart } = req.body;

    if (!diagnosis) {
      throw createError('诊断信息不能为空', 400);
    }

    // 根据诊断推荐运动的简单逻辑
    let recommendedExercises = [];

    // 腰椎相关疾病
    if (diagnosis.includes('腰椎') || diagnosis.includes('腰痛') || diagnosis.includes('坐骨神经')) {
      const lumbarExercises = await prisma.exercise.findMany({
        where: {
          OR: [
            { name: { contains: '桥式' } },
            { name: { contains: '猫式' } },
            { name: { contains: '膝胸' } },
            { name: { contains: '死虫' } },
            { name: { contains: '鸟狗' } },
            { name: { contains: '平板' } }
          ],
          difficulty: severity === 'SEVERE' ? 'BEGINNER' : 
                     severity === 'MILD' ? { in: ['BEGINNER', 'INTERMEDIATE'] } : 
                     'BEGINNER'
        },
        take: 10
      });
      recommendedExercises = lumbarExercises;
    }
    
    // 颈椎相关疾病
    else if (diagnosis.includes('颈椎') || diagnosis.includes('颈部') || diagnosis.includes('头痛')) {
      const cervicalExercises = await prisma.exercise.findMany({
        where: {
          OR: [
            { name: { contains: '颈部' } },
            { name: { contains: '肩胛骨' } }
          ],
          difficulty: 'BEGINNER' // 颈椎训练通常从初级开始
        },
        take: 10
      });
      recommendedExercises = cervicalExercises;
    }
    
    // 默认推荐一些基础运动
    else {
      recommendedExercises = await prisma.exercise.findMany({
        where: {
          difficulty: 'BEGINNER',
          category: { in: ['STRETCHING', 'MOBILITY'] }
        },
        take: 8
      });
    }

    // 解析JSON字段
    const formattedExercises = recommendedExercises.map(exercise => ({
      ...exercise,
      targetMuscles: JSON.parse(exercise.targetMuscles),
      instructions: JSON.parse(exercise.instructions),
      imageUrls: JSON.parse(exercise.imageUrls),
      precautions: JSON.parse(exercise.precautions),
      contraindications: JSON.parse(exercise.contraindications),
      equipment: JSON.parse(exercise.equipment)
    }));

    res.json({
      success: true,
      data: formattedExercises,
      message: `为"${diagnosis}"推荐了 ${formattedExercises.length} 个运动`,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    next(error);
  }
});

export default router;