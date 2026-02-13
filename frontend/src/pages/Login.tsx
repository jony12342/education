import { useState } from 'react';
import { Form, Input, Button, Checkbox, Card, message, Tabs } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '@/services/api';
import type { LoginRequest } from '@/services/api';
import './styles/Login.css';

const { TabPane } = Tabs;

interface LoginForm {
  username: string;
  password: string;
  remember: boolean;
}

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || '/';

  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState<'account' | 'phone'>('account');

  const [form, setForm] = useState<LoginForm>({
    username: '',
    password: '',
    remember: true,
  });

  const handleLogin = async (values: LoginForm) => {
    try {
      setLoading(true);

      const loginData: LoginRequest = {
        username: values.username,
        password: values.password,
      };

      const response = await authApi.login(loginData);

      if (response.data.access_token) {
        // Store tokens
        localStorage.setItem('access_token', response.data.access_token);
        localStorage.setItem('refresh_token', response.data.refresh_token);
        localStorage.setItem('user_type', response.data.user_type || 'student');
        localStorage.setItem('remember', values.remember.toString());

        message.success('登录成功！');

        // Redirect based on user type
        const redirectPath = response.data.user_type === 'student'
          ? '/student'
          : response.data.user_type === 'parent'
          ? '/parent'
          : response.data.user_type === 'teacher'
          ? '/teacher'
          : '/student';

        setTimeout(() => {
          navigate(redirectPath, { replace: true });
        }, 500);
      }
    } catch (error: any) {
      console.error('Login failed:', error);
      message.error(error.response?.data?.detail || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  const onFinish = (values: LoginForm) => {
    setForm(values);
    handleLogin(values);
  };

  const handleBack = () => {
    navigate(from, { replace: true });
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <div className="logo-section">
            <div className="logo-icon">🎓</div>
            <div className="logo-text">
              <h1>智慧教育平台</h1>
              <p>Smart Education Platform</p>
            </div>
          </div>
          <Button
            type="text"
            icon={<span onClick={handleBack}>← 返回</span>}
            onClick={handleBack}
            style={{ fontSize: '14px' }}
          />
        </div>

        <Card className="login-card">
          <Tabs
            activeKey={loginType}
            onChange={(key: any) => setLoginType(key)}
            centered
            items={[
              {
                key: 'account',
                label: '账号登录',
              },
              {
                key: 'phone',
                label: '手机登录',
              },
            ]}
          >
            {/* Account Login */}
            <TabPane key="account">
              <Form
                name="login"
                initialValues={form}
                onFinish={onFinish}
                size="large"
                autoComplete="off"
              >
                <Form.Item
                  name="username"
                  rules={[
                    { required: true, message: '请输入用户名或邮箱' },
                    { min: 3, message: '用户名至少3个字符' },
                  ]}
                >
                  <Input
                    prefix={<UserOutlined style={{ color: 'rgba(0,0,0,0.3)' }} />}
                    placeholder="用户名 / 邮箱"
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  rules={[
                    { required: true, message: '请输入密码' },
                    { min: 6, message: '密码至少6个字符' },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined style={{ color: 'rgba(0,0,0,0.3)' }} />}
                    placeholder="密码"
                    size="large"
                  />
                </Form.Item>

                <Form.Item name="remember" valuePropName="checked">
                  <Checkbox>记住我</Checkbox>
                  <a className="forgot-password" href="/forgot-password">
                    忘记密码？
                  </a>
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    size="large"
                  >
                    登录
                  </Button>
                </Form.Item>

                <div className="login-tips">
                  <p>💡 测试账号：</p>
                  <div className="test-accounts">
                    <div className="test-account-item">
                      <span>学生：</span>
                      <span className="test-credential">student1 / 123456</span>
                    </div>
                    <div className="test-account-item">
                      <span>家长：</span>
                      <span className="test-credential">parent1 / 123456</span>
                    </div>
                    <div className="test-account-item">
                      <span>教师：</span>
                      <span className="test-credential">teacher1 / 123456</span>
                    </div>
                  </div>
                  <p style={{ marginTop: '12px', fontSize: '12px', color: '#8c8c8c' }}>
                    首次使用？请先注册账号
                  </p>
                </div>
              </Form>
            </TabPane>

            {/* Phone Login */}
            <TabPane key="phone">
              <Form
                name="phoneLogin"
                initialValues={form}
                onFinish={onFinish}
                size="large"
                autoComplete="off"
              >
                <Form.Item
                  name="phone"
                  rules={[
                    { required: true, message: '请输入手机号' },
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined style={{ color: 'rgba(0,0,0,0.3)' }} />}
                    placeholder="手机号"
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  name="code"
                  rules={[
                    { required: true, message: '请输入验证码' },
                    { len: 6, message: '验证码为6位数字' },
                  ]}
                >
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Input
                      placeholder="验证码"
                      size="large"
                      style={{ flex: 1 }}
                    />
                    <Button size="large">获取验证码</Button>
                  </div>
                </Form.Item>

                <Form.Item name="remember" valuePropName="checked">
                  <Checkbox>记住我</Checkbox>
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    size="large"
                  >
                    登录
                  </Button>
                </Form.Item>
              </Form>
            </TabPane>
          </Tabs>
        </Card>

        <div className="login-footer">
          <div className="register-link">
            还没有账号？
            <Button type="link" onClick={() => navigate('/register')}>
              立即注册
            </Button>
          </div>
          <div className="home-link">
            <Button type="link" onClick={() => navigate('/')}>
              返回首页
            </Button>
          </div>
        </div>
      </div>

      <div className="background-decoration">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
        <div className="circle circle-4"></div>
        <div className="circle circle-5"></div>
      </div>
    </div>
  );
};

export default Login;
