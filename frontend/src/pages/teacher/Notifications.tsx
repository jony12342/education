import { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
  Radio,
  DatePicker,
  List,
  Avatar,
  Badge,
  Statistic,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { teacherApi } from '@/services/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface Notification {
  id: number;
  title: string;
  content: string;
  type: 'homework' | 'announcement' | 'warning' | 'praise';
  target_type: 'all' | 'class' | 'student';
  target_ids?: number[];
  class_name?: string;
  student_names?: string[];
  created_at: string;
  status: 'draft' | 'sent' | 'scheduled';
  scheduled_at?: string;
  sent_at?: string;
  read_count: number;
  total_count: number;
  priority: 'low' | 'medium' | 'high';
}

const TeacherNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getNotifications({ page: 1, limit: 100 });
      setNotifications(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      message.error('加载通知失败');
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditing(false);
    form.resetFields();
    form.setFieldsValue({
      type: 'announcement',
      target_type: 'all',
      priority: 'medium',
      status: 'draft',
    });
    setModalVisible(true);
  };

  const handleEdit = (notification: Notification) => {
    setEditing(true);
    form.setFieldsValue({
      ...notification,
      scheduled_at: notification.scheduled_at ? dayjs(notification.scheduled_at) : null,
    });
    setModalVisible(true);
  };

  const handleDelete = async (notificationId: number) => {
    try {
      await teacherApi.deleteNotification(notificationId);
      message.success('删除成功');
      fetchNotifications();
    } catch (error) {
      console.error('Failed to delete notification:', error);
      message.error('删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const notificationData = {
        ...values,
        scheduled_at: values.scheduled_at ? values.scheduled_at.format('YYYY-MM-DD HH:mm:ss') : null,
      };

      if (editing) {
        await teacherApi.updateNotification(form.getFieldValue('id'), notificationData);
        message.success('更新成功');
      } else {
        await teacherApi.createNotification(notificationData);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchNotifications();
    } catch (error) {
      console.error('Failed to save notification:', error);
      message.error(editing ? '更新失败' : '创建失败');
    }
  };

  const handleSend = async (notificationId: number) => {
    try {
      await teacherApi.sendNotification(notificationId);
      message.success('发送成功');
      fetchNotifications();
    } catch (error) {
      console.error('Failed to send notification:', error);
      message.error('发送失败');
    }
  };

  const handlePreview = (notification: Notification) => {
    setSelectedNotification(notification);
    setPreviewVisible(true);
  };

  const getTypeTag = (type: string) => {
    const config: Record<string, { color: string; text: string; icon: string }> = {
      homework: { color: 'blue', text: '作业', icon: '📝' },
      announcement: { color: 'green', text: '公告', icon: '📢' },
      warning: { color: 'orange', text: '警告', icon: '⚠️' },
      praise: { color: 'magenta', text: '表扬', icon: '🏆' },
    };
    const c = config[type] || { color: 'default', text: type, icon: '📌' };
    return (
      <Tag color={c.color}>
        {c.icon} {c.text}
      </Tag>
    );
  };

  const getStatusTag = (status: string) => {
    const config: Record<string, { color: string; text: string }> = {
      draft: { color: 'default', text: '草稿' },
      sent: { color: 'success', text: '已发送' },
      scheduled: { color: 'processing', text: '定时发送' },
    };
    const c = config[status] || { color: 'default', text: status };
    return <Tag color={c.color}>{c.text}</Tag>;
  };

  const getPriorityTag = (priority: string) => {
    const config: Record<string, { color: string; text: string }> = {
      low: { color: 'default', text: '低' },
      medium: { color: 'processing', text: '中' },
      high: { color: 'error', text: '高' },
    };
    const c = config[priority] || { color: 'default', text: priority };
    return <Tag color={c.color}>{c.text}</Tag>;
  };

  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      ellipsis: true,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => getTypeTag(type),
    },
    {
      title: '接收对象',
      key: 'target',
      width: 150,
      render: (_: any, record: Notification) => (
        <div>
          {record.target_type === 'all' && <Tag color="blue">全体</Tag>}
          {record.target_type === 'class' && (
            <Tag color="cyan">{record.class_name || '指定班级'}</Tag>
          )}
          {record.target_type === 'student' && (
            <Tag>{record.student_names?.length || 0}名学生</Tag>
          )}
        </div>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: string) => getPriorityTag(priority),
    },
    {
      title: '阅读情况',
      key: 'read_stats',
      width: 150,
      render: (_: any, record: Notification) => (
        <Space>
          <EyeOutlined />
          <Text>
            {record.read_count}/{record.total_count}
          </Text>
          {record.total_count > 0 && (
            <Text type="secondary">
              ({Math.round((record.read_count / record.total_count) * 100)}%)
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 250,
      render: (_: any, record: Notification) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handlePreview(record)}
          >
            预览
          </Button>
          {record.status === 'draft' && (
            <Button
              type="link"
              icon={<SendOutlined />}
              onClick={() => handleSend(record.id)}
            >
              发送
            </Button>
          )}
          {record.status === 'draft' && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          )}
          <Popconfirm
            title="确定要删除这个通知吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>通知发布</Title>
            <Paragraph type="secondary">
              创建和管理各类通知公告
            </Paragraph>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              创建通知
            </Button>
          </Col>
        </Row>
      </div>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总通知数"
              value={notifications.length}
              prefix={<BellOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已发送"
              value={notifications.filter(n => n.status === 'sent').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="草稿"
              value={notifications.filter(n => n.status === 'draft').length}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="定时发送"
              value={notifications.filter(n => n.status === 'scheduled').length}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Notifications Table */}
      <Card>
        <Table
          dataSource={notifications}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条通知`,
          }}
        />
      </Card>

      {/* Create/Edit Notification Modal */}
      <Modal
        title={editing ? '编辑通知' : '创建通知'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="通知标题"
                name="title"
                rules={[{ required: true, message: '请输入通知标题' }]}
              >
                <Input placeholder="请输入通知标题" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="通知类型"
                name="type"
                rules={[{ required: true, message: '请选择通知类型' }]}
              >
                <Select placeholder="请选择类型">
                  <Option value="announcement">📢 公告</Option>
                  <Option value="homework">📝 作业提醒</Option>
                  <Option value="warning">⚠️ 警告</Option>
                  <Option value="praise">🏆 表扬</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="通知内容"
            name="content"
            rules={[{ required: true, message: '请输入通知内容' }]}
          >
            <TextArea rows={6} placeholder="请输入通知内容" showCount maxLength={500} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="接收对象"
                name="target_type"
                rules={[{ required: true, message: '请选择接收对象' }]}
              >
                <Radio.Group>
                  <Radio value="all">全体</Radio>
                  <Radio value="class">指定班级</Radio>
                  <Radio value="student">指定学生</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="优先级"
                name="priority"
                rules={[{ required: true, message: '请选择优先级' }]}
              >
                <Select placeholder="请选择优先级">
                  <Option value="low">低</Option>
                  <Option value="medium">中</Option>
                  <Option value="high">高</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item noStyle shouldUpdate={(prev, next) => prev.target_type !== next.target_type}>
            {({ getFieldValue }) =>
              getFieldValue('target_type') === 'class' ? (
                <Form.Item
                  label="选择班级"
                  name="class_id"
                  rules={[{ required: true, message: '请选择班级' }]}
                >
                  <Select mode="multiple" placeholder="请选择班级">
                    <Option value={1}>一年级1班</Option>
                    <Option value={2}>一年级2班</Option>
                    <Option value={3}>二年级1班</Option>
                  </Select>
                </Form.Item>
              ) : getFieldValue('target_type') === 'student' ? (
                <Form.Item
                  label="选择学生"
                  name="student_ids"
                  rules={[{ required: true, message: '请选择学生' }]}
                >
                  <Select mode="multiple" placeholder="请选择学生">
                    <Option value={1}>张三</Option>
                    <Option value={2}>李四</Option>
                    <Option value={3}>王五</Option>
                  </Select>
                </Form.Item>
              ) : null
            }
          </Form.Item>

          <Form.Item
            label="定时发送（可选）"
            name="scheduled_at"
          >
            <DatePicker
              showTime
              format="YYYY-MM-DD HH:mm"
              style={{ width: '100%' }}
              placeholder="选择发送时间，不选则立即保存为草稿"
            />
          </Form.Item>

          <Form.Item
            name="status"
            initialValue="draft"
            hidden
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        title="通知预览"
        open={previewVisible}
        onCancel={() => {
          setPreviewVisible(false);
          setSelectedNotification(null);
        }}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        {selectedNotification && (
          <Card>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div>
                <Title level={4}>{selectedNotification.title}</Title>
                <Space>
                  {getTypeTag(selectedNotification.type)}
                  {getPriorityTag(selectedNotification.priority)}
                  {getStatusTag(selectedNotification.status)}
                </Space>
              </div>

              <Paragraph style={{ fontSize: '16px' }}>
                {selectedNotification.content}
              </Paragraph>

              <Descriptions>
                <Descriptions.Item label="接收对象">
                  {selectedNotification.target_type === 'all' && '全体'}
                  {selectedNotification.target_type === 'class' && selectedNotification.class_name}
                  {selectedNotification.target_type === 'student' &&
                    `${selectedNotification.student_names?.length || 0}名学生`}
                </Descriptions.Item>
                <Descriptions.Item label="创建时间">
                  {dayjs(selectedNotification.created_at).format('YYYY-MM-DD HH:mm')}
                </Descriptions.Item>
                {selectedNotification.sent_at && (
                  <Descriptions.Item label="发送时间">
                    {dayjs(selectedNotification.sent_at).format('YYYY-MM-DD HH:mm')}
                  </Descriptions.Item>
                )}
                <Descriptions.Item label="阅读情况">
                  {selectedNotification.read_count}/{selectedNotification.total_count}
                  {' '}
                  ({Math.round((selectedNotification.read_count / selectedNotification.total_count) * 100)}%)
                </Descriptions.Item>
              </Descriptions>
            </Space>
          </Card>
        )}
      </Modal>
    </div>
  );
};

export default TeacherNotifications;
