import { apiClient } from './apiClient';

export interface ExerciseSearchParams {
  keyword?: string;
  category?: string;
  difficulty?: string;
  bodyPart?: string;
  page?: number;
  limit?: number;
}

export interface DiagnosisRecommendationParams {
  diagnosis: string;
  severity?: 'MILD' | 'MODERATE' | 'SEVERE';
  bodyPart?: string;
}

export const exerciseService = {
  // 获取运动列表
  async getExercises(params: ExerciseSearchParams) {
    const response = await apiClient.get('/exercises', { params });
    return response.data;
  },

  // 获取单个运动详情
  async getExerciseById(id: string) {
    const response = await apiClient.get(`/exercises/${id}`);
    return response.data;
  },

  // 根据诊断推荐运动
  async getRecommendationByDiagnosis(params: DiagnosisRecommendationParams) {
    const response = await apiClient.post('/exercises/search/by-diagnosis', params);
    return response.data;
  },
};