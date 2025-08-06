// 用户相关类型
export interface User {
  id: string;
  username: string;
  email: string;
  phone?: string;
  avatar?: string;
  gender: 'male' | 'female' | 'other';
  birthDate: string;
  height?: number; // cm
  weight?: number; // kg
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  userId: string;
  medicalHistory?: string[];
  allergies?: string[];
  currentMedications?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

// 症状和诊断相关类型
export interface Symptom {
  id: string;
  userId: string;
  bodyPart: BodyPart;
  painLevel: number; // 1-10疼痛等级
  painType: PainType;
  duration: string; // 如 "2周", "3个月"
  triggers?: string[]; // 诱发因素
  description?: string;
  recordedAt: string;
}

export interface PhysicalExam {
  id: string;
  userId: string;
  examType: ExamType;
  result: string;
  normalRange?: string;
  examDate: string;
  examiner?: string;
}

export interface ImagingStudy {
  id: string;
  userId: string;
  studyType: ImagingType;
  bodyPart: BodyPart;
  findings: string;
  conclusion: string;
  studyDate: string;
  reportUrl?: string;
  imageUrls?: string[];
}

export interface Diagnosis {
  id: string;
  userId: string;
  primaryDiagnosis: string;
  secondaryDiagnoses?: string[];
  icdCode?: string;
  severity: Severity;
  diagnosisDate: string;
  physician?: string;
  notes?: string;
}

// 康复方案相关类型
export interface Exercise {
  id: string;
  name: string;
  description: string;
  category: ExerciseCategory;
  targetMuscles: string[];
  instructions: string[];
  imageUrls: string[];
  videoUrl?: string;
  duration?: number; // 秒
  repetitions?: number;
  sets?: number;
  difficulty: Difficulty;
  precautions?: string[];
  contraindications?: string[];
  equipment?: string[];
}

export interface RehabilitationPlan {
  id: string;
  userId: string;
  title: string;
  description: string;
  targetConditions: string[];
  phases: RehabPhase[];
  totalDuration: number; // 天数
  frequency: string; // 如 "每日2次", "每周3次"
  createdBy: string; // 医生或系统
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface RehabPhase {
  id: string;
  planId: string;
  name: string;
  description: string;
  phaseNumber: number;
  duration: number; // 天数
  goals: string[];
  exercises: PhaseExercise[];
}

export interface PhaseExercise {
  exerciseId: string;
  exercise: Exercise;
  customInstructions?: string;
  repetitions?: number;
  sets?: number;
  duration?: number;
  restBetweenSets?: number;
  progression?: {
    week: number;
    modifications: string[];
  }[];
}

// 训练记录相关类型
export interface TrainingSession {
  id: string;
  userId: string;
  planId: string;
  phaseId: string;
  startTime: string;
  endTime?: string;
  completedExercises: CompletedExercise[];
  sessionNotes?: string;
  painLevelBefore?: number;
  painLevelAfter?: number;
  overallRating?: number; // 1-5星
}

export interface CompletedExercise {
  exerciseId: string;
  actualRepetitions?: number;
  actualSets?: number;
  actualDuration?: number;
  difficultyRating?: number; // 1-5
  painDuringExercise?: number; // 1-10
  notes?: string;
  skipped?: boolean;
  skipReason?: string;
}

// 多媒体资源类型
export interface MediaResource {
  id: string;
  type: MediaType;
  title: string;
  description?: string;
  url: string;
  thumbnailUrl?: string;
  duration?: number; // 对于视频，单位为秒
  fileSize?: number; // 字节
  format?: string;
  uploadedAt: string;
  tags?: string[];
}

// 枚举类型
export enum BodyPart {
  NECK = 'neck',
  CERVICAL_SPINE = 'cervical_spine',
  THORACIC_SPINE = 'thoracic_spine',
  LUMBAR_SPINE = 'lumbar_spine',
  SHOULDER_LEFT = 'shoulder_left',
  SHOULDER_RIGHT = 'shoulder_right',
  ARM_LEFT = 'arm_left',
  ARM_RIGHT = 'arm_right',
  LEG_LEFT = 'leg_left',
  LEG_RIGHT = 'leg_right',
  HIP_LEFT = 'hip_left',
  HIP_RIGHT = 'hip_right',
  KNEE_LEFT = 'knee_left',
  KNEE_RIGHT = 'knee_right',
  ANKLE_LEFT = 'ankle_left',
  ANKLE_RIGHT = 'ankle_right'
}

export enum PainType {
  SHARP = 'sharp',
  DULL = 'dull',
  BURNING = 'burning',
  TINGLING = 'tingling',
  NUMBNESS = 'numbness',
  CRAMPING = 'cramping',
  STIFFNESS = 'stiffness'
}

export enum ExamType {
  RANGE_OF_MOTION = 'range_of_motion',
  MUSCLE_STRENGTH = 'muscle_strength',
  REFLEXES = 'reflexes',
  SENSATION = 'sensation',
  SPECIAL_TEST = 'special_test'
}

export enum ImagingType {
  XRAY = 'xray',
  CT = 'ct',
  MRI = 'mri',
  ULTRASOUND = 'ultrasound'
}

export enum Severity {
  MILD = 'mild',
  MODERATE = 'moderate',
  SEVERE = 'severe'
}

export enum Difficulty {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced'
}

export enum ExerciseCategory {
  STRETCHING = 'stretching',
  STRENGTHENING = 'strengthening',
  MOBILITY = 'mobility',
  STABILITY = 'stability',
  COORDINATION = 'coordination',
  CARDIO = 'cardio',
  RELAXATION = 'relaxation'
}

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  DOCUMENT = 'document'
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 请求类型
export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  gender: 'male' | 'female' | 'other';
  birthDate: string;
  height?: number;
  weight?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateSymptomRequest {
  bodyPart: BodyPart;
  painLevel: number;
  painType: PainType;
  duration: string;
  triggers?: string[];
  description?: string;
}

export interface SearchExercisesRequest {
  diagnosis?: string;
  bodyPart?: BodyPart;
  category?: ExerciseCategory;
  difficulty?: Difficulty;
  keyword?: string;
}

export interface CreateRehabPlanRequest {
  diagnosis: string;
  symptoms: Symptom[];
  physicalExam?: PhysicalExam[];
  imagingStudies?: ImagingStudy[];
  patientPreferences?: {
    availableTime: number; // 分钟/天
    fitnessLevel: Difficulty;
    equipment?: string[];
  };
}