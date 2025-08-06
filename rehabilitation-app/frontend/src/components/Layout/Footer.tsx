import React from 'react';
import { Layout, Typography } from 'antd';

const { Footer: AntdFooter } = Layout;
const { Text } = Typography;

const Footer: React.FC = () => {
  return (
    <AntdFooter style={{ 
      textAlign: 'center', 
      background: '#f0f2f5',
      padding: '24px'
    }}>
      <Text type="secondary">
        康复训练助手 ©2024 - 专业的居家康复训练解决方案
      </Text>
    </AntdFooter>
  );
};

export default Footer;