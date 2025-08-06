import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始播种数据...');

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

  console.log('✅ 创建测试用户:', testUser.email);

  // 创建用户档案
  await prisma.userProfile.upsert({
    where: { userId: testUser.id },
    update: {},
    create: {
      userId: testUser.id,
      medicalHistory: JSON.stringify(['腰椎间盘突出症', '颈椎病']),
      allergies: JSON.stringify([]),
      currentMedications: JSON.stringify([]),
      emergencyContactName: '张三',
      emergencyContactPhone: '13900139000',
      emergencyContactRelationship: '配偶',
    },
  });

  // 创建多媒体资源
  const mediaResources = [
    {
      type: 'VIDEO',
      title: '猫式伸展动作演示',
      description: '专业康复师演示猫式伸展的正确动作',
      url: '/videos/exercises/cat-stretch.mp4',
      thumbnailUrl: '/images/exercises/cat-stretch-thumb.jpg',
      duration: 45,
      fileSize: 8500000,
      format: 'mp4',
      tags: JSON.stringify(['腰椎', '拉伸', '初级'])
    },
    {
      type: 'VIDEO',
      title: '桥式运动详细指导',
      description: '桥式运动的动作要领和注意事项',
      url: '/videos/exercises/bridge.mp4',
      thumbnailUrl: '/images/exercises/bridge-thumb.jpg',
      duration: 60,
      fileSize: 12000000,
      format: 'mp4',
      tags: JSON.stringify(['腰椎', '力量', '中级'])
    },
    {
      type: 'IMAGE',
      title: '颈部伸展图解',
      description: '颈部伸展运动的分步图解',
      url: '/images/exercises/neck-stretch-guide.jpg',
      fileSize: 350000,
      format: 'jpg',
      tags: JSON.stringify(['颈椎', '拉伸', '图解'])
    }
  ];

  const createdMedia = [];
  for (const media of mediaResources) {
    const created = await prisma.mediaResource.create({
      data: media
    });
    createdMedia.push(created);
  }

  console.log('✅ 创建多媒体资源:', createdMedia.length, '个');

  // 创建腰椎相关运动
  const lumbarExercises = [
    {
      name: '猫式伸展',
      description: '四肢着地，像猫一样拱背伸展，有助于放松腰椎，缓解下背部紧张',
      category: 'STRETCHING',
      targetMuscles: JSON.stringify(['竖脊肌', '背阔肌', '腰方肌', '多裂肌']),
      instructions: JSON.stringify([
        '双手双膝着地，手掌位于肩膀正下方，膝盖位于髋关节正下方',
        '保持脊柱中立位，收紧腹部核心肌群',
        '缓慢拱起背部，头部向下看，像猫一样弓背',
        '保持动作5-10秒，感受背部的拉伸',
        '缓慢回到起始位置，重复动作',
        '整个过程保持呼吸顺畅，不要憋气'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/cat-stretch-1.jpg',
        '/images/exercises/cat-stretch-2.jpg',
        '/images/exercises/cat-stretch-3.jpg'
      ]),
      videoUrl: '/videos/exercises/cat-stretch.mp4',
      duration: 30,
      repetitions: 10,
      sets: 3,
      difficulty: 'BEGINNER',
      precautions: JSON.stringify(['动作要缓慢', '避免过度用力', '如有急性疼痛立即停止']),
      contraindications: JSON.stringify(['急性腰痛发作期', '脊柱骨折', '严重椎管狭窄']),
      equipment: JSON.stringify(['瑜伽垫'])
    },
    {
      name: '膝胸运动',
      description: '仰卧位将膝盖抱向胸部，拉伸腰背肌群，减轻椎间盘压力',
      category: 'STRETCHING',
      targetMuscles: JSON.stringify(['腰大肌', '臀大肌', '梨状肌', '腘绳肌']),
      instructions: JSON.stringify([
        '仰卧在瑜伽垫上，双腿伸直，双臂自然放在身体两侧',
        '慢慢将一侧膝盖弯曲，双手抱住膝盖',
        '轻柔地将膝盖拉向胸部，感受臀部和下背部的拉伸',
        '保持15-30秒，深呼吸放松',
        '缓慢放下腿部，换另一侧重复',
        '最后可以双膝同时抱向胸部'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/knee-to-chest-1.jpg',
        '/images/exercises/knee-to-chest-2.jpg',
        '/images/exercises/knee-to-chest-single.jpg'
      ]),
      videoUrl: '/videos/exercises/knee-to-chest.mp4',
      duration: 60,
      repetitions: 5,
      sets: 2,
      difficulty: 'BEGINNER',
      precautions: JSON.stringify(['动作幅度适中', '不要憋气', '避免突然用力']),
      contraindications: JSON.stringify(['髋关节疾病', '急性腰痛', '腹部手术后']),
      equipment: JSON.stringify(['瑜伽垫'])
    },
    {
      name: '桥式运动',
      description: '仰卧抬臀，强化臀部和核心肌群，改善腰椎稳定性',
      category: 'STRENGTHENING',
      targetMuscles: JSON.stringify(['臀大肌', '腘绳肌', '核心肌群', '竖脊肌']),
      instructions: JSON.stringify([
        '仰卧，膝盖弯曲约90度，双脚平放在地上，与髋同宽',
        '双臂放在身体两侧，掌心向下',
        '收紧臀部肌肉和腹部核心',
        '缓慢抬起臀部，使身体从膝盖到肩膀呈一条直线',
        '保持5-10秒，注意不要过度伸展腰部',
        '缓慢放下臀部，轻触地面后再次抬起'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/bridge-1.jpg',
        '/images/exercises/bridge-2.jpg',
        '/images/exercises/bridge-variation.jpg'
      ]),
      videoUrl: '/videos/exercises/bridge.mp4',
      duration: 45,
      repetitions: 15,
      sets: 3,
      difficulty: 'INTERMEDIATE',
      precautions: JSON.stringify(['避免过度伸展', '保持呼吸顺畅', '动作要有控制']),
      contraindications: JSON.stringify(['严重腰痛', '膝关节损伤']),
      equipment: JSON.stringify(['瑜伽垫'])
    },
    {
      name: '死虫运动',
      description: '仰卧位对侧手脚运动，增强核心稳定性，改善身体协调性',
      category: 'STABILITY',
      targetMuscles: JSON.stringify(['腹横肌', '多裂肌', '膈肌', '盆底肌']),
      instructions: JSON.stringify([
        '仰卧，双臂向上伸直，大腿垂直地面，小腿平行地面',
        '保持腰部贴紧地面，收紧核心肌群',
        '同时伸出对侧手臂和腿部（右手左腿或左手右腿）',
        '手臂向头部方向伸展，腿部伸直向前',
        '保持核心紧张，缓慢回到起始位置',
        '换另一侧重复，保持动作的控制和稳定'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/dead-bug-1.jpg',
        '/images/exercises/dead-bug-2.jpg',
        '/images/exercises/dead-bug-progression.jpg'
      ]),
      videoUrl: '/videos/exercises/dead-bug.mp4',
      duration: 60,
      repetitions: 10,
      sets: 3,
      difficulty: 'INTERMEDIATE',
      precautions: JSON.stringify(['保持腰部贴地', '动作要慢', '维持呼吸节奏']),
      contraindications: JSON.stringify(['肩关节损伤', '严重腰椎不稳']),
      equipment: JSON.stringify(['瑜伽垫'])
    },
    {
      name: '鸟狗式',
      description: '四足位对侧手脚伸展，改善脊柱稳定性和平衡能力',
      category: 'STABILITY',
      targetMuscles: JSON.stringify(['竖脊肌', '臀大肌', '三角肌', '核心肌群']),
      instructions: JSON.stringify([
        '四肢着地，手掌在肩膀正下方，膝盖在髋关节正下方',
        '保持脊柱中立位，收紧腹部',
        '同时抬起对侧手臂和腿部（右手左腿或左手右腿）',
        '手臂向前伸展，腿部向后伸展，与躯干保持一条直线',
        '保持平衡5-10秒，感受全身的稳定',
        '缓慢放下，换另一侧重复'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/bird-dog-1.jpg',
        '/images/exercises/bird-dog-2.jpg',
        '/images/exercises/bird-dog-balance.jpg'
      ]),
      videoUrl: '/videos/exercises/bird-dog.mp4',
      duration: 45,
      repetitions: 8,
      sets: 3,
      difficulty: 'INTERMEDIATE',
      precautions: JSON.stringify(['避免腰部下沉', '保持稳定', '不要急于求成']),
      contraindications: JSON.stringify(['急性腰痛', '膝关节疾病', '腕关节损伤']),
      equipment: JSON.stringify(['瑜伽垫'])
    },
    {
      name: '平板支撑',
      description: '静态核心训练，全面强化腹部、背部和肩部肌群',
      category: 'STRENGTHENING',
      targetMuscles: JSON.stringify(['腹直肌', '腹横肌', '竖脊肌', '三角肌']),
      instructions: JSON.stringify([
        '俯卧，用前臂和脚尖支撑身体',
        '前臂平行放置，肘关节在肩膀正下方',
        '身体保持一条直线，从头到脚跟',
        '收紧腹部核心，不要塌腰或撅臀',
        '保持正常呼吸，维持指定时间',
        '初学者可以从膝盖着地开始'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/plank-standard.jpg',
        '/images/exercises/plank-knee.jpg',
        '/images/exercises/plank-form.jpg'
      ]),
      videoUrl: '/videos/exercises/plank.mp4',
      duration: 30,
      repetitions: 1,
      sets: 3,
      difficulty: 'INTERMEDIATE',
      precautions: JSON.stringify(['保持正确姿势', '不要憋气', '循序渐进增加时间']),
      contraindications: JSON.stringify(['腕关节损伤', '肩关节损伤', '严重高血压']),
      equipment: JSON.stringify(['瑜伽垫'])
    }
  ];

  // 创建颈椎相关运动
  const cervicalExercises = [
    {
      name: '颈部侧向伸展',
      description: '温和的颈部侧向伸展，缓解颈部紧张和僵硬',
      category: 'STRETCHING',
      targetMuscles: JSON.stringify(['胸锁乳突肌', '斜角肌', '上斜方肌', '提肩胛肌']),
      instructions: JSON.stringify([
        '坐直或站立，保持肩膀放松下沉',
        '缓慢将头部向一侧倾斜，耳朵靠近肩膀',
        '用同侧手轻轻辅助，增加拉伸感',
        '感受到颈部另一侧的温和拉伸',
        '保持15-30秒，深呼吸放松',
        '缓慢回到中立位，换另一侧重复'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/neck-side-stretch-1.jpg',
        '/images/exercises/neck-side-stretch-2.jpg',
        '/images/exercises/neck-stretch-sitting.jpg'
      ]),
      videoUrl: '/videos/exercises/neck-side-stretch.mp4',
      duration: 60,
      repetitions: 3,
      sets: 2,
      difficulty: 'BEGINNER',
      precautions: JSON.stringify(['动作要轻柔', '不要用手用力', '避免快速转动']),
      contraindications: JSON.stringify(['急性颈椎扭伤', '颈椎骨折', '严重椎动脉供血不足']),
      equipment: JSON.stringify([])
    },
    {
      name: '颈部前后伸展',
      description: '颈部前屈和后伸运动，改善颈椎活动度',
      category: 'MOBILITY',
      targetMuscles: JSON.stringify(['深层颈屈肌', '颈伸肌', '枕下肌群']),
      instructions: JSON.stringify([
        '坐直，保持肩膀稳定',
        '缓慢低头，下巴向胸部靠近',
        '感受颈部后方的拉伸，保持10-15秒',
        '缓慢抬头回到中立位',
        '轻柔地向后仰头，但不要过度',
        '保持5-10秒，回到中立位'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/neck-flexion.jpg',
        '/images/exercises/neck-extension.jpg',
        '/images/exercises/neck-neutral.jpg'
      ]),
      videoUrl: '/videos/exercises/neck-flexion-extension.mp4',
      duration: 45,
      repetitions: 5,
      sets: 2,
      difficulty: 'BEGINNER',
      precautions: JSON.stringify(['动作幅度适中', '避免强迫性动作', '如有眩晕立即停止']),
      contraindications: JSON.stringify(['颈椎不稳', '椎动脉型颈椎病']),
      equipment: JSON.stringify([])
    },
    {
      name: '颈部等长收缩',
      description: '手部施加阻力，颈部肌肉等长收缩训练，增强颈部力量',
      category: 'STRENGTHENING',
      targetMuscles: JSON.stringify(['深层颈屈肌', '颈伸肌', '颈侧屈肌']),
      instructions: JSON.stringify([
        '手掌放在前额，颈部前屈对抗手掌阻力',
        '保持5-10秒，不产生实际动作，只有肌肉收缩',
        '手掌放在后脑勺，颈部后伸对抗阻力',
        '手掌放在头部侧面，颈部侧屈对抗阻力',
        '左右侧都要重复相同动作',
        '阻力要适中，以感到肌肉收缩但不疼痛为宜'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/neck-isometric-flexion.jpg',
        '/images/exercises/neck-isometric-extension.jpg',
        '/images/exercises/neck-isometric-side.jpg'
      ]),
      videoUrl: '/videos/exercises/neck-isometric.mp4',
      duration: 30,
      repetitions: 6,
      sets: 2,
      difficulty: 'BEGINNER',
      precautions: JSON.stringify(['阻力要适中', '不要憋气', '避免突然用力']),
      contraindications: JSON.stringify(['颈椎严重退变', '急性炎症期']),
      equipment: JSON.stringify([])
    },
    {
      name: '肩胛骨回缩',
      description: '向后挤压肩胛骨，改善上交叉综合征，缓解颈肩不适',
      category: 'STRENGTHENING',
      targetMuscles: JSON.stringify(['菱形肌', '中斜方肌', '下斜方肌', '后三角肌']),
      instructions: JSON.stringify([
        '坐直或站立，双臂自然下垂',
        '想象要将肩胛骨向脊柱中线挤压',
        '肩胛骨向后向下收紧，挺胸收腹',
        '保持5-10秒，感受上背部肌肉收缩',
        '放松回到起始位置',
        '重复动作，注意不要耸肩'
      ]),
      imageUrls: JSON.stringify([
        '/images/exercises/scapular-retraction-1.jpg',
        '/images/exercises/scapular-retraction-2.jpg',
        '/images/exercises/upper-back-posture.jpg'
      ]),
      videoUrl: '/videos/exercises/scapular-retraction.mp4',
      duration: 30,
      repetitions: 12,
      sets: 3,
      difficulty: 'BEGINNER',
      precautions: JSON.stringify(['不要耸肩', '动作要有控制', '保持正常呼吸']),
      contraindications: JSON.stringify(['肩关节损伤', '胸椎严重后凸']),
      equipment: JSON.stringify([])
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

  console.log('✅ 创建运动数据:', createdExercises.length, '个');

  // 为腰椎间盘突出创建康复方案
  const lumbarPlan = await prisma.rehabilitationPlan.create({
    data: {
      userId: testUser.id,
      title: '腰椎间盘突出康复方案',
      description: '专为腰椎间盘突出患者设计的渐进式康复训练计划，分为急性期、亚急性期和恢复期三个阶段。本方案基于循证医学证据，结合临床实践经验制定。',
      targetConditions: JSON.stringify(['腰椎间盘突出', '腰痛', '坐骨神经痛', '腰肌劳损']),
      totalDuration: 84, // 12周
      frequency: '每日1-2次',
      createdBy: '系统推荐',
    },
    include: {
      phases: true
    }
  });

  // 创建康复阶段
  const phase1 = await prisma.rehabPhase.create({
    data: {
      planId: lumbarPlan.id,
      name: '急性期（1-2周）',
      description: '以疼痛缓解和炎症控制为主，主要进行轻柔的伸展运动，避免加重症状',
      phaseNumber: 1,
      duration: 14,
      goals: JSON.stringify(['减轻疼痛', '减少炎症', '维持基本活动度', '预防肌肉萎缩']),
    }
  });

  const phase2 = await prisma.rehabPhase.create({
    data: {
      planId: lumbarPlan.id,
      name: '亚急性期（3-6周）',
      description: '疼痛明显缓解后，逐步加强核心稳定性训练，恢复正常活动模式',
      phaseNumber: 2,
      duration: 28,
      goals: JSON.stringify(['恢复活动度', '增强核心稳定性', '改善肌肉力量', '预防复发']),
    }
  });

  const phase3 = await prisma.rehabPhase.create({
    data: {
      planId: lumbarPlan.id,
      name: '恢复期（7-12周）',
      description: '进一步强化训练，恢复正常功能活动，建立长期的运动习惯',
      phaseNumber: 3,
      duration: 42,
      goals: JSON.stringify(['完全恢复功能', '预防再次损伤', '建立运动习惯', '提高生活质量']),
    }
  });

  // 为阶段添加运动
  await prisma.phaseExercise.createMany({
    data: [
      // 急性期运动
      {
        phaseId: phase1.id,
        exerciseId: createdExercises.find(e => e.name === '猫式伸展')!.id,
        repetitions: 8,
        sets: 2,
        restBetweenSets: 60,
        customInstructions: '动作要特别轻柔，如有疼痛加重立即停止'
      },
      {
        phaseId: phase1.id,
        exerciseId: createdExercises.find(e => e.name === '膝胸运动')!.id,
        repetitions: 5,
        sets: 2,
        restBetweenSets: 30,
        customInstructions: '单侧进行，避免双膝同时抱胸'
      },
      // 亚急性期运动
      {
        phaseId: phase2.id,
        exerciseId: createdExercises.find(e => e.name === '桥式运动')!.id,
        repetitions: 12,
        sets: 3,
        restBetweenSets: 60,
        customInstructions: '重点感受臀部发力，避免腰部过度伸展'
      },
      {
        phaseId: phase2.id,
        exerciseId: createdExercises.find(e => e.name === '死虫运动')!.id,
        repetitions: 8,
        sets: 3,
        restBetweenSets: 45,
        customInstructions: '保持腰部贴地，动作要慢而有控制'
      },
      {
        phaseId: phase2.id,
        exerciseId: createdExercises.find(e => e.name === '猫式伸展')!.id,
        repetitions: 10,
        sets: 2,
        restBetweenSets: 30,
        customInstructions: '可以增加动作幅度，但仍要保持舒适'
      },
      // 恢复期运动
      {
        phaseId: phase3.id,
        exerciseId: createdExercises.find(e => e.name === '鸟狗式')!.id,
        repetitions: 10,
        sets: 3,
        restBetweenSets: 45,
        customInstructions: '重点训练平衡和协调，可逐渐增加保持时间'
      },
      {
        phaseId: phase3.id,
        exerciseId: createdExercises.find(e => e.name === '桥式运动')!.id,
        repetitions: 15,
        sets: 3,
        restBetweenSets: 60,
        customInstructions: '可以尝试单腿桥式等进阶变化'
      },
      {
        phaseId: phase3.id,
        exerciseId: createdExercises.find(e => e.name === '死虫运动')!.id,
        repetitions: 12,
        sets: 3,
        restBetweenSets: 45,
        customInstructions: '可以增加保持时间，提高稳定性挑战'
      },
      {
        phaseId: phase3.id,
        exerciseId: createdExercises.find(e => e.name === '平板支撑')!.id,
        duration: 30,
        sets: 3,
        restBetweenSets: 60,
        customInstructions: '从30秒开始，逐渐增加到60秒'
      }
    ]
  });

  // 为颈椎病创建康复方案
  const cervicalPlan = await prisma.rehabilitationPlan.create({
    data: {
      userId: testUser.id,
      title: '颈椎病康复方案',
      description: '针对颈椎病患者的综合康复训练，包括颈部伸展、肌力训练和姿势矫正。适用于神经根型、椎动脉型和交感神经型颈椎病。',
      targetConditions: JSON.stringify(['颈椎病', '颈部疼痛', '头痛', '上肢麻木', '颈肩综合征']),
      totalDuration: 56, // 8周
      frequency: '每日2-3次',
      createdBy: '系统推荐',
    }
  });

  // 创建颈椎康复阶段
  const cervicalPhase1 = await prisma.rehabPhase.create({
    data: {
      planId: cervicalPlan.id,
      name: '初期训练（1-2周）',
      description: '以基础伸展和放松为主，缓解颈部肌肉紧张',
      phaseNumber: 1,
      duration: 14,
      goals: JSON.stringify(['缓解颈部紧张', '改善活动度', '减轻疼痛', '学习正确姿势']),
    }
  });

  const cervicalPhase2 = await prisma.rehabPhase.create({
    data: {
      planId: cervicalPlan.id,
      name: '强化训练（3-8周）',
      description: '加强颈部肌力和上背部肌群训练，改善姿势控制',
      phaseNumber: 2,
      duration: 42,
      goals: JSON.stringify(['增强颈部稳定性', '改善姿势', '预防复发', '提高肌肉耐力']),
    }
  });

  // 为颈椎阶段添加运动
  await prisma.phaseExercise.createMany({
    data: [
      // 初期训练
      {
        phaseId: cervicalPhase1.id,
        exerciseId: createdExercises.find(e => e.name === '颈部侧向伸展')!.id,
        repetitions: 3,
        sets: 3,
        restBetweenSets: 30,
        customInstructions: '每个方向都要做，动作要特别轻柔'
      },
      {
        phaseId: cervicalPhase1.id,
        exerciseId: createdExercises.find(e => e.name === '颈部前后伸展')!.id,
        repetitions: 5,
        sets: 2,
        restBetweenSets: 30,
        customInstructions: '后伸时要特别小心，幅度不要太大'
      },
      // 强化训练
      {
        phaseId: cervicalPhase2.id,
        exerciseId: createdExercises.find(e => e.name === '颈部等长收缩')!.id,
        repetitions: 6,
        sets: 3,
        restBetweenSets: 30,
        customInstructions: '每个方向6次，阻力要适中'
      },
      {
        phaseId: cervicalPhase2.id,
        exerciseId: createdExercises.find(e => e.name === '肩胛骨回缩')!.id,
        repetitions: 12,
        sets: 3,
        restBetweenSets: 30,
        customInstructions: '重点改善圆肩驼背姿势'
      },
      {
        phaseId: cervicalPhase2.id,
        exerciseId: createdExercises.find(e => e.name === '颈部侧向伸展')!.id,
        repetitions: 3,
        sets: 2,
        restBetweenSets: 30,
        customInstructions: '作为训练后的放松动作'
      }
    ]
  });

  console.log('✅ 创建康复方案:', 2, '个');

  // 创建示例症状记录
  const symptom1 = await prisma.symptom.create({
    data: {
      userId: testUser.id,
      bodyPart: 'LUMBAR_SPINE',
      painLevel: 6,
      painType: 'DULL',
      duration: '3个月',
      triggers: JSON.stringify(['久坐', '弯腰', '咳嗽', '早晨起床']),
      description: '腰部持续性钝痛，晨起时加重，活动后稍缓解，向右腿放射'
    }
  });

  const symptom2 = await prisma.symptom.create({
    data: {
      userId: testUser.id,
      bodyPart: 'CERVICAL_SPINE',
      painLevel: 4,
      painType: 'STIFFNESS',
      duration: '2个月',
      triggers: JSON.stringify(['低头工作', '睡眠姿势不当', '压力大']),
      description: '颈部僵硬，转头困难，偶有头痛和肩膀酸痛'
    }
  });

  console.log('✅ 创建症状记录:', 2, '个');

  // 创建示例诊断
  const diagnosis1 = await prisma.diagnosis.create({
    data: {
      userId: testUser.id,
      primaryDiagnosis: '腰椎间盘突出症（L4-L5）',
      secondaryDiagnoses: JSON.stringify(['腰肌劳损', '腰椎退行性变']),
      icdCode: 'M51.2',
      severity: 'MODERATE',
      diagnosisDate: new Date('2024-01-15'),
      physician: '张医生',
      notes: 'MRI显示L4-L5椎间盘向后外侧突出，压迫神经根，建议保守治疗'
    }
  });

  const diagnosis2 = await prisma.diagnosis.create({
    data: {
      userId: testUser.id,
      primaryDiagnosis: '神经根型颈椎病',
      secondaryDiagnoses: JSON.stringify(['颈肩肌筋膜疼痛综合征']),
      icdCode: 'M50.1',
      severity: 'MILD',
      diagnosisDate: new Date('2024-02-10'),
      physician: '李医生',
      notes: 'C5-C6椎间盘轻度突出，右侧神经根受压，建议康复训练'
    }
  });

  console.log('✅ 创建诊断记录:', 2, '个');

  // 创建示例体检记录
  const physicalExam1 = await prisma.physicalExam.create({
    data: {
      userId: testUser.id,
      examType: 'RANGE_OF_MOTION',
      result: '腰椎前屈受限，仅能达到正常范围的60%',
      normalRange: '腰椎前屈80-90度',
      examDate: new Date('2024-01-15'),
      examiner: '康复师王某'
    }
  });

  const physicalExam2 = await prisma.physicalExam.create({
    data: {
      userId: testUser.id,
      examType: 'MUSCLE_STRENGTH',
      result: '右侧伸拇长肌力量4级',
      normalRange: '5级',
      examDate: new Date('2024-01-15'),
      examiner: '康复师王某'
    }
  });

  console.log('✅ 创建体检记录:', 2, '个');

  // 创建示例训练记录
  const trainingSession = await prisma.trainingSession.create({
    data: {
      userId: testUser.id,
      planId: lumbarPlan.id,
      phaseId: phase1.id,
      startTime: new Date('2024-01-20T09:00:00'),
      endTime: new Date('2024-01-20T09:30:00'),
      painLevelBefore: 6,
      painLevelAfter: 4,
      overallRating: 4,
      sessionNotes: '第一次训练，动作还不够熟练，但疼痛有所缓解',
    }
  });

  // 创建完成的运动记录
  await prisma.completedExercise.createMany({
    data: [
      {
        sessionId: trainingSession.id,
        exerciseId: createdExercises.find(e => e.name === '猫式伸展')!.id,
        actualRepetitions: 8,
        actualSets: 2,
        difficultyRating: 2,
        painDuringExercise: 3,
        notes: '动作比较轻松，感觉背部有拉伸'
      },
      {
        sessionId: trainingSession.id,
        exerciseId: createdExercises.find(e => e.name === '膝胸运动')!.id,
        actualRepetitions: 5,
        actualSets: 2,
        difficultyRating: 1,
        painDuringExercise: 2,
        notes: '很舒服的动作，有助于缓解疼痛'
      }
    ]
  });

  console.log('✅ 创建训练记录:', 1, '个');

  const stats = {
    users: 1,
    exercises: createdExercises.length,
    rehabilitationPlans: 2,
    symptoms: 2,
    diagnoses: 2,
    physicalExams: 2,
    trainingSessions: 1,
    mediaResources: createdMedia.length
  };

  console.log('🎉 数据播种完成！');
  console.log('📊 创建数据统计:');
  console.log(`  - 用户: ${stats.users} 个`);
  console.log(`  - 运动: ${stats.exercises} 个`);
  console.log(`  - 康复方案: ${stats.rehabilitationPlans} 个`);
  console.log(`  - 症状记录: ${stats.symptoms} 个`);
  console.log(`  - 诊断记录: ${stats.diagnoses} 个`);
  console.log(`  - 体检记录: ${stats.physicalExams} 个`);
  console.log(`  - 训练记录: ${stats.trainingSessions} 个`);
  console.log(`  - 多媒体资源: ${stats.mediaResources} 个`);
  console.log('');
  console.log('🔑 测试账号信息:');
  console.log(`  - 邮箱: ${testUser.email}`);
  console.log(`  - 密码: 123456`);
  console.log('');
  console.log('🚀 现在可以启动后端服务测试API接口！');
}

main()
  .catch((e) => {
    console.error('❌ 数据播种失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });