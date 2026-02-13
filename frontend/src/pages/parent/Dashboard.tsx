import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  List,
  Avatar,
  Button,
  Statistic,
  Progress,
  Tag,
  Space,
  Empty,
  Spin,
  message,
  Modal,
  Form,
  Input,
  Select,
} from 'antd';
import {
  PlusOutlined,
  EyeOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  BookOutlined,
  CheckCircleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth';
import { parentApi, learningApi } from '@/services/api';
import type { User } from '@/services/api';

const { Title, Paragraph, Text } = Typography;

const ParentDashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, userType } = useAuth();
  const [children, setChildren] = useState<User[]>([]);
  const [childrenStats, setChildrenStats] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(true);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (isAuthenticated && userType === 'parent') {
      fetchChildrenData();
    }
  }, [isAuthenticated, userType]);

  const fetchChildrenData = async () => {
    try {
      setLoading(true);

      // Fetch children list
      const response = await parentApi.getChildren();
      const childrenList = response.data?.items || [];
      setChildren(childrenList);

      // Fetch stats for each child
      const statsPromises = childrenList.map(async (child: User) => {
        try {
          const [streakResp, exerciseResp] = await Promise.all([
            learningApi.getLearningStreak(),
            learningApi.getExerciseRecords({ days: 7, user_id: child.id }),
          ]);

          return {
            [child.id]: {
              streak: streakResp?.current_streak || 0,
              weeklyMinutes: exerciseResp?.total_study_minutes || 0,
              weeklyExercises: exerciseResp?.total_exercises || 0,
              accuracy: exerciseResp?.avg_accuracy || 0,
            },
          };
        } catch (error) {
          return { [child.id]: { streak: 0, weeklyMinutes: 0, weeklyExercises: 0, accuracy: 0 } };
        }
      });

      const statsArray = await Promise.all(statsPromises);
      const statsMap = statsArray.reduce((acc, curr) => ({ ...acc, ...curr }), {});
      setChildrenStats(statsMap);

      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch children data:', error);
      message.error('加载孩子数据失败');
      setLoading(false);
    }
  };

  const handleAddChild = async (values: any) => {
    try {
      await parentApi.addChild({
        username: values.username,
        password: values.password,
        real_name: values.real_name,
        email: values.email,
        phone: values.phone,
        grade_level: values.grade_level,
      });

      message.success('添加孩子成功');
      setAddModalVisible(false);
      form.resetFields();
      fetchChildrenData();
    } catch (error) {
      console.error('Failed to add child:', error);
      message.error('添加失败，请重试');
    }
  };

  const handleViewChild = (childId: number) => {
    navigate(`/parent/monitor?child_id=${childId}`);
  };

  if (!isAuthenticated || userType !== 'parent') {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <Typography.Title level={2}>请先登录</Typography.Title>
        <Typography.Paragraph>家长端功能需要登录后才能访问</Typography.Paragraph>
        <Button type="primary" onClick={() => navigate('/login')}>
          前往登录
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>家长中心</Title>
            <Paragraph type="secondary">管理孩子的学习情况</Paragraph>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAddModalVisible(true)}
            >
              添加孩子
            </Button>
          </Col>
        </Row>
      </div>

      {/* Children Statistics */}
      {children.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="孩子总数"
                value={children.length}
                prefix={<UserOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="本周总学习时长"
                value={Object.values(childrenStats).reduce((sum: number, s: any) => sum + (s?.weeklyMinutes || 0), 0)}
                suffix="分钟"
                prefix={<ClockCircleOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="本周总练习数"
                value={Object.values(childrenStats).reduce((sum: number, s: any) => sum + (s?.weeklyExercises || 0), 0)}
                prefix={<BookOutlined style={{ color: '#faad14' }} />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="平均正确率"
                value={children.length > 0
                  ? Math.round(Object.values(childrenStats).reduce((sum: number, s: any) => sum + (s?.accuracy || 0), 0) / children.length)
                  : 0}
                suffix="%"
                prefix={<TrophyOutlined style={{ color: '#722ed1' }} />}
                valueStyle={{ color: '#722ed1' }}
                precision={1}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Children List */}
      <Card
        title={
          <Space>
            <Text>我的孩子</Text>
            <Tag color="blue">{children.length} 人</Tag>
          </Space>
        }
        loading={loading}
      >
        {children.length === 0 ? (
          <Empty
            description="还没有添加孩子"
            style={{ padding: '60px 0' }}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalVisible(true)}>
              添加第一个孩子
            </Button>
          </Empty>
        ) : (
          <List
            grid={{
              gutter: 16,
              xs: 1,
              sm: 2,
              md: 2,
              lg: 3,
              xl: 3,
              xxl: 3,
            }}
            dataSource={children}
            renderItem={(child) => {
              const stats = childrenStats[child.id] || {};
              return (
                <List.Item>
                  <Card
                    hoverable
                    style={{ height: '100%' }}
                    actions={[
                      <Button
                        type="primary"
                        icon={<EyeOutlined />}
                        onClick={() => handleViewChild(child.id)}
                      >
                        查看详情
                      </Button>,
                    ]}
                  >
                    <Card.Meta
                      avatar={
                        <Avatar
                          size={64}
                          src={child.avatar_url}
                          icon={<UserOutlined />}
                        />
                      }
                      title={
                        <Space>
                          <Text strong>{child.real_name || child.username}</Text>
                          {child.grade_level && (
                            <Tag color="blue">{child.grade_level}</Tag>
                          )}
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                          <Text type="secondary">{child.email || child.phone}</Text>

                          <div style={{ marginTop: '12px' }}>
                            <Row gutter={[8, 8]}>
                              <Col span={12}>
                                <div style={{ textAlign: 'center' }}>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1890ff' }}>
                                    {stats.streak || 0}
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#8c8c8c' }}>连续学习(天)</div>
                                </div>
                              </Col>
                              <Col span={12}>
                                <div style={{ textAlign: 'center' }}>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#52c41a' }}>
                                    {stats.weeklyMinutes || 0}
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#8c8c8c' }}>本周学习(分钟)</div>
                                </div>
                              </Col>
                            </Row>
                          </div>

                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <Text type="secondary" style={{ fontSize: '12px' }}>本周正确率</Text>
                              <Text style={{ fontSize: '12px', fontWeight: 'bold' }}>
                                {stats.accuracy || 0}%
                              </Text>
                            </div>
                            <Progress
                              percent={stats.accuracy || 0}
                              size="small"
                              status="active"
                              strokeColor="#52c41a"
                            />
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              <BookOutlined /> {stats.weeklyExercises || 0} 次练习
                            </Text>
                          </div>
                        </Space>
                      }
                    />
                  </Card>
                </List.Item>
              );
            }}
          />
        )}
      </Card>

      {/* Add Child Modal */}
      <Modal
        title="添加孩子"
        open={addModalVisible}
        onCancel={() => {
          setAddModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddChild}
        >
          <Form.Item
            label="用户名"
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '用户名至少3个字符' },
            ]}
          >
            <Input placeholder="请输入孩子登录用的用户名" />
          </Form.Item>

          <Form.Item
            label="密码"
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码至少6个字符' },
            ]}
          >
            <Input.Password placeholder="请输入密码" />
          </Form.Item>

          <Form.Item
            label="真实姓名"
            name="real_name"
            rules={[{ required: true, message: '请输入真实姓名' }]}
          >
            <Input placeholder="请输入孩子的真实姓名" />
          </Form.Item>

          <Form.Item
            label="邮箱"
            name="email"
            rules={[
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="请输入邮箱地址(可选)" />
          </Form.Item>

          <Form.Item
            label="手机号"
            name="phone"
            rules={[
              { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
            ]}
          >
            <Input placeholder="请输入手机号(可选)" />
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
        </Form>
      </Modal>
    </div>
  );
};

export default ParentDashboard;
