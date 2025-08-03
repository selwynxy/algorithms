import React from 'react';
import { Card, Typography, Space, Row, Col, Spin, Alert, Empty } from 'antd';
import { MedicineBoxOutlined, CheckCircleOutlined } from '@ant-design/icons';
import ExerciseCard from './ExerciseCard';

const { Title, Text } = Typography;

interface DiagnosisRecommendationProps {
  diagnosis?: string;
  recommendationData?: any;
  isLoading: boolean;
}

const DiagnosisRecommendation: React.FC<DiagnosisRecommendationProps> = ({
  diagnosis,
  recommendationData,
  isLoading
}) => {
  if (!diagnosis) return null;

  return (
    <Card
      title={
        <Space>
          <MedicineBoxOutlined style={{ color: '#1890ff' }} />
          <span>针对「{diagnosis}」的推荐训练</span>
        </Space>
      }
      style={{ marginBottom: 24 }}
    >
      <Spin spinning={isLoading}>
        {recommendationData ? (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            {/* 推荐说明 */}
            <Alert
              message={recommendationData.message || `为您推荐了${recommendationData.data?.length || 0}个适合的运动`}
              type="success"
              icon={<CheckCircleOutlined />}
              showIcon
            />

            {/* 推荐的运动列表 */}
            {recommendationData.data && recommendationData.data.length > 0 ? (
              <div>
                <Title level={4} style={{ marginBottom: 16 }}>
                  推荐训练动作
                </Title>
                <Row gutter={[16, 16]}>
                  {recommendationData.data.map((exercise: any) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={exercise.id}>
                      <ExerciseCard exercise={exercise} />
                    </Col>
                  ))}
                </Row>

                {/* 训练建议 */}
                <Card size="small" style={{ marginTop: 24, background: '#f6ffed' }}>
                  <Title level={5}>💡 训练建议</Title>
                  <Space direction="vertical">
                    <Text>• 每天进行1-2次训练，每次15-30分钟</Text>
                    <Text>• 从初级动作开始，循序渐进增加难度</Text>
                    <Text>• 如有疼痛加重，请立即停止并咨询医生</Text>
                    <Text>• 坚持规律训练，效果会逐步显现</Text>
                  </Space>
                </Card>
              </div>
            ) : (
              <Empty 
                description="暂无相关运动推荐"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            )}
          </Space>
        ) : !isLoading ? (
          <Empty 
            description="请输入诊断信息获取个性化推荐"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : null}
      </Spin>
    </Card>
  );
};

export default DiagnosisRecommendation;