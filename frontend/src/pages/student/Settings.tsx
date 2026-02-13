import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Form,
  Input,
  Select,
  Switch,
  Button,
  message,
  Avatar,
  Upload,
  Divider,
  Space,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  SaveOutlined,
  LockOutlined,
  BellOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/services/api';
import type { UpdateProfileRequest } from '@/services/api';

const { Title, Text } = Typography;

const StudentSettings = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSaveProfile = async (values: any) => {
    try {
      setLoading(true);
      const updateData: UpdateProfileRequest = {
        real_name: values.real_name,
        email: values.email,
        phone: values.phone,
        grade_level: values.grade_level,
      };

      await authApi.updateProfile(updateData);
      message.success('保存成功');
      setLoading(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
      message.error('保存失败，请重试');
      setLoading(false);
    }
  };

  const handlePasswordChange = async (values: any) => {
    try {
      setLoading(true);
      await authApi.changePassword({
        old_password: values.old_password,
        new_password: values.new_password,
      });
      message.success('密码修改成功');
      form.resetFields(['old_password', 'new_password', 'confirm_password']);
      setLoading(false);
    } catch (error) {
      console.error('Failed to change password:', error);
      message.error('密码修改失败');
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>个人设置</Title>
        <Text type="secondary">管理你的个人信息和偏好设置</Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* Profile Settings */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <UserOutlined />
                <Text strong>个人信息</Text>
              </Space>
            }
          >
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <Avatar size={80} icon={<UserOutlined />} />
              <Upload
                style={{ marginTop: '8px' }}
                showUploadList={false}
              >
                <Button icon={<UploadOutlined />} size="small">
                  更换头像
                </Button>
              </Upload>
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSaveProfile}
              initialValues={{
                username: 'student001',
                real_name: '',
                email: '',
                phone: '',
                grade_level: 'g5',
              }}
            >
              <Form.Item label="用户名" name="username">
                <Input disabled />
              </Form.Item>

              <Form.Item
                label="真实姓名"
                name="real_name"
                rules={[{ required: true, message: '请输入真实姓名' }]}
              >
                <Input prefix={<UserOutlined />} placeholder="请输入真实姓名" />
              </Form.Item>

              <Form.Item
                label="邮箱"
                name="email"
                rules={[
                  { type: 'email', message: '请输入有效的邮箱地址' },
                ]}
              >
                <Input prefix={<MailOutlined />} placeholder="请输入邮箱" />
              </Form.Item>

              <Form.Item
                label="手机号"
                name="phone"
                rules={[
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
                ]}
              >
                <Input prefix={<PhoneOutlined />} placeholder="请输入手机号" />
              </Form.Item>

              <Form.Item
                label="年级"
                name="grade_level"
                rules={[{ required: true, message: '请选择年级' }]}
              >
                <Select placeholder="请选择年级">
                  <Select.Option value="k1">幼儿园小班</Select.Option>
                  <Select.Option value="k2">幼儿园中班</Select.Option>
                  <Select.Option value="k3">幼儿园大班</Select.Option>
                  <Select.Option value="g1">一年级</Select.Option>
                  <Select.Option value="g2">二年级</Select.Option>
                  <Select.Option value="g3">三年级</Select.Option>
                  <Select.Option value="g4">四年级</Select.Option>
                  <Select.Option value="g5">五年级</Select.Option>
                  <Select.Option value="g6">六年级</Select.Option>
                  <Select.Option value="g7">七年级</Select.Option>
                  <Select.Option value="g8">八年级</Select.Option>
                  <Select.Option value="g9">九年级</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={loading}
                  block
                >
                  保存个人信息
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* Password & Security */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <LockOutlined />
                <Text strong>安全设置</Text>
              </Space>
            }
          >
            <Form
              layout="vertical"
              onFinish={handlePasswordChange}
            >
              <Form.Item
                label="当前密码"
                name="old_password"
                rules={[{ required: true, message: '请输入当前密码' }]}
              >
                <Input.Password placeholder="请输入当前密码" />
              </Form.Item>

              <Form.Item
                label="新密码"
                name="new_password"
                rules={[
                  { required: true, message: '请输入新密码' },
                  { min: 6, message: '密码至少6个字符' },
                ]}
              >
                <Input.Password placeholder="请输入新密码（至少6个字符）" />
              </Form.Item>

              <Form.Item
                label="确认新密码"
                name="confirm_password"
                dependencies={['new_password']}
                rules={[
                  { required: true, message: '请再次输入新密码' },
                  ({ getFieldValue }) => ({
                    validator(_, value) => {
                      if (!value || getFieldValue('new_password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的密码不一致'));
                    },
                  }),
                ]}
              >
                <Input.Password placeholder="请再次输入新密码" />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={loading}
                  block
                >
                  修改密码
                </Button>
              </Form.Item>
            </Form>

            <Divider />

            <Button danger block onClick={handleLogout}>
              退出登录
            </Button>
          </Card>
        </Col>
      </Row>

      {/* Notification Preferences */}
      <Card
        title={
          <Space>
            <BellOutlined />
            <Text strong>通知设置</Text>
          </Space>
        }
        style={{ marginTop: '24px' }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>作业提醒</Text></div>
                <div><Text type="secondary">新作业发布时通知</Text></div>
              </div>
              <Switch defaultChecked />
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>学习提醒</Text></div>
                <div><Text type="secondary">每日学习计划提醒</Text></div>
              </div>
              <Switch defaultChecked />
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>成就通知</Text></div>
                <div><Text type="secondary">获得新成就时通知</Text></div>
              </div>
              <Switch defaultChecked />
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>系统消息</Text></div>
                <div><Text type="secondary">接收系统通知和公告</Text></div>
              </div>
              <Switch defaultChecked />
            </div>
          </Col>
        </Row>
      </Card>

      {/* Study Preferences */}
      <Card
        title={<Text strong>学习偏好</Text strong>}
        style={{ marginTop: '24px' }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>每日学习目标</Text></div>
                <div><Text type="secondary">设置每日学习时长目标</Text></div>
              </div>
              <Select defaultValue="60" style={{ width: '120px' }}>
                <Select.Option value="30">30分钟</Select.Option>
                <Select.Option value="60">60分钟</Select.Option>
                <Select.Option value="90">90分钟</Select.Option>
                <Select.Option value="120">120分钟</Select.Option>
              </Select>
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>每日练习目标</Text></div>
                <div><Text type="secondary">设置每日练习题目数</Text></div>
              </div>
              <Select defaultValue="10" style={{ width: '120px' }}>
                <Select.Option value="5">5题</Select.Option>
                <Select.Option value="10">10题</Select.Option>
                <Select.Option value="20">20题</Select.Option>
                <Select.Option value="30">30题</Select.Option>
              </Select>
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>自动播放视频</Text></div>
                <div><Text type="secondary">课程视频自动播放</Text></div>
              </div>
              <Switch defaultChecked />
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0' }}>
              <div>
                <div><Text strong>显示解题提示</Text></div>
                <div><Text type="secondary">练习时显示提示</Text></div>
              </div>
              <Switch defaultChecked />
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default StudentSettings;
