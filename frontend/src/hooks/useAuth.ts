import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import { authApi, learningApi, contentApi } from '@/services/api';
import type { LoginRequest } from '@/services/api';

/**
 * Custom hook to manage authentication state and requests
 */
export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const type = localStorage.getItem('user_type');
    setIsAuthenticated(!!token);
    setUserType(type);
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      setLoading(true);
      const response = await authApi.login(credentials);

      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
        localStorage.setItem('refresh_token', response.data.refresh_token);
        localStorage.setItem('user_type', response.data.user_type || 'student');
        localStorage.setItem('username', credentials.username);

        setIsAuthenticated(true);
        setUserType(response.data.user_type || 'student');

        message.success('登录成功！');
        return { success: true, data: response.data };
      } else {
        message.error('登录失败，请检查用户名和密码');
        return { success: false, error: '登录失败' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      message.error('登录失败，请稍后重试');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token') || '';
      await authApi.logout(refreshToken);

      localStorage.clear();
      setIsAuthenticated(false);
      setUserType(null);

      message.success('已退出登录');
      window.location.href = '/login';
    } catch (error: any) {
      console.error('Logout error:', error);
      message.error('退出失败，请重试');
    }
  }, []);

  const refreshToken = async () => {
    const token = localStorage.getItem('refresh_token');
    if (!token) return false;

    try {
      const response = await authApi.refreshToken(token);

      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Refresh token error:', error);
      return false;
    }
  };

  return {
    isAuthenticated,
    userType,
    loading,
    login,
    logout,
    refreshToken,
  };
};
