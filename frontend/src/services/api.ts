import request from './request';

// Types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  user_type: 'student' | 'parent' | 'teacher' | 'admin';
}

// Auth APIs
export const authApi = {
  login: (data: LoginRequest) =>
    request.post<any, LoginResponse>('/auth/login', data),

  register: (data: any) =>
    request.post('/auth/register', data),

  logout: (refreshToken: string) =>
    request.post('/auth/logout', { refresh_token }),

  getCurrentUser: () =>
    request.get<any, User>('/auth/me'),

  refreshToken: (refreshToken: string) =>
    request.post('/auth/refresh', { refresh_token }),
};

// Content APIs
export const contentApi = {
  getCourses: (params?: any) =>
    request.get('/content/courses', { params }),

  getCourse: (id: number) =>
    request.get(`/content/courses/${id}`),

  getLessons: (courseId: number) =>
    request.get(`/content/courses/${courseId}/lessons`),

  getQuestions: (params?: any) =>
    request.get('/content/questions', { params }),

  getKnowledgePoints: (params?: any) =>
    request.get('/content/knowledge-points', { params }),

  getQuestionBanks: (params?: any) =>
    request.get('/content/question-banks', { params }),

  getExternalResources: () =>
    request.get('/content/external-resources'),

  syncExternalResources: (data: any) =>
    request.post('/content/sync-external-resources', data),

  syncSingleResource: (resource: any) =>
    request.post('/content/sync-resource', resource),

  createCourse: (data: any) =>
    request.post('/content/courses', data),

  updateCourse: (id: number, data: any) =>
    request.put(`/content/courses/${id}`, data),

  deleteCourse: (id: number) =>
    request.delete(`/content/courses/${id}`),

  createLesson: (data: any) =>
    request.post('/content/lessons', data),

  updateLesson: (id: number, data: any) =>
    request.put(`/content/lessons/${id}`, data),

  deleteLesson: (id: number) =>
    request.delete(`/content/lessons/${id}`),

  createQuestion: (data: any) =>
    request.post('/content/questions', data),

  updateQuestion: (id: number, data: any) =>
    request.put(`/content/questions/${id}`, data),

  deleteQuestion: (id: number) =>
    request.delete(`/content/questions/${id}`),

  createKnowledgePoint: (data: any) =>
    request.post('/content/knowledge-points', data),

  updateKnowledgePoint: (id: number, data: any) =>
    request.put(`/content/knowledge-points/${id}`, data),

  deleteKnowledgePoint: (id: number) =>
    request.delete(`/content/knowledge-points/${id}`),

  createQuestionBank: (data: any) =>
    request.post('/content/question-banks', data),

  updateQuestionBank: (id: number, data: any) =>
    request.put(`/content/question-banks/${id}`, data),

  deleteQuestionBank: (id: number) =>
    request.delete(`/content/question-banks/${id}`),
};

// Learning APIs
export const learningApi = {
  getExerciseRecords: (params?: any) =>
    request.get('/learning/exercises', { params }),

  getWrongQuestions: (params?: any) =>
    request.get('/learning/wrong-questions', { params }),

  getStudyPlans: () =>
    request.get('/learning/study-plans'),

  getNotes: (params?: any) =>
    request.get('/learning/notes', { params }),

  getAchievements: () =>
    request.get('/learning/achievements'),

  getLearningStreak: () =>
    request.get('/learning/streak'),
};

// Parent APIs
export const parentApi = {
  getChildren: () =>
    request.get('/parent/children'),

  addChild: (data: any) =>
    request.post('/parent/children', data),

  updateChild: (id: number, data: any) =>
    request.put(`/parent/children/${id}`, data),

  getChildToday: (id: number) =>
    request.get(`/parent/children/${id}/today`),

  getChildActivity: (id: number, days: number = 7) =>
    request.get(`/parent/children/${id}/activity`, { params: { days } }),

  createReport: (data: any) =>
    request.post('/parent/reports', data),

  createTimeLimit: (data: any) =>
    request.post('/parent/time-limits', data),

  createGoal: (data: any) =>
    request.post('/parent/goals', data),
};

// Teacher APIs
export const teacherApi = {
  getClasses: () =>
    request.get('/teacher/classes'),

  getClassStudents: (id: number) =>
    request.get(`/teacher/classes/${id}/students`),

  getClassStatistics: (id: number, subject?: string) =>
    request.get(`/teacher/classes/${id}/statistics`, {
      params: subject ? { subject } : {}
    }),

  getHomeworkList: (params?: any) =>
    request.get('/teacher/homework', { params }),

  createHomework: (data: any) =>
    request.post('/teacher/homework', data),

  updateHomework: (id: number, data: any) =>
    request.put(`/teacher/homework/${id}`, data),

  deleteHomework: (id: number) =>
    request.delete(`/teacher/homework/${id}`),

  publishHomework: (id: number) =>
    request.post(`/teacher/homework/${id}/publish`),

  closeHomework: (id: number) =>
    request.post(`/teacher/homework/${id}/close`),

  getHomeworkSubmissions: (id: number) =>
    request.get(`/teacher/homework/${id}/submissions`),

  gradeSubmission: (id: number, data: any) =>
    request.post(`/teacher/homework-submissions/${id}/grade`, data),

  getStudents: (params?: any) =>
    request.get('/teacher/students', { params }),

  getStudentPerformance: (params?: any) =>
    request.get('/teacher/students/performance', { params }),

  addStudentToClass: (classId: number, studentId: number) =>
    request.post(`/teacher/classes/${classId}/students`, { student_id: studentId }),

  removeStudentFromClass: (classId: number, studentId: number) =>
    request.delete(`/teacher/classes/${classId}/students/${studentId}`),

  getNotifications: (params?: any) =>
    request.get('/teacher/notifications', { params }),

  createNotification: (data: any) =>
    request.post('/teacher/notifications', data),

  updateNotification: (id: number, data: any) =>
    request.put(`/teacher/notifications/${id}`, data),

  deleteNotification: (id: number) =>
    request.delete(`/teacher/notifications/${id}`),

  sendNotification: (id: number) =>
    request.post(`/teacher/notifications/${id}/send`),

  getClassAnalytics: (classId: number, params?: any) =>
    request.get(`/teacher/classes/${classId}/analytics`, { params }),
};

// AI APIs
export const aiApi = {
  evaluateEssay: (data: any) =>
    request.post('/ai/essay/evaluate', data),

  evaluateSpeech: (data: any) =>
    request.post('/ai/speech/evaluate', data),

  recommendContent: (data: any) =>
    request.post('/ai/recommendations/content', data),

  answerQuestion: (data: any) =>
    request.post('/ai/questions/answer', data),

  chat: (data: any) =>
    request.post('/ai/chat', data),
};

export default {
  auth: authApi,
  content: contentApi,
  learning: learningApi,
  parent: parentApi,
  teacher: teacherApi,
  ai: aiApi,
};
