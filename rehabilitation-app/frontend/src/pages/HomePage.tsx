import React from 'react';
import { Card, Typography, Button, Row, Col, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { HeartOutlined, BookOutlined, SearchOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{ padding: '40px 24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        
        {/* 欢迎区域 */}
        <Card style={{ textAlign: 'center', marginBottom: 40 }}>
          <Space direction="vertical" size="large">
            <Title level={1} style={{ color: '#1890ff', marginBottom: 16 }}>
              🏥 欢迎使用康复训练助手
            </Title>
            <Text style={{ fontSize: 18, color: '#666' }}>
              专为颈肩腰腿痛患者设计的智能康复训练平台
            </Text>
            <Text style={{ fontSize: 16 }}>
              输入您的诊断信息，获取个性化的运动处方和训练方案
            </Text>
            <Button 
              type="primary" 
              size="large" 
              icon={<SearchOutlined />}
              onClick={() => navigate('/exercises')}
              style={{ marginTop: 16 }}
            >
              开始智能推荐
            </Button>
          </Space>
        </Card>

        {/* 功能卡片 */}
        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <Card 
              hoverable
              style={{ height: '100%' }}
              onClick={() => navigate('/exercises')}
            >
              <Space direction="vertical" style={{ width: '100%' }} size="large">
                <div style={{ textAlign: 'center' }}>
                  <HeartOutlined style={{ fontSize: 48, color: '#ff6b6b' }} />
                </div>
                <Title level={3} style={{ textAlign: 'center', margin: 0 }}>
                  智能运动推荐
                </Title>
                <Text style={{ textAlign: 'center', display: 'block' }}>
                  基于您的诊断信息，推荐最适合的康复运动，支持图文和视频指导
                </Text>
                <ul style={{ paddingLeft: 20 }}>
                  <li>个性化运动方案</li>
                  <li>专业动作指导</li>
                  <li>多媒体演示</li>
                  <li>循序渐进训练</li>
                </ul>
              </Space>
            </Card>
          </Col>

          <Col xs={24} md={12}>
            <Card 
              hoverable
              style={{ height: '100%' }}
              onClick={() => navigate('/rehab-plans')}
            >
              <Space direction="vertical" style={{ width: '100%' }} size="large">
                <div style={{ textAlign: 'center' }}>
                  <BookOutlined style={{ fontSize: 48, color: '#52c41a' }} />
                </div>
                <Title level={3} style={{ textAlign: 'center', margin: 0 }}>
                  康复方案查看
                </Title>
                <Text style={{ textAlign: 'center', display: 'block' }}>
                  完整的康复训练计划，分阶段指导您的康复进程
                </Text>
                <ul style={{ paddingLeft: 20 }}>
                  <li>分阶段康复计划</li>
                  <li>进度跟踪记录</li>
                  <li>专业康复指导</li>
                  <li>效果评估反馈</li>
                </ul>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* 使用说明 */}
        <Card title="💡 使用指南" style={{ marginTop: 40 }}>
          <Row gutter={24}>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ 
                  width: 60, 
                  height: 60, 
                  borderRadius: '50%', 
                  background: '#1890ff', 
                  color: 'white', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: 24,
                  fontWeight: 'bold',
                  margin: '0 auto 12px'
                }}>
                  1
                </div>
                <Title level={4}>输入诊断</Title>
                <Text type="secondary">
                  输入您的诊断信息，如"腰椎间盘突出"、"颈椎病"等
                </Text>
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ 
                  width: 60, 
                  height: 60, 
                  borderRadius: '50%', 
                  background: '#52c41a', 
                  color: 'white', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: 24,
                  fontWeight: 'bold',
                  margin: '0 auto 12px'
                }}>
                  2
                </div>
                <Title level={4}>获取方案</Title>
                <Text type="secondary">
                  系统自动推荐适合您的运动和康复方案
                </Text>
              </div>
            </Col>
            <Col xs={24} md={8}>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ 
                  width: 60, 
                  height: 60, 
                  borderRadius: '50%', 
                  background: '#ff6b6b', 
                  color: 'white', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: 24,
                  fontWeight: 'bold',
                  margin: '0 auto 12px'
                }}>
                  3
                </div>
                <Title level={4}>开始训练</Title>
                <Text type="secondary">
                  跟随图文或视频指导，进行安全有效的康复训练
                </Text>
              </div>
            </Col>
          </Row>
        </Card>

      </div>
    </div>
  );
};

export default HomePage;