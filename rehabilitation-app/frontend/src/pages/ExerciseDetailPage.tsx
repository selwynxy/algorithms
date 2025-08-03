import React from 'react';
import { Card, Typography } from 'antd';
import { useParams } from 'react-router-dom';

const { Title } = Typography;

const ExerciseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <Card>
          <Title level={2}>运动详情页面</Title>
          <p>运动ID: {id}</p>
          <p>此页面将在后续开发中完善，包含详细的运动说明、视频指导等。</p>
        </Card>
      </div>
    </div>
  );
};

export default ExerciseDetailPage;