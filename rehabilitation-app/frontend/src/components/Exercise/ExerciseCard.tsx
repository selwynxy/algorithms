import React from 'react';
import { Card, Tag, Typography, Space, Button } from 'antd';
import { PlayCircleOutlined, ClockCircleOutlined, TrophyOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Text, Title } = Typography;
const { Meta } = Card;

interface Exercise {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: string;
  duration?: number;
  repetitions?: number;
  sets?: number;
  targetMuscles: string[];
  imageUrls: string[];
  videoUrl?: string;
}

interface ExerciseCardProps {
  exercise: Exercise;
}

const categoryNames: Record<string, string> = {
  STRETCHING: '拉伸',
  STRENGTHENING: '力量',
  MOBILITY: '活动度',
  STABILITY: '稳定性',
  COORDINATION: '协调性',
  CARDIO: '心肺',
  RELAXATION: '放松'
};

const difficultyNames: Record<string, string> = {
  BEGINNER: '初级',
  INTERMEDIATE: '中级',
  ADVANCED: '高级'
};

const difficultyColors: Record<string, string> = {
  BEGINNER: 'green',
  INTERMEDIATE: 'orange',
  ADVANCED: 'red'
};

const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise }) => {
  const navigate = useNavigate();

  const handleViewDetail = () => {
    navigate(`/exercises/${exercise.id}`);
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return '';
    if (seconds < 60) return `${seconds}秒`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 ? `${minutes}分${remainingSeconds}秒` : `${minutes}分钟`;
  };

  return (
    <Card
      hoverable
      style={{ height: '100%' }}
      cover={
        exercise.imageUrls[0] ? (
          <div style={{ height: 200, overflow: 'hidden', position: 'relative' }}>
            <img
              alt={exercise.name}
              src={exercise.imageUrls[0]}
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
                filter: 'brightness(0.9)'
              }}
              onError={(e) => {
                // 图片加载失败时的占位符
                (e.target as HTMLImageElement).src = '/images/placeholder-exercise.jpg';
              }}
            />
            {exercise.videoUrl && (
              <div 
                style={{ 
                  position: 'absolute', 
                  top: 8, 
                  right: 8, 
                  background: 'rgba(0,0,0,0.6)', 
                  borderRadius: '50%',
                  padding: 4
                }}
              >
                <PlayCircleOutlined style={{ color: 'white', fontSize: 20 }} />
              </div>
            )}
          </div>
        ) : (
          <div 
            style={{ 
              height: 200, 
              background: '#f5f5f5', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            <Text type="secondary">暂无图片</Text>
          </div>
        )
      }
      actions={[
        <Button type="primary" size="small" onClick={handleViewDetail}>
          查看详情
        </Button>
      ]}
    >
      <Meta
        title={
          <div style={{ marginBottom: 8 }}>
            <Title level={5} style={{ margin: 0, lineHeight: 1.3 }}>
              {exercise.name}
            </Title>
          </div>
        }
        description={
          <Space direction="vertical" style={{ width: '100%' }} size="small">
            <Text type="secondary" ellipsis={{ tooltip: exercise.description }}>
              {exercise.description}
            </Text>
            
            <Space wrap size="small">
              <Tag color="blue">{categoryNames[exercise.category] || exercise.category}</Tag>
              <Tag color={difficultyColors[exercise.difficulty]}>
                <TrophyOutlined /> {difficultyNames[exercise.difficulty] || exercise.difficulty}
              </Tag>
            </Space>

            <Space wrap size="small">
              {exercise.duration && (
                <Text type="secondary">
                  <ClockCircleOutlined /> {formatDuration(exercise.duration)}
                </Text>
              )}
              {exercise.repetitions && (
                <Text type="secondary">
                  {exercise.repetitions}次
                </Text>
              )}
              {exercise.sets && (
                <Text type="secondary">
                  {exercise.sets}组
                </Text>
              )}
            </Space>

            {exercise.targetMuscles.length > 0 && (
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  目标肌群：{exercise.targetMuscles.slice(0, 2).join('、')}
                  {exercise.targetMuscles.length > 2 && '...'}
                </Text>
              </div>
            )}
          </Space>
        }
      />
    </Card>
  );
};

export default ExerciseCard;