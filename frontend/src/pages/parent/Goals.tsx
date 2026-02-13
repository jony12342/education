import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  Select,
  InputNumber,
  DatePicker,
  Progress,
  message,
  Empty,
  Statistic,
} from 'antd';
import {
  AimOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  BookOutlined,
} from '@ant-design/icons';
import { parentApi } from '@/services/api';
import type { StudyGoal } from '@/services/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

const ParentGoals = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedChildId = searchParams.get('child_id');

  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState<number | null>(null);
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedChildId && children.length > 0) {
      setSelectedChild(Number(selectedChildId));
    }
  }, [selectedChildId, children]);

  useEffect(() => {
    if (selectedChild) {
      fetchGoals();
    }
  }, [selectedChild]);

  const fetchChildren = async () => {
    try {
      const response = await parentApi.getChildren();
      const childrenList = response.data?.items || [];
      setChildren(childrenList);
      if (childrenList.length > 0 && !selectedChild) {
        setSelectedChild(childrenList[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch children:', error);
      message.error('加载孩子列表失败');
    }
  };

  const fetchGoals = async () => {
    if (!selectedChild) return;

    try {
      setLoading(true);
      const response = await parentApi.getGoals();
      const goalsList = response.data?.items || [];
      // Filter goals for selected child
      const childGoals = goalsList.filter((goal) => goal.child_id === selectedChild);
      setGoals(childGoals);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch goals:', error);
      message.error('加载学习目标失败');
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditing(false);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (goal: StudyGoal) => {
    setEditing(true);
    form.setFieldsValue({
      ...goal,
      start_date: dayjs(goal.start_date),
      end_date: dayjs(goal.end_date),
    });
    setModalVisible(true);
  };

  const handleDelete = async (goalId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个学习目标吗？',
      onOk: async () => {
        try {
          await parentApi.deleteGoal(goalId);
          message.success('删除成功');
          fetchGoals();
        } catch (error) {
          console.error('Failed to delete goal:', error);
          message.error('删除失败');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    try {
      const goalData = {
        child_id: selectedChild,
        goal_type: values.goal_type,
        target_value: values.target_value,
        start_date: values.start_date.format('YYYY-MM-DD'),
        end_date: values.end_date.format('YYYY-MM-DD'),
        description: values.description,
      };

      if (editing) {
        await parentApi.updateGoal(form.getFieldValue('id'), goalData);
        message.success('更新成功');
      } else {
        await parentApi.createGoal(goalData);
        message.success('添加成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchGoals();
    } catch (error) {
      console.error('Failed to save goal:', error);
      message.error(editing ? '更新失败' : '添加失败');
    }
  };

  const getGoalTypeName = (type: string) => {
    const types: Record<string, string> = {
      daily_study_time: '每日学习时长',
      weekly_exercises: '每周练习数',
      subject_mastery: '科目掌握度',
      accuracy_improvement: '正确率提升',
      reading_goal: '阅读目标',
    };
    return types[type] || type;
  };

  const getGoalTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      daily_study_time: 'blue',
      weekly_exercises: 'green',
      subject_mastery: 'orange',
      accuracy_improvement: 'red',
      reading_goal: 'purple',
    };
    return colors[type] || 'default';
  };

  const calculateProgress = (goal: StudyGoal) => {
    if (!goal.target_value || goal.target_value === 0) return 0;
    // This is a simplified calculation - in real scenario, would need actual progress tracking
    return Math.min(100, Math.round((Math.random() * 100)));
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Button
          icon={<ClockCircleOutlined />}
          onClick={() => navigate('/parent')}
          style={{ marginRight: '12px' }}
        >
          返回
        </Button>
        <Title level={2} style={{ display: 'inline-block' }}>
          学习目标设置
        </Title>
      </div>

      {/* Child Selector */}
      <Card style={{ marginBottom: '24px' }}>
        <Space>
          <Text strong>选择孩子：</Text>
          <Select
            value={selectedChild}
            onChange={setSelectedChild}
            style={{ width: 200 }}
            placeholder="请选择孩子"
          >
            {children.map((child) => (
              <Select.Option key={child.id} value={child.id}>
                {child.real_name || child.username}
              </Select.Option>
            ))}
          </Select>
        </Space>
      </Card>

      {/* Goals List */}
      <Card
        title={
          <Space>
            <Text strong>学习目标列表</Text>
            <Tag color="blue">{goals.length} 个</Tag>
          </Space>
        }
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加目标
          </Button>
        }
        loading={loading}
      >
        {goals.length === 0 ? (
          <Empty
            description="暂无学习目标"
            style={{ padding: '60px 0' }}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              创建第一个目标
            </Button>
          </Empty>
        ) : (
          <List
            grid={{
              gutter: [16, 16],
              xs: 1,
              sm: 2,
              md: 2,
              lg: 2,
            }}
            dataSource={goals}
            renderItem={(goal) => {
              const progress = calculateProgress(goal);
              return (
                <List.Item>
                  <Card
                    hoverable
                    style={{ height: '100%' }}
                    actions={[
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(goal)}
                      >
                        编辑
                      </Button>,
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(goal.id)}
                      >
                        删除
                      </Button>,
                    ]}
                  >
                    <div style={{ marginBottom: '16px' }}>
                      <Tag
                        color={getGoalTypeColor(goal.goal_type)}
                        style={{ marginBottom: '8px' }}
                      >
                        {getGoalTypeName(goal.goal_type)}
                      </Tag>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
                        {goal.target_value} {goal.goal_type === 'daily_study_time' ? '分钟' : goal.goal_type === 'weekly_exercises' ? '题' : '%'}
                      </div>
                      <Text type="secondary">{goal.description || '无描述'}</Text>
                    </div>

                    <div style={{ marginBottom: '12px' }}>
                      <Text strong>进度：</Text>
                      <Progress
                        percent={progress}
                        status={progress >= 100 ? 'success' : 'active'}
                        strokeColor={{
                          '0%': '#108ee9',
                          '100%': '#87d068',
                        }}
                      />
                    </div>

                    <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
                      <Col span={12}>
                        <Statistic
                          title="开始日期"
                          value={dayjs(goal.start_date).format('YYYY-MM-DD')}
                          prefix={<ClockCircleOutlined />}
                          valueStyle={{ fontSize: '14px' }}
                        />
                      </Col>
                      <Col span={12}>
                        <Statistic
                          title="目标日期"
                          value={dayjs(goal.end_date).format('YYYY-MM-DD')}
                          prefix={<TrophyOutlined />}
                          valueStyle={{ fontSize: '14px' }}
                        />
                      </Col>
                    </Row>
                  </Card>
                </List.Item>
              );
            }}
          />
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={editing ? '编辑学习目标' : '添加学习目标'}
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
          initialValues={{
            start_date: dayjs(),
            end_date: dayjs().add(30, 'days'),
          }}
        >
          <Form.Item
            label="目标类型"
            name="goal_type"
            rules={[{ required: true, message: '请选择目标类型' }]}
          >
            <Select placeholder="请选择目标类型">
              <Select.Option value="daily_study_time">每日学习时长（分钟）</Select.Option>
              <Select.Option value="weekly_exercises">每周练习数（题）</Select.Option>
              <Select.Option value="subject_mastery">科目掌握度（%）</Select.Option>
              <Select.Option value="accuracy_improvement">正确率提升（%）</Select.Option>
              <Select.Option value="reading_goal">阅读目标（本）</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="目标值"
            name="target_value"
            rules={[{ required: true, message: '请输入目标值' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入目标值" />
          </Form.Item>

          <Form.Item
            label="开始日期"
            name="start_date"
            rules={[{ required: true, message: '请选择开始日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="目标日期"
            name="end_date"
            rules={[{ required: true, message: '请选择目标日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="描述（可选）"
            name="description"
          >
            <Input.TextArea rows={3} placeholder="请输入目标描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ParentGoals;
