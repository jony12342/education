import { useState, useCallback } from 'react';
import { message } from 'antd';
import { authApi, contentApi, learningApi, parentApi, teacherApi, aiApi } from '@/services/api';

/**
 * Custom hook to handle API requests with loading and error states
 */
export const useRequest = () => {
  const [loading, setLoading] = useState(false);

  const request = useCallback(async (
    apiCall: () => Promise<any>,
    errorMessage: string = '请求失败'
  ) => {
    try {
      setLoading(true);
      const response = await apiCall();
      setLoading(false);
      return response.data;
    } catch (error: any) {
      setLoading(false);
      const errorMsg = error?.response?.data?.detail || error?.message || errorMessage;
      message.error(errorMsg);
      throw error;
    }
  }, []);

  return { loading, request };
};

/**
 * Hook to fetch student data
 */
export const useStudentData = () => {
  const [stats, setStats] = useState({
    totalStudyMinutes: 0,
    exercisesCompleted: 0,
    avgAccuracy: 0,
    learningStreak: 0,
    completedLessons: 0,
    wrongQuestions: 0,
  });

  const [loading, setLoading] = useState(false);

  const fetchStudentData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [streakResp, exercisesResp, progressResp] = await Promise.all([
        learningApi.getLearningStreak(),
        learningApi.getExerciseRecords({ days: 7 }),
        contentApi.getCourses({ page: 1, limit: 10 }), // Get progress
      ]);

      setStats({
        totalStudyMinutes: exercisesResp?.total_study_minutes || 0,
        exercisesCompleted: exercisesResp?.total_exercises || 0,
        avgAccuracy: exercisesResp?.avg_accuracy || 0,
        learningStreak: streakResp?.current_streak || 0,
        completedLessons: progressResp?.completed_lessons || 0,
        wrongQuestions: 0,
      });

      setLoading(false);
    } catch (error: any) {
      console.error('Failed to fetch student data:', error);
      message.error('获取数据失败');
      setLoading(false);
    }
  };

  return { stats, loading, fetchStudentData, setStats };
};

/**
 * Hook to manage learning activities
 */
export const useLearningActivities = () => {
  const [activeActivity, setActiveActivity] = useState<string | null>(null);

  const startActivity = useCallback(async (activityType: string, contentId?: number) => {
    try {
      await learningApi.createExerciseRecord({
        activity_type,
        content_type: 'lesson',
        content_id: contentId,
        subject: 'math',
      });

      setActiveActivity(activityType);
      message.success('开始学习');
    } catch (error: any) {
      message.error('开始失败，请重试');
    }
  }, []);

  const endActivity = useCallback(async () => {
    // Logic to end activity
    setActiveActivity(null);
    message.success('学习完成');
  }, []);

  return {
    activeActivity,
    startActivity,
    endActivity,
  };
};
