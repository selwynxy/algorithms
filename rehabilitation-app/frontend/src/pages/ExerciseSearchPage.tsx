import React, { useState } from 'react';
import { 
  Card, 
  Input, 
  Button, 
  Select, 
  Row, 
  Col, 
  Typography, 
  Space,
  Divider,
  message,
  Spin
} from 'antd';
import { SearchOutlined, HeartOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';

import ExerciseCard from '../components/Exercise/ExerciseCard';
import DiagnosisRecommendation from '../components/Exercise/DiagnosisRecommendation';
import { exerciseService } from '../services/exerciseService';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

interface SearchFilters {
  keyword?: string;
  category?: string;
  difficulty?: string;
  diagnosis?: string;
}

const ExerciseSearchPage: React.FC = () => {
  const [filters, setFilters] = useState<SearchFilters>({});
  const [searchMode, setSearchMode] = useState<'general' | 'diagnosis'>('general');
  
  // 查询运动列表
  const { data: exercisesData, isLoading, refetch } = useQuery(
    ['exercises', filters],
    () => exerciseService.getExercises(filters),
    {
      enabled: searchMode === 'general' && Object.keys(filters).length > 0,
    }
  );

  // 根据诊断推荐运动
  const { 
    data: recommendationData, 
    isLoading: isRecommending, 
    mutate: getRecommendation 
  } = useQuery(
    ['exercise-recommendation', filters.diagnosis],
    () => exerciseService.getRecommendationByDiagnosis({
      diagnosis: filters.diagnosis!,
      severity: 'MODERATE'
    }),
    {
      enabled: false, // 手动触发
    }
  );

  const handleGeneralSearch = (values: SearchFilters) => {
    setFilters(values);
    setSearchMode('general');
    refetch();
  };

  const handleDiagnosisSearch = (diagnosis: string) => {
    if (!diagnosis.trim()) {
      message.warning('请输入诊断信息');
      return;
    }
    
    setFilters({ diagnosis });
    setSearchMode('diagnosis');
    getRecommendation();
  };

  const commonDiagnoses = [
    '腰椎间盘突出',
    '颈椎病',
    '肩周炎',
    '腰肌劳损',
    '颈部疼痛',
    '下背痛',
    '坐骨神经痛'
  ];

  return (
    <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        
        {/* 页面标题 */}
        <Card style={{ marginBottom: 24, textAlign: 'center' }}>
          <Title level={2}>
            <HeartOutlined style={{ color: '#ff6b6b', marginRight: 8 }} />
            智能运动推荐
          </Title>
          <Text type="secondary">
            输入您的诊断信息，获取个性化康复训练方案
          </Text>
        </Card>

        {/* 诊断搜索区域 */}
        <Card title="🔍 根据诊断推荐运动" style={{ marginBottom: 24 }}>
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            
            <Search
              placeholder="请输入诊断名称，如：腰椎间盘突出"
              enterButton={
                <Button type="primary" icon={<SearchOutlined />} loading={isRecommending}>
                  获取推荐
                </Button>
              }
              size="large"
              onSearch={handleDiagnosisSearch}
            />

            <div>
              <Text strong style={{ marginBottom: 8, display: 'block' }}>
                常见诊断：
              </Text>
              <Space wrap>
                {commonDiagnoses.map((diagnosis) => (
                  <Button
                    key={diagnosis}
                    size="small"
                    onClick={() => handleDiagnosisSearch(diagnosis)}
                    style={{ marginBottom: 4 }}
                  >
                    {diagnosis}
                  </Button>
                ))}
              </Space>
            </div>
          </Space>
        </Card>

        {/* 高级搜索区域 */}
        <Card title="🎯 高级搜索" style={{ marginBottom: 24 }}>
          <Row gutter={16}>
            <Col xs={24} sm={12} md={6}>
              <Input
                placeholder="关键词搜索"
                value={filters.keyword}
                onChange={(e) => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
              />
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder="运动类别"
                style={{ width: '100%' }}
                value={filters.category}
                onChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
                allowClear
              >
                <Option value="STRETCHING">拉伸运动</Option>
                <Option value="STRENGTHENING">力量训练</Option>
                <Option value="MOBILITY">活动度训练</Option>
                <Option value="STABILITY">稳定性训练</Option>
                <Option value="COORDINATION">协调性训练</Option>
                <Option value="RELAXATION">放松训练</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder="难度等级"
                style={{ width: '100%' }}
                value={filters.difficulty}
                onChange={(value) => setFilters(prev => ({ ...prev, difficulty: value }))}
                allowClear
              >
                <Option value="BEGINNER">初级</Option>
                <Option value="INTERMEDIATE">中级</Option>
                <Option value="ADVANCED">高级</Option>
              </Select>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Button 
                type="primary" 
                icon={<SearchOutlined />}
                onClick={() => handleGeneralSearch(filters)}
                style={{ width: '100%' }}
              >
                搜索
              </Button>
            </Col>
          </Row>
        </Card>

        <Divider />

        {/* 搜索结果区域 */}
        {searchMode === 'diagnosis' && (
          <DiagnosisRecommendation
            diagnosis={filters.diagnosis}
            recommendationData={recommendationData}
            isLoading={isRecommending}
          />
        )}

        {searchMode === 'general' && (
          <Card title="搜索结果">
            <Spin spinning={isLoading}>
              {exercisesData?.data?.length > 0 ? (
                <Row gutter={[16, 16]}>
                  {exercisesData.data.map((exercise: any) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={exercise.id}>
                      <ExerciseCard exercise={exercise} />
                    </Col>
                  ))}
                </Row>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <Text type="secondary">暂无搜索结果</Text>
                </div>
              )}
            </Spin>
          </Card>
        )}

      </div>
    </div>
  );
};

export default ExerciseSearchPage;