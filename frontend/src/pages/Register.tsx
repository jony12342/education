import { useState } from 'react';
import { Form, Input, Button, Card, message, Steps, Progress } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/services/api';
import type { RegisterData } from '@/services/api';
import './styles/Register.css';

const { Step } = Steps;

interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  code: string;
  real_name: string;
  user_type: 'student' | 'parent' | 'teacher';
  agree: boolean;
}

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const [form, setForm] = useState<RegisterForm>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    code: '',
    real_name: '',
    user_type: 'student',
    agree: false,
  });

  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    color: '#d9d9d9',
    text: '',
  });

  const checkPasswordStrength = (password: string) => {
    let score = 0;
    let text = '';
    let color = '#d9d9d9';

    if (password.length >= 8) {
      score += 1;
    }
    if (/[a-z]/.test(password)) {
      score += 1;
    }
    if (/[A-Z]/.test(password)) {
      score += 1;
    }
    if (/[0-9]/.test(password)) {
      score += 1;
    }

    if (score <= 1) {
      text = '弱';
      color = '#ff4d4f';
    } else if (score <= 2) {
      text = '中等';
      color = '#faad14';
    } else if (score >= 3) {
      text = '强';
      color = '#52c41a';
    }

    setPasswordStrength({ score, text, color });
  };

  const handleRegister = async () => {
    try {
      setLoading(true);

      // Validate
      if (!form.agree) {
        message.error('请阅读并同意用户协议和隐私政策');
        return;
      }

      if (form.password !== form.confirmPassword) {
        message.error('两次输入的密码不一致');
        return;
      }

      if (passwordStrength.score < 2) {
        message.error('密码强度太弱，请使用更强的密码');
        return;
      }

      const registerData: RegisterData = {
        username: form.username,
        email: form.email,
        password: form.password,
        user_type: form.user_type,
        phone: form.phone,
        real_name: form.real_name,
      };

      const response = await authApi.register(registerData);

      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
        localStorage.setItem('refresh_token', response.data.refresh_token);
        localStorage.setItem('user_type', form.user_type);

        message.success('注册成功！');

        const redirectPath = form.user_type === 'student'
          ? '/student'
          : form.user_type === 'parent'
          ? '/parent'
          : '/teacher';

        setTimeout(() => {
          navigate(redirectPath, { replace: true });
        }, 1000);
      }
    } catch (error: any) {
      console.error('Register failed:', error);
      message.error(error.response?.data?.detail || '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <div className="register-header">
          <div className="logo-section">
            <div className="logo-icon">🎓</div>
            <div className="logo-text">
              <h1>创建账号</h1>
              <p>Join Smart Education Platform</p>
            </div>
          </div>
          <Button
            type="text"
            onClick={() => navigate('/login')}
            style={{ fontSize: '14px', color: 'white' }}
          >
            ← 返回登录
          </Button>
        </div>

        <Card className="register-card">
          <Steps current={currentStep} className="register-steps">
            <Step title="账号信息" />
            <Step title="设置密码" />
            <Step title="选择身份" />
            <Step title="完成注册" />
          </Steps>

          {/* Step 1: Account Information */}
          {currentStep === 0 && (
            <div className="step-content">
              <Form
                layout="vertical"
                initialValues={form}
                onValuesChange={(changes: any) => setForm({ ...form, ...changes })}
                size="large"
              >
                <Form.Item
                  name="username"
                  label="用户名"
                  rules={[
                    { required: true, message: '请输入用户名' },
                    { min: 3, message: '用户名至少3个字符' },
                    { max: 20, message: '用户名最多20个字符' },
                    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' },
                  ]}
                >
                  <Input
                    prefix={<UserOutlined />}
                    placeholder="请输入用户名"
                  />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="邮箱地址"
                  rules={[
                    { required: true, message: '请输入邮箱' },
                    { type: 'email', message: '请输入有效的邮箱地址' },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined />}
                    placeholder="用于找回密码"
                  />
                </Form.Item>

                <Form.Item
                  name="real_name"
                  label="真实姓名"
                  rules={[
                    { required: true, message: '请输入真实姓名' },
                    { min: 2, message: '姓名至少2个字符' },
                    { max: 20, message: '姓名最多20个字符' },
                  ]}
                >
                  <Input
                    prefix={<IdcardOutlined />}
                    placeholder="请输入真实姓名"
                  />
                </Form.Item>

                <Form.Item>
                  name="phone"
                  label="手机号（可选）"
                  rules={[
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                  ]}
                >
                  <Input
                    prefix={<IdcardOutlined />}
                    placeholder="用于接收通知"
                  />
                </Form.Item>

                <Form.Item>
                  name="user_type"
                  label="注册身份"
                  rules={[{ required: true, message: '请选择注册身份' }]}
                >
                  <div className="user-type-selector">
                    <div
                      className={`user-type-option ${form.user_type === 'student' ? 'selected' : ''}`}
                      onClick={() => setForm({ ...form, user_type: 'student' })}
                    >
                      <CheckCircleOutlined />
                      <div>
                        <div className="user-type-title">学生</div>
                        <div className="user-type-desc">我是学生，开始学习之旅</div>
                      </div>
                    </div>
                    <div
                      className={`user-type-option ${form.user_type === 'parent' ? 'selected' : ''}`}
                      onClick={() => setForm({ ...form, user_type: 'parent' })}
                    >
                      <CheckCircleOutlined />
                      <div>
                        <div className="user-type-title">家长</div>
                        <div className="user-type-desc">我是家长，管理孩子学习</div>
                      </div>
                    </div>
                    <div
                      className={`user-type-option ${form.user_type === 'teacher' ? 'selected' : ''}`}
                      onClick={() => setForm({ ...form, user_type: 'teacher' })}
                    >
                      <CheckCircleOutlined />
                      <div>
                        <div className="user-type-title">教师</div>
                        <div className="user-type-desc">我是教师，管理班级和教学</div>
                      </div>
                    </div>
                  </div>
                </Form.Item>

                <Form.Item>
                  style={{ marginTop: '24px' }}
                >
                  <Button
                    type="primary"
                    size="large"
                    onClick={nextStep}
                    block
                  >
                    下一步
                  </Button>
                </Form.Item>
              </Form>
            </div>
          )}

          {/* Step 2: Password Setup */}
          {currentStep === 1 && (
            <div className="step-content">
              <Form
                layout="vertical"
                onValuesChange={(changes: any) => setForm({ ...form, ...changes })}
                size="large"
              >
                <Form.Item
                  name="password"
                  label="设置密码"
                  rules={[
                    { required: true, message: '请输入密码' },
                    { min: 6, message: '密码至少6个字符' },
                    { max: 32, message: '密码最多32个字符' },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="请输入密码（6-32位）"
                    onChange={(e: any) => checkPasswordStrength(e.target.value)}
                  />
                </Form.Item>

                {form.password && (
                  <div className="password-strength">
                    <Progress
                      percent={(passwordStrength.score / 3) * 100}
                      strokeColor={passwordStrength.color}
                      showInfo={false}
                    />
                    <div className="strength-text" style={{ color: passwordStrength.color }}>
                      密码强度：{passwordStrength.text}
                    </div>
                  </div>
                )}

                <Form.Item
                  name="confirmPassword"
                  label="确认密码"
                  dependencies={['password']}
                  rules={[
                    { required: true, message: '请再次输入密码' },
                    ({ getFieldValue }: any) => ({
                      validator(_: any, value: any) {
                        return value === getFieldValue('password') ? Promise.reject(new Error('两次输入的密码不一致')) : Promise.resolve();
                      },
                    })}
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="请再次输入密码"
                  />
                </Form.Item>

                <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                  <Button size="large" onClick={prevStep}>
                    上一步
                  </Button>
                  <Button type="primary" size="large" onClick={nextStep}>
                    下一步
                  </Button>
                </div>
              </Form>
            </div>
          )}

          {/* Step 3: Confirm */}
          {currentStep === 2 && (
            <div className="step-content">
              <div className="confirm-info">
                <h3>确认注册信息</h3>
                <div className="info-item">
                  <span className="info-label">用户名：</span>
                  <span className="info-value">{form.username}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">邮箱：</span>
                  <span className="info-value">{form.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">真实姓名：</span>
                  <span className="info-value">{form.real_name}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">注册身份：</span>
                  <span className="info-value">
                    {form.user_type === 'student' && '学生'}
                    {form.user_type === 'parent' && '家长'}
                    {form.user_type === 'teacher' && '教师'}
                  </span>
                </div>
                {form.phone && (
                  <div className="info-item">
                    <span className="info-label">手机号：</span>
                    <span className="info-value">{form.phone}</span>
                  </div>
                )}
              </div>

              <Form.Item name="agree" valuePropName="checked">
                <Checkbox>
                  我已阅读并同意
                  <a href="/terms" target="_blank" className="terms-link">《用户协议》</a>
                  和
                  <a href="/privacy" target="_blank" className="terms-link">《隐私政策》</a>
                </Checkbox>
              </Form.Item>

              <Form.Item>
                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <Button size="large" onClick={prevStep}>
                    上一步
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleRegister}
                    loading={loading}
                    disabled={!form.agree}
                  >
                    {loading ? '注册中...' : '完成注册'}
                  </Button>
                </div>
              </Form.Item>
            </div>
          )}

          {/* Step 4: Success */}
          {currentStep === 3 && (
            <div className="step-content success-step">
              <div className="success-icon">✅</div>
              <h2>注册成功！</h2>
              <p>欢迎加入智慧教育平台</p>
              <p>您的账号已创建，现在可以开始使用了</p>
              <div className="success-actions">
                <Button type="primary" size="large" onClick={() => navigate('/login')}>
                  立即登录
                </Button>
                <Button size="large" onClick={() => navigate('/')}>
                  返回首页
                </Button>
              </div>
            </div>
          )}
        </Card>

        <div className="register-footer">
          <p className="footer-text">
            注册即表示您同意我们的
            <a href="/terms" target="_blank">服务条款</a>
            和
            <a href="/privacy" target="_blank">隐私政策</a>
          </p>
        </div>
      </div>

      <div className="background-decoration">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
        <div className="circle circle-4"></div>
        <div className="circle circle-5"></div>
        <div className="circle circle-6"></div>
      </div>
    </div>
  );
};

export default Register;
