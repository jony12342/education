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
  InputNumber,
  message,
  DatePicker,
  List,
  Avatar,
  Badge,
  Tabs,
  Statistic,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { teacherApi } from '@/services/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface Homework {
  id: number;
  title: string;
  description: string;
  class_id: number;
  class_name: string;
  subject: string;
  due_date: string;
  created_at: string;
  status: 'draft' | 'published' | 'closed';
  total_students: number;
  submitted_count: number;
  question_count: number;
}

interface HomeworkSubmission {
  id: number;
  homework_id: number;
  student_id: number;
  student_name: string;
  student_avatar?: string;
  submitted_at: string;
  score?: number;
  status: 'pending' | 'submitted' | 'graded';
  answers: any;
}

const TeacherHomework = () => {
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [gradingModalVisible, setGradingModalVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState<Homework | null>(null);
  const [form] = Form.useForm();
  const [gradingForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('list');

  useEffect(() => {
    fetchHomeworks();
  }, []);

  const fetchHomeworks = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getHomeworkList({ page: 1, limit: 100 });
      setHomeworks(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch homeworks:', error);
      message.error('加载作业失败');
      setLoading(false);
    }
  };

  const fetchSubmissions = async (homeworkId: number) => {
    try {
      setLoading(true);
      const response = await teacherApi.getHomeworkSubmissions(homeworkId);
      setSubmissions(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch submissions:', error);
      message.error('加载提交失败');
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditing(false);
    form.resetFields();
    form.setFieldsValue({
      due_date: dayjs().add(7, 'day'),
    });
    setModalVisible(true);
  };

  const handleEdit = (homework: Homework) => {
    setEditing(true);
    form.setFieldsValue({
      ...homework,
      due_date: dayjs(homework.due_date),
    });
    setModalVisible(true);
  };

  const handleDelete = async (homeworkId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个作业吗？',
      onOk: async () => {
        try {
          await teacherApi.deleteHomework(homeworkId);
          message.success('删除成功');
          fetchHomeworks();
        } catch (error) {
          console.error('Failed to delete homework:', error);
          message.error('删除失败');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    try {
      const homeworkData = {
        ...values,
        due_date: values.due_date.format('YYYY-MM-DD HH:mm:ss'),
      };

      if (editing) {
        await teacherApi.updateHomework(form.getFieldValue('id'), homeworkData);
        message.success('更新成功');
      } else {
        await teacherApi.createHomework(homeworkData);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchHomeworks();
    } catch (error) {
      console.error('Failed to save homework:', error);
      message.error(editing ? '更新失败' : '创建失败');
    }
  };

  const handlePublish = async (homeworkId: number) => {
    try {
      await teacherApi.publishHomework(homeworkId);
      message.success('发布成功');
      fetchHomeworks();
    } catch (error) {
      console.error('Failed to publish homework:', error);
      message.error('发布失败');
    }
  };

  const handleClose = async (homeworkId: number) => {
    try {
      await teacherApi.closeHomework(homeworkId);
      message.success('已关闭');
      fetchHomeworks();
    } catch (error) {
      console.error('Failed to close homework:', error);
      message.error('操作失败');
    }
  };

  const viewSubmissions = (homework: Homework) => {
    setSelectedHomework(homework);
    fetchSubmissions(homework.id);
    setActiveTab('submissions');
  };

  const handleGrade = (submission: HomeworkSubmission) => {
    gradingForm.setFieldsValue({
      submission_id: submission.id,
      score: submission.score,
      feedback: '',
    });
    setGradingModalVisible(true);
  };

  const submitGrade = async (values: any) => {
    try {
      await teacherApi.gradeSubmission(values.submission_id, {
        score: values.score,
        feedback: values.feedback,
      });
      message.success('评分成功');
      setGradingModalVisible(false);
      gradingForm.resetFields();
      if (selectedHomework) {
        fetchSubmissions(selectedHomework.id);
      }
    } catch (error) {
      console.error('Failed to grade submission:', error);
      message.error('评分失败');
    }
  };

  const getSubjectName = (subject: string) => {
    const names: Record<string, string> = {
      math: '数学',
      chinese: '语文',
      english: '英语',
      science: '科学',
    };
    return names[subject] || subject;
  };

  const getStatusTag = (status: string) => {
    const statusConfig: Record<string, { color: string; text: string }> = {
      draft: { color: 'default', text: '草稿' },
      published: { color: 'processing', text: '进行中' },
      closed: { color: 'success', text: '已结束' },
    };
    const config = statusConfig[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '作业标题',
      dataIndex: 'title',
      key: 'title',
      width: 200,
    },
    {
      title: '班级',
      dataIndex: 'class_name',
      key: 'class_name',
      width: 120,
    },
    {
      title: '科目',
      dataIndex: 'subject',
      key: 'subject',
      width: 100,
      render: (subject: string) => getSubjectName(subject),
    },
    {
      title: '截止时间',
      dataIndex: 'due_date',
      key: 'due_date',
      width: 180,
      render: (date: string) => (
        <Space>
          <ClockCircleOutlined />
          {dayjs(date).format('YYYY-MM-DD HH:mm')}
        </Space>
      ),
    },
    {
      title: '提交情况',
      key: 'submission',
      width: 150,
      render: (_: any, record: Homework) => (
        <Space>
          <Text type="secondary">
            {record.submitted_count}/{record.total_students}
          </Text>
          <Progress
            percent={Math.round((record.submitted_count / record.total_students) * 100)}
            size="small"
            style={{ width: 60 }}
          />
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
      title: '操作',
      key: 'actions',
      width: 280,
      render: (_: any, record: Homework) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => viewSubmissions(record)}
          >
            查看提交
          </Button>
          {record.status === 'draft' && (
            <Button
              type="link"
              icon={<SendOutlined />}
              onClick={() => handlePublish(record.id)}
            >
              发布
            </Button>
          )}
          {record.status === 'published' && (
            <Button
              type="link"
              onClick={() => handleClose(record.id)}
            >
              结束
            </Button>
          )}
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            disabled={record.status !== 'draft'}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const submissionColumns = [
    {
      title: '学生',
      key: 'student',
      width: 200,
      render: (_: any, record: HomeworkSubmission) => (
        <Space>
          <Avatar src={record.student_avatar} icon={<FileTextOutlined />}>
            {record.student_name?.charAt(0)}
          </Avatar>
          <Text strong>{record.student_name}</Text>
        </Space>
      ),
    },
    {
      title: '提交时间',
      dataIndex: 'submitted_at',
      key: 'submitted_at',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const config: Record<string, { color: string; text: string }> = {
          pending: { color: 'default', text: '未提交' },
          submitted: { color: 'processing', text: '待批改' },
          graded: { color: 'success', text: '已批改' },
        };
        const c = config[status] || { color: 'default', text: status };
        return <Tag color={c.color}>{c.text}</Tag>;
      },
    },
    {
      title: '分数',
      dataIndex: 'score',
      key: 'score',
      width: 100,
      render: (score: number) => (
        <Text strong style={{ fontSize: '18px', color: '#1890ff' }}>
          {score !== undefined ? score : '-'}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (_: any, record: HomeworkSubmission) => (
        <Space>
          {record.status === 'submitted' && (
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => handleGrade(record)}
            >
              批改
            </Button>
          )}
          {record.status === 'graded' && (
            <Button
              size="small"
              onClick={() => handleGrade(record)}
            >
              修改
            </Button>
          )}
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
            <Title level={2}>作业管理</Title>
            <Paragraph type="secondary">
              创建、发布和批改学生作业
            </Paragraph>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              创建作业
            </Button>
          </Col>
        </Row>
      </div>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总作业数"
              value={homeworks.length}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="进行中"
              value={homeworks.filter(h => h.status === 'published').length}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待批改"
              value={homeworks.reduce((sum, h) => sum + (h.submitted_count - (h.total_students - h.submitted_count)), 0)}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已完成"
              value={homeworks.filter(h => h.status === 'closed').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Main Content */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'list',
              label: `作业列表 (${homeworks.length})`,
              children: (
                <Table
                  dataSource={homeworks}
                  columns={columns}
                  rowKey="id"
                  loading={loading}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `共 ${total} 个作业`,
                  }}
                />
              ),
            },
            {
              key: 'submissions',
              label: selectedHomework ? `提交详情 - ${selectedHomework.title}` : '提交详情',
              children: selectedHomework ? (
                <div>
                  <Row gutter={16} style={{ marginBottom: '16px' }}>
                    <Col span={24}>
                      <Space size="large">
                        <Text strong>班级：{selectedHomework.class_name}</Text>
                        <Text strong>科目：{getSubjectName(selectedHomework.subject)}</Text>
                        <Text strong>截止时间：{dayjs(selectedHomework.due_date).format('YYYY-MM-DD HH:mm')}</Text>
                        <Button onClick={() => setActiveTab('list')}>返回列表</Button>
                      </Space>
                    </Col>
                  </Row>
                  <Table
                    dataSource={submissions}
                    columns={submissionColumns}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                      pageSize: 20,
                      showTotal: (total) => `共 ${total} 份提交`,
                    }}
                  />
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <Text type="secondary">请先选择一个作业查看提交情况</Text>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Create/Edit Homework Modal */}
      <Modal
        title={editing ? '编辑作业' : '创建作业'}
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
          <Form.Item
            label="作业标题"
            name="title"
            rules={[{ required: true, message: '请输入作业标题' }]}
          >
            <Input placeholder="请输入作业标题" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="班级"
                name="class_id"
                rules={[{ required: true, message: '请选择班级' }]}
              >
                <Select placeholder="请选择班级">
                  <Select.Option value={1}>一年级1班</Select.Option>
                  <Select.Option value={2}>一年级2班</Select.Option>
                  <Select.Option value={3}>二年级1班</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="科目"
                name="subject"
                rules={[{ required: true, message: '请选择科目' }]}
              >
                <Select placeholder="请选择科目">
                  <Select.Option value="math">数学</Select.Option>
                  <Select.Option value="chinese">语文</Select.Option>
                  <Select.Option value="english">英语</Select.Option>
                  <Select.Option value="science">科学</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="作业描述"
            name="description"
            rules={[{ required: true, message: '请输入作业描述' }]}
          >
            <TextArea rows={4} placeholder="请输入作业描述和要求" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="截止时间"
                name="due_date"
                rules={[{ required: true, message: '请选择截止时间' }]}
              >
                <DatePicker
                  showTime
                  format="YYYY-MM-DD HH:mm"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="题目数量"
                name="question_count"
                initialValue={5}
              >
                <InputNumber min={1} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="status"
            label="状态"
            initialValue="draft"
          >
            <Select>
              <Select.Option value="draft">草稿</Select.Option>
              <Select.Option value="published">立即发布</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Grading Modal */}
      <Modal
        title="批改作业"
        open={gradingModalVisible}
        onCancel={() => {
          setGradingModalVisible(false);
          gradingForm.resetFields();
        }}
        onOk={() => gradingForm.submit()}
        width={600}
      >
        <Form
          form={gradingForm}
          layout="vertical"
          onFinish={submitGrade}
        >
          <Form.Item
            label="分数"
            name="score"
            rules={[{ required: true, message: '请输入分数' }]}
          >
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="评语"
            name="feedback"
          >
            <TextArea rows={4} placeholder="请输入评语和建议" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TeacherHomework;
