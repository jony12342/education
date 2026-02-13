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
  Avatar,
  Progress,
  Statistic,
  Tabs,
  Descriptions,
  Badge,
} from 'antd';
import {
  UserOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  BookOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { teacherApi } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

interface Student {
  id: number;
  username: string;
  real_name: string;
  email: string;
  avatar?: string;
  grade_level: string;
  classes: number[];
  total_study_time: number;
  total_exercises: number;
  accuracy: number;
  consecutive_days: number;
  last_active: string;
  status: 'active' | 'inactive';
}

interface StudentPerformance {
  student_id: number;
  student_name: string;
  total_study_hours: number;
  completed_lessons: number;
  exercise_accuracy: number;
  homework_completion: number;
  weak_points: string[];
  achievements: number;
  rank: number;
}

const TeacherStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [performances, setPerformances] = useState<StudentPerformance[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedPerformance, setSelectedPerformance] = useState<StudentPerformance | null>(null);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('list');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getStudents({ page: 1, limit: 100 });
      setStudents(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      message.error('加载学生失败');
      setLoading(false);
    }
  };

  const fetchPerformances = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getStudentPerformance({ page: 1, limit: 100 });
      setPerformances(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch performances:', error);
      message.error('加载学习数据失败');
      setLoading(false);
    }
  };

  const handleAddStudent = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      await teacherApi.addStudentToClass(values.class_id, values.student_id);
      message.success('添加成功');
      setModalVisible(false);
      form.resetFields();
      fetchStudents();
    } catch (error) {
      console.error('Failed to add student:', error);
      message.error('添加失败');
    }
  };

  const handleRemoveStudent = async (studentId: number) => {
    Modal.confirm({
      title: '确认移除',
      content: '确定要移除这个学生吗？',
      onOk: async () => {
        try {
          await teacherApi.removeStudentFromClass(form.getFieldValue('class_id'), studentId);
          message.success('移除成功');
          fetchStudents();
        } catch (error) {
          console.error('Failed to remove student:', error);
          message.error('移除失败');
        }
      },
    });
  };

  const viewStudentDetail = (student: Student) => {
    setSelectedStudent(student);
    const perf = performances.find(p => p.student_id === student.id);
    setSelectedPerformance(perf || null);
    setDetailModalVisible(true);
  };

  const getGradeName = (grade: string) => {
    const names: Record<string, string> = {
      g1: '一年级',
      g2: '二年级',
      g3: '三年级',
      g4: '四年级',
      g5: '五年级',
      g6: '六年级',
    };
    return names[grade] || grade;
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 80) return '#52c41a';
    if (accuracy >= 60) return '#faad14';
    return '#ff4d4f';
  };

  const columns = [
    {
      title: '学生',
      key: 'student',
      width: 200,
      render: (_: any, record: Student) => (
        <Space>
          <Avatar
            src={record.avatar}
            size="large"
            icon={<UserOutlined />}
          >
            {record.real_name?.charAt(0)}
          </Avatar>
          <div>
            <div>
              <Text strong>{record.real_name}</Text>
              {record.status === 'active' && (
                <Badge status="success" style={{ marginLeft: 8 }} />
              )}
            </div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              @{record.username}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: '年级',
      dataIndex: 'grade_level',
      key: 'grade_level',
      width: 100,
      render: (grade: string) => getGradeName(grade),
    },
    {
      title: '学习时长',
      dataIndex: 'total_study_time',
      key: 'total_study_time',
      width: 120,
      render: (time: number) => (
        <Space>
          <ClockCircleOutlined />
          <Text>{Math.round(time / 60)}小时</Text>
        </Space>
      ),
    },
    {
      title: '练习题数',
      dataIndex: 'total_exercises',
      key: 'total_exercises',
      width: 100,
      render: (count: number) => (
        <Space>
          <BookOutlined />
          <Text>{count}题</Text>
        </Space>
      ),
    },
    {
      title: '正确率',
      dataIndex: 'accuracy',
      key: 'accuracy',
      width: 150,
      render: (accuracy: number) => (
        <div>
          <Progress
            percent={Math.round(accuracy)}
            size="small"
            strokeColor={getAccuracyColor(accuracy)}
          />
        </div>
      ),
    },
    {
      title: '连续天数',
      dataIndex: 'consecutive_days',
      key: 'consecutive_days',
      width: 120,
      render: (days: number) => (
        <Space>
          <TrophyOutlined style={{ color: '#faad14' }} />
          <Text strong>{days}天</Text>
        </Space>
      ),
    },
    {
      title: '最后活跃',
      dataIndex: 'last_active',
      key: 'last_active',
      width: 180,
      render: (date: string) => (
        <Text type="secondary">
          {new Date(date).toLocaleString()}
        </Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (_: any, record: Student) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => viewStudentDetail(record)}
          >
            详情
          </Button>
        </Space>
      ),
    },
  ];

  const performanceColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Tag color={rank <= 3 ? 'gold' : 'default'}>
          {rank <= 3 ? `🏆 ${rank}` : rank}
        </Tag>
      ),
    },
    {
      title: '学生',
      dataIndex: 'student_name',
      key: 'student_name',
      width: 150,
    },
    {
      title: '学习时长',
      dataIndex: 'total_study_hours',
      key: 'total_study_hours',
      width: 120,
      render: (hours: number) => `${hours}小时`,
    },
    {
      title: '完成课时',
      dataIndex: 'completed_lessons',
      key: 'completed_lessons',
      width: 100,
      render: (count: number) => `${count}节`,
    },
    {
      title: '正确率',
      dataIndex: 'exercise_accuracy',
      key: 'exercise_accuracy',
      width: 120,
      render: (accuracy: number) => `${accuracy}%`,
    },
    {
      title: '作业完成率',
      dataIndex: 'homework_completion',
      key: 'homework_completion',
      width: 120,
      render: (rate: number) => `${rate}%`,
    },
    {
      title: '成就数',
      dataIndex: 'achievements',
      key: 'achievements',
      width: 100,
      render: (count: number) => (
        <Space>
          <TrophyOutlined />
          {count}
        </Space>
      ),
    },
    {
      title: '薄弱点',
      dataIndex: 'weak_points',
      key: 'weak_points',
      width: 200,
      render: (points: string[]) => (
        <Space wrap>
          {points.slice(0, 2).map((point, idx) => (
            <Tag key={idx} color="warning">
              {point}
            </Tag>
          ))}
          {points.length > 2 && (
            <Tag>+{points.length - 2}</Tag>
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
            <Title level={2}>学生管理</Title>
            <Paragraph type="secondary">
              查看和管理所有学生信息和学习表现
            </Paragraph>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddStudent}
            >
              添加学生
            </Button>
          </Col>
        </Row>
      </div>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总学生数"
              value={students.length}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="活跃学生"
              value={students.filter(s => s.status === 'active').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均正确率"
              value={students.length > 0
                ? Math.round(students.reduce((sum, s) => sum + s.accuracy, 0) / students.length)
                : 0}
              suffix="%"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总练习题数"
              value={students.reduce((sum, s) => sum + s.total_exercises, 0)}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Main Content */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            if (key === 'performance') {
              fetchPerformances();
            }
          }}
          items={[
            {
              key: 'list',
              label: `学生列表 (${students.length})`,
              children: (
                <Table
                  dataSource={students}
                  columns={columns}
                  rowKey="id"
                  loading={loading}
                  pagination={{
                    pageSize: 20,
                    showSizeChanger: true,
                    showTotal: (total) => `共 ${total} 名学生`,
                  }}
                />
              ),
            },
            {
              key: 'performance',
              label: '学习表现',
              children: (
                <Table
                  dataSource={performances}
                  columns={performanceColumns}
                  rowKey="student_id"
                  loading={loading}
                  pagination={{
                    pageSize: 20,
                    showTotal: (total) => `共 ${total} 名学生`,
                  }}
                />
              ),
            },
          ]}
        />
      </Card>

      {/* Add Student Modal */}
      <Modal
        title="添加学生到班级"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="选择班级"
            name="class_id"
            rules={[{ required: true, message: '请选择班级' }]}
          >
            <Select placeholder="请选择班级">
              <Select.Option value={1}>一年级1班</Select.Option>
              <Select.Option value={2}>一年级2班</Select.Option>
              <Select.Option value={3}>二年级1班</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="学生ID"
            name="student_id"
            rules={[{ required: true, message: '请输入学生ID' }]}
          >
            <Input placeholder="请输入学生ID" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Student Detail Modal */}
      <Modal
        title="学生详情"
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false);
          setSelectedStudent(null);
          setSelectedPerformance(null);
        }}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {selectedStudent && (
          <div>
            <Row gutter={16} style={{ marginBottom: '24px' }}>
              <Col span={8} style={{ textAlign: 'center' }}>
                <Avatar
                  src={selectedStudent.avatar}
                  size={120}
                  icon={<UserOutlined />}
                  style={{ marginBottom: 16 }}
                >
                  {selectedStudent.real_name?.charAt(0)}
                </Avatar>
                <Title level={4}>{selectedStudent.real_name}</Title>
                <Text type="secondary">@{selectedStudent.username}</Text>
              </Col>
              <Col span={16}>
                <Descriptions bordered column={2}>
                  <Descriptions.Item label="年级">
                    {getGradeName(selectedStudent.grade_level)}
                  </Descriptions.Item>
                  <Descriptions.Item label="状态">
                    <Tag color={selectedStudent.status === 'active' ? 'success' : 'default'}>
                      {selectedStudent.status === 'active' ? '活跃' : '不活跃'}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="学习时长">
                    {Math.round(selectedStudent.total_study_time / 60)}小时
                  </Descriptions.Item>
                  <Descriptions.Item label="练习题数">
                    {selectedStudent.total_exercises}题
                  </Descriptions.Item>
                  <Descriptions.Item label="正确率">
                    <Progress
                      percent={Math.round(selectedStudent.accuracy)}
                      size="small"
                      strokeColor={getAccuracyColor(selectedStudent.accuracy)}
                    />
                  </Descriptions.Item>
                  <Descriptions.Item label="连续学习">
                    {selectedStudent.consecutive_days}天
                    <TrophyOutlined style={{ color: '#faad14', marginLeft: 8 }} />
                  </Descriptions.Item>
                  <Descriptions.Item label="最后活跃" span={2}>
                    {new Date(selectedStudent.last_active).toLocaleString()}
                  </Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>

            {selectedPerformance && (
              <div>
                <Title level={5}>学习表现</Title>
                <Row gutter={16}>
                  <Col span={8}>
                    <Card size="small">
                      <Statistic
                        title="班级排名"
                        value={selectedPerformance.rank}
                        prefix={`#${selectedPerformance.rank}`}
                      />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card size="small">
                      <Statistic
                        title="完成课时"
                        value={selectedPerformance.completed_lessons}
                        suffix="节"
                      />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card size="small">
                      <Statistic
                        title="获得成就"
                        value={selectedPerformance.achievements}
                        suffix="个"
                      />
                    </Card>
                  </Col>
                </Row>

                {selectedPerformance.weak_points.length > 0 && (
                  <div style={{ marginTop: '16px' }}>
                    <Text strong>薄弱知识点：</Text>
                    <Space wrap style={{ marginTop: '8px' }}>
                      {selectedPerformance.weak_points.map((point, idx) => (
                        <Tag key={idx} color="warning">
                          {point}
                        </Tag>
                      ))}
                    </Space>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeacherStudents;
