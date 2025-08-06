import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from 'antd';
import { Helmet } from 'react-helmet-async';

import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import HomePage from './pages/HomePage';
import ExerciseSearchPage from './pages/ExerciseSearchPage';
import ExerciseDetailPage from './pages/ExerciseDetailPage';
import RehabPlanPage from './pages/RehabPlanPage';

const { Content } = Layout;

function App() {
  return (
    <>
      <Helmet>
        <title>康复训练助手</title>
        <meta name="description" content="专业的颈肩腰腿痛居家康复训练应用" />
      </Helmet>
      
      <Layout style={{ minHeight: '100vh' }}>
        <Header />
        
        <Content style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/exercises" element={<ExerciseSearchPage />} />
            <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
            <Route path="/rehab-plans" element={<RehabPlanPage />} />
          </Routes>
        </Content>
        
        <Footer />
      </Layout>
    </>
  );
}

export default App;