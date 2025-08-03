import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始播种数据...');

  // 创建示例用户
  const hashedPassword = await bcrypt.hash('123456', 12);
  
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      username: '测试用户',
      email: 'test@example.com',
      password: hashedPassword,
      phone: '13800138000',
      gender: 'MALE',
      birthDate: new Date('1990-01-01'),
      height: 175,
      weight: 70,
    },
  });

  // 创建用户档案
  await prisma.userProfile.upsert({
    where: { userId: testUser.id },
    update: {},
    create: {
      userId: testUser.id,
      medicalHistory: ['腰椎间盘突出症', '颈椎病'],
      allergies: [],
      currentMedications: [],
      emergencyContactName: '张三',
      emergencyContactPhone: '13900139000',
      emergencyContactRelationship: '配偶',
    },
  });

  // 创建腰椎相关运动
  const lumbarExercises = [
    {
      name: '猫式伸展',
      description: '四肢着地，像猫一样拱背伸展，有助于放松腰椎',
      category: 'STRETCHING',
      targetMuscles: ['竖脊肌', '背阔肌', '腰方肌'],
      instructions: [
        '双手双膝着地，保持脊柱中立位',
        '缓慢拱起背部，头部向下看',
        '保持动作5-10秒',
        '回到起始位置，重复动作'
      ],
      imageUrls: [
        '/images/exercises/cat-stretch-1.jpg',
        '/images/exercises/cat-stretch-2.jpg'
      ],
      videoUrl: '/videos/exercises/cat-stretch.mp4',
      duration: 30,
      repetitions: 10,
      sets: 3,
      difficulty: 'BEGINNER',
      precautions: ['动作要缓慢', '避免过度用力'],
      contraindications: ['急性腰痛发作期'],
      equipment: ['瑜伽垫']
    },
    {
      name: '膝胸运动',
      description: '仰卧位将膝盖抱向胸部，拉伸腰背肌群',
      category: 'STRETCHING',
      targetMuscles: ['腰大肌', '臀大肌', '梨状肌'],
      instructions: [
        '仰卧在瑜伽垫上，双腿伸直',
        '慢慢将一侧膝盖抱向胸部',
        '保持15-30秒',
        '换另一侧重复动作'
      ],
      imageUrls: [
        '/images/exercises/knee-to-chest-1.jpg',
        '/images/exercises/knee-to-chest-2.jpg'
      ],
      videoUrl: '/videos/exercises/knee-to-chest.mp4',
      duration: 60,
      repetitions: 5,
      sets: 2,
      difficulty: 'BEGINNER',
      precautions: ['动作幅度适中', '不要憋气'],
      contraindications: ['髋关节疾病', '急性腰痛'],
      equipment: ['瑜伽垫']
    },
    {
      name: '桥式运动',
      description: '仰卧抬臀，强化臀部和核心肌群',
      category: 'STRENGTHENING',
      targetMuscles: ['臀大肌', '腘绳肌', '核心肌群'],
      instructions: [
        '仰卧，膝盖弯曲，双脚平放在地上',
        '收紧臀部肌肉，抬起臀部',
        '保持身体呈一条直线',
        '保持5-10秒后缓慢放下'
      ],
      imageUrls: [
        '/images/exercises/bridge-1.jpg',
        '/images/exercises/bridge-2.jpg'
      ],
      videoUrl: '/videos/exercises/bridge.mp4',
      duration: 45,
      repetitions: 15,
      sets: 3,
      difficulty: 'INTERMEDIATE',
      precautions: ['避免过度伸展', '保持呼吸顺畅'],
      contraindications: ['严重腰痛'],
      equipment: ['瑜伽垫']
    },
    {
      name: '死虫运动',
      description: '仰卧位对侧手脚运动，增强核心稳定性',
      category: 'STABILITY',
      targetMuscles: ['腹横肌', '多裂肌', '膈肌'],
      instructions: [
        '仰卧，双臂向上伸直，大腿垂直地面',
        '同时伸出对侧手臂和腿部',
        '保持核心紧张，缓慢回到起始位置',
        '换另一侧重复'
      ],
      imageUrls: [
        '/images/exercises/dead-bug-1.jpg',
        '/images/exercises/dead-bug-2.jpg'
      ],
      videoUrl: '/videos/exercises/dead-bug.mp4',
      duration: 60,
      repetitions: 10,
      sets: 3,
      difficulty: 'INTERMEDIATE',
      precautions: ['保持腰部贴地', '动作要慢'],
      contraindications: ['肩关节损伤'],
      equipment: ['瑜伽垫']
    },
    {
      name: '鸟狗式',
      description: '四足位对侧手脚伸展，改善脊柱稳定性',
      category: 'STABILITY',
      targetMuscles: ['竖脊肌', '臀大肌', '三角肌'],
      instructions: [
        '四肢着地，保持脊柱中立',
        '同时抬起对侧手臂和腿部',
        '保持平衡5-10秒',
        '缓慢放下，换另一侧'
      ],
      imageUrls: [
        '/images/exercises/bird-dog-1.jpg',
        '/images/exercises/bird-dog-2.jpg'
      ],
      videoUrl: '/videos/exercises/bird-dog.mp4',
      duration: 45,
      repetitions: 8,
      sets: 3,
      difficulty: 'INTERMEDIATE',
      precautions: ['避免腰部下沉', '保持稳定'],
      contraindications: ['急性腰痛', '膝关节疾病'],
      equipment: ['瑜伽垫']
    }
  ];

  // 创建颈椎相关运动
  const cervicalExercises = [
    {
      name: '颈部伸展',
      description: '温和的颈部侧向伸展，缓解颈部紧张',
      category: 'STRETCHING',
      targetMuscles: ['胸锁乳突肌', '斜角肌', '上斜方肌'],
      instructions: [
        '坐直或站立，保持肩膀放松',
        '缓慢将头部向一侧倾斜',
        '感受到颈部另一侧的拉伸',
        '保持15-30秒，换另一侧'
      ],
      imageUrls: [
        '/images/exercises/neck-stretch-1.jpg',
        '/images/exercises/neck-stretch-2.jpg'
      ],
      videoUrl: '/videos/exercises/neck-stretch.mp4',
      duration: 60,
      repetitions: 3,
      sets: 2,
      difficulty: 'BEGINNER',
      precautions: ['动作要轻柔', '不要用手用力'],
      contraindications: ['急性颈椎扭伤', '颈椎骨折'],
      equipment: []
    },
    {
      name: '颈部等长收缩',
      description: '手部施加阻力，颈部肌肉等长收缩训练',
      category: 'STRENGTHENING',
      targetMuscles: ['深层颈屈肌', '颈伸肌'],
      instructions: [
        '手掌放在前额，颈部前屈对抗手掌阻力',
        '保持5-10秒，不产生动作',
        '手掌放在后脑勺，颈部后伸对抗阻力',
        '左右侧也重复相同动作'
      ],
      imageUrls: [
        '/images/exercises/neck-isometric-1.jpg',
        '/images/exercises/neck-isometric-2.jpg'
      ],
      videoUrl: '/videos/exercises/neck-isometric.mp4',
      duration: 30,
      repetitions: 6,
      sets: 2,
      difficulty: 'BEGINNER',
      precautions: ['阻力要适中', '不要憋气'],
      contraindications: ['颈椎严重退变'],
      equipment: []
    },
    {
      name: '肩胛骨回缩',
      description: '向后挤压肩胛骨，改善上交叉综合征',
      category: 'STRENGTHENING',
      targetMuscles: ['菱形肌', '中斜方肌', '下斜方肌'],
      instructions: [
        '坐直，双臂自然下垂',
        '想象要将肩胛骨向脊柱中线挤压',
        '保持5-10秒',
        '放松，重复动作'
      ],
      imageUrls: [
        '/images/exercises/scapular-retraction-1.jpg',
        '/images/exercises/scapular-retraction-2.jpg'
      ],
      videoUrl: '/videos/exercises/scapular-retraction.mp4',
      duration: 30,
      repetitions: 12,
      sets: 3,
      difficulty: 'BEGINNER',
      precautions: ['不要耸肩', '动作要有控制'],
      contraindications: ['肩关节损伤'],
      equipment: []
    }
  ];

  // 插入运动数据
  const createdExercises = [];
  
  for (const exercise of [...lumbarExercises, ...cervicalExercises]) {
    const created = await prisma.exercise.create({
      data: exercise
    });
    createdExercises.push(created);
  }

  // 为腰椎间盘突出创建康复方案
  const lumbarPlan = await prisma.rehabilitationPlan.create({
    data: {
      userId: testUser.id,
      title: '腰椎间盘突出康复方案',
      description: '专为腰椎间盘突出患者设计的渐进式康复训练计划，分为急性期、亚急性期和恢复期三个阶段。',
      targetConditions: ['腰椎间盘突出', '腰痛', '坐骨神经痛'],
      totalDuration: 84, // 12周
      frequency: '每日1-2次',
      createdBy: '系统推荐',
      phases: {
        create: [
          {
            name: '急性期（1-2周）',
            description: '以疼痛缓解和炎症控制为主，主要进行轻柔的伸展运动',
            phaseNumber: 1,
            duration: 14,
            goals: ['减轻疼痛', '减少炎症', '维持基本活动度'],
            exercises: {
              create: [
                {
                  exerciseId: createdExercises.find(e => e.name === '猫式伸展')!.id,
                  repetitions: 8,
                  sets: 2,
                  restBetweenSets: 60
                },
                {
                  exerciseId: createdExercises.find(e => e.name === '膝胸运动')!.id,
                  repetitions: 5,
                  sets: 2,
                  restBetweenSets: 30
                }
              ]
            }
          },
          {
            name: '亚急性期（3-6周）',
            description: '疼痛明显缓解后，逐步加强核心稳定性训练',
            phaseNumber: 2,
            duration: 28,
            goals: ['恢复活动度', '增强核心稳定性', '预防复发'],
            exercises: {
              create: [
                {
                  exerciseId: createdExercises.find(e => e.name === '桥式运动')!.id,
                  repetitions: 12,
                  sets: 3,
                  restBetweenSets: 60
                },
                {
                  exerciseId: createdExercises.find(e => e.name === '死虫运动')!.id,
                  repetitions: 8,
                  sets: 3,
                  restBetweenSets: 45
                },
                {
                  exerciseId: createdExercises.find(e => e.name === '猫式伸展')!.id,
                  repetitions: 10,
                  sets: 2,
                  restBetweenSets: 30
                }
              ]
            }
          },
          {
            name: '恢复期（7-12周）',
            description: '进一步强化训练，恢复正常功能活动',
            phaseNumber: 3,
            duration: 42,
            goals: ['完全恢复功能', '预防再次损伤', '建立运动习惯'],
            exercises: {
              create: [
                {
                  exerciseId: createdExercises.find(e => e.name === '鸟狗式')!.id,
                  repetitions: 10,
                  sets: 3,
                  restBetweenSets: 45
                },
                {
                  exerciseId: createdExercises.find(e => e.name === '桥式运动')!.id,
                  repetitions: 15,
                  sets: 3,
                  restBetweenSets: 60
                },
                {
                  exerciseId: createdExercises.find(e => e.name === '死虫运动')!.id,
                  repetitions: 12,
                  sets: 3,
                  restBetweenSets: 45
                }
              ]
            }
          }
        ]
      }
    }
  });

  // 为颈椎病创建康复方案
  const cervicalPlan = await prisma.rehabilitationPlan.create({
    data: {
      userId: testUser.id,
      title: '颈椎病康复方案',
      description: '针对颈椎病患者的综合康复训练，包括颈部伸展、肌力训练和姿势矫正。',
      targetConditions: ['颈椎病', '颈部疼痛', '头痛', '上肢麻木'],
      totalDuration: 56, // 8周
      frequency: '每日2-3次',
      createdBy: '系统推荐',
      phases: {
        create: [
          {
            name: '初期训练（1-2周）',
            description: '以基础伸展和放松为主',
            phaseNumber: 1,
            duration: 14,
            goals: ['缓解颈部紧张', '改善活动度', '减轻疼痛'],
            exercises: {
              create: [
                {
                  exerciseId: createdExercises.find(e => e.name === '颈部伸展')!.id,
                  repetitions: 3,
                  sets: 3,
                  restBetweenSets: 30
                }
              ]
            }
          },
          {
            name: '强化训练（3-8周）',
            description: '加强颈部肌力和上背部肌群训练',
            phaseNumber: 2,
            duration: 42,
            goals: ['增强颈部稳定性', '改善姿势', '预防复发'],
            exercises: {
              create: [
                {
                  exerciseId: createdExercises.find(e => e.name === '颈部等长收缩')!.id,
                  repetitions: 6,
                  sets: 3,
                  restBetweenSets: 30
                },
                {
                  exerciseId: createdExercises.find(e => e.name === '肩胛骨回缩')!.id,
                  repetitions: 12,
                  sets: 3,
                  restBetweenSets: 30
                },
                {
                  exerciseId: createdExercises.find(e => e.name === '颈部伸展')!.id,
                  repetitions: 3,
                  sets: 2,
                  restBetweenSets: 30
                }
              ]
            }
          }
        ]
      }
    }
  });

  // 创建示例症状记录
  await prisma.symptom.create({
    data: {
      userId: testUser.id,
      bodyPart: 'LUMBAR_SPINE',
      painLevel: 6,
      painType: 'DULL',
      duration: '3个月',
      triggers: ['久坐', '弯腰', '咳嗽'],
      description: '腰部持续性钝痛，晨起时加重，活动后稍缓解'
    }
  });

  // 创建示例诊断
  await prisma.diagnosis.create({
    data: {
      userId: testUser.id,
      primaryDiagnosis: '腰椎间盘突出症（L4-L5）',
      secondaryDiagnoses: ['腰肌劳损'],
      icdCode: 'M51.2',
      severity: 'MODERATE',
      diagnosisDate: new Date('2024-01-15'),
      physician: '张医生',
      notes: 'MRI显示L4-L5椎间盘向后外侧突出，压迫神经根'
    }
  });

  console.log('✅ 数据播种完成');
  console.log(`创建了 ${createdExercises.length} 个运动`);
  console.log(`创建了 2 个康复方案`);
  console.log(`创建了用户: ${testUser.email}`);
}

main()
  .catch((e) => {
    console.error('❌ 数据播种失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });