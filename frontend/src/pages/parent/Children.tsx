import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  List,
  Tag,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Avatar,
  message,
  Empty,
  Popconfirm,
  Descriptions,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { parentApi, learningApi } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

const ParentChildren = () => {
  const navigate = useNavigate();
  const [children, setChildren] = useState<any[]>([]);
  const [childrenStats, setChildrenStats] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingChild, setEditingChild] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const response = await parentApi.getChildren();
      const childrenList = response.data?.items || [];
      setChildren(childrenList);

      // Fetch stats for each child
      const statsPromises = childrenList.map(async (child) => {
        try {
          const [streakResp, exerciseResp] = await Promise.all([
            learningApi.getLearningStreak(child.id),
            learningApi.getExerciseRecords({ days: 7, user_id: child.id }),
          ]);
          return {
            [child.id]: {
              streak: streakResp.data?.current_streak || 0,
              weeklyMinutes: exerciseResp.data?.total_study_minutes || 0,
              weeklyExercises: exerciseResp.data?.total_exercises || 0,
              accuracy: exerciseResp.data?.avg_accuracy || 0,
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
      console.error('Failed to fetch children:', error);
      message.error('加载孩子列表失败');
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingChild(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (child: any) => {
    setEditingChild(child);
    form.setFieldsValue({
      username: child.username,
      real_name: child.real_name,
      email: child.email,
      phone: child.phone,
      grade_level: child.grade_level,
    });
    setModalVisible(true);
  };

  const handleDelete = async (childId: number) => {
    try {
      await parentApi.removeChild(childId);
      message.success('删除成功');
      fetchChildren();
    } catch (error) {
      console.error('Failed to delete child:', error);
      message.error('删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingChild) {
        await parentApi.updateChild(editingChild.id, {
          real_name: values.real_name,
          email: values.email,
          phone: values.phone,
          grade_level: values.grade_level,
        });
        message.success('更新成功');
      } else {
        await parentApi.addChild({
          username: values.username,
          password: values.password,
          real_name: values.real_name,
          email: values.email,
          phone: values.phone,
          grade_level: values.grade_level,
        });
        message.success('添加成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchChildren();
    } catch (error) {
      console.error('Failed to save child:', error);
      message.error(editingChild ? '更新失败' : '添加失败');
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>孩子管理</Title>
            <Paragraph type="secondary">
              管理你的孩子和他们的学习情况
            </Paragraph>
          </Col>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              添加孩子
            </Button>
          </Col>
        </Row>
      </div>

      {/* Children List */}
      <Row gutter={[16, 16]}>
        {children.map((child) => {
          const stats = childrenStats[child.id] || {};
          return (
            <Col xs={24} lg={12} key={child.id}>
              <Card
                loading={loading}
                hoverable
                actions={[
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(child)}
                  >
                    编辑
                  </Button>,
                  <Popconfirm
                    title="确认删除"
                    description="确定要删除这个孩子吗？"
                    onConfirm={() => handleDelete(child.id)}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                    >
                      删除
                    </Button>
                  </Popconfirm>,
                  <Button
                    type="primary"
                    onClick={() => navigate(`/parent/monitor?child_id=${child.id}`)}
                  >
                    查看详情
                  </Button>,
                ]}
              >
                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                  <Avatar size={80} icon={<UserOutlined />} src={child.avatar_url} />
                  <Title level={4} style={{ marginTop: '12px', margin: 0 }}>
                    {child.real_name || child.username}
                  </Title>
                  <Tag color="blue">{child.grade_level}</Tag>
                </div>

                <Descriptions column={1} size="small">
                  <Descriptions.Item label={<MailOutlined />}>
                    {child.email || '未设置'}
                  </Descriptions.Item>
                  <Descriptions.Item label={<PhoneOutlined />}>
                    {child.phone || '未设置'}
                  </Descriptions.Item>
                  <Descriptions.Item label={<ClockCircleOutlined />}>
                    连续学习 {stats.streak || 0} 天
                  </Descriptions.Item>
                  <Descriptions.Item label={<TrophyOutlined />}>
                    本周学习 {stats.weeklyMinutes || 0} 分钟
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
          );
        })}
      </Row>

      {children.length === 0 && !loading && (
        <Card>
          <Empty
            description="还没有添加孩子"
            style={{ padding: '60px 0' }}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              添加第一个孩子
            </Button>
          </Empty>
        </Card>
      )}

      {/* Add/Edit Modal */}
      <Modal
        title={editingChild ? '编辑孩子信息' : '添加孩子'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          {!editingChild && (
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
          )}

          {!editingChild && (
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
          )}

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
            <Input placeholder="请输入邮箱地址（可选）" />
          </Form.Item>

          <Form.Item
            label="手机号"
            name="phone"
            rules={[
              { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
            ]}
          >
            <Input placeholder="请输入手机号（可选）" />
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

export default ParentChildren;
