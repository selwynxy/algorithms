import React from 'react';
import { Card, Typography } from 'antd';

const { Title } = Typography;

const RehabPlanPage: React.FC = () => {
  return (
    <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <Card>
          <Title level={2}>康复方案页面</Title>
          <p>此页面将显示完整的康复训练方案，包含分阶段的训练计划。</p>
          <p>后续将实现方案查询、详情展示、进度跟踪等功能。</p>
        </Card>
      </div>
    </div>
  );
};

export default RehabPlanPage;