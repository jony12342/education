import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Statistic,
  List,
  Progress,
  Tag,
  Space,
  Button,
  Empty,
  Spin,
  message,
} from 'antd';
import {
  TeamOutlined,
  BookOutlined,
  CheckCircleOutlined,
  TrophyOutlined,
  EyeOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth';
import { teacherApi, learningApi } from '@/services/api';

const { Title, Paragraph, Text } = Typography;

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, userType } = useAuth();
  const [classes, setClasses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [homeworkList, setHomeworkList] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalClasses: 0,
    totalStudents: 0,
    activeHomework: 0,
    avgAccuracy: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && userType === 'teacher') {
      fetchDashboardData();
    }
  }, [isAuthenticated, userType]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all dashboard data in parallel
      const [classesResp, studentsResp, homeworkResp, exerciseResp] = await Promise.all([
        teacherApi.getClasses({ limit: 100 }),
        teacherApi.getStudents({ limit: 100 }),
        teacherApi.getHomeworks({ limit: 10 }),
        learningApi.getExerciseRecords({ days: 7 }),
      ]);

      const classesList = classesResp.data?.items || [];
      const studentsList = studentsResp.data?.items || [];
      const homeworks = homeworkResp.data?.items || [];

      setClasses(classesList);
      setStudents(studentsList);
      setHomeworkList(homeworks);

      setStats({
        totalClasses: classesList.length,
        totalStudents: studentsList.length,
        activeHomework: homeworks.filter((h: any) => !h.is_completed).length,
        avgAccuracy: exerciseResp?.avg_accuracy || 0,
      });

      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      message.error('加载数据失败');
      setLoading(false);
    }
  };

  const handleViewClass = (classId: number) => {
    navigate(`/teacher/classes?class_id=${classId}`);
  };

  const handleViewStudent = (studentId: number) => {
    navigate(`/teacher/students?student_id=${studentId}`);
  };

  const handleCreateHomework = () => {
    navigate('/teacher/homework?action=create');
  };

  if (!isAuthenticated || userType !== 'teacher') {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <Typography.Title level={2}>请先登录</Typography.Title>
        <Typography.Paragraph>教师端功能需要登录后才能访问</Typography.Paragraph>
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
            <Title level={2}>教师工作台</Title>
            <Paragraph type="secondary">管理班级和学生的学习情况</Paragraph>
          </Col>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateHomework}>
              布置作业
            </Button>
          </Col>
        </Row>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="管理班级"
              value={stats.totalClasses}
              prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
              suffix="个"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="管理学生"
              value={stats.totalStudents}
              prefix={<TeamOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
              suffix="人"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="进行中作业"
              value={stats.activeHomework}
              prefix={<BookOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
              suffix="项"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card loading={loading}>
            <Statistic
              title="平均正确率"
              value={stats.avgAccuracy}
              prefix={<TrophyOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1' }}
              suffix="%"
              precision={1}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* My Classes */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <Text strong>我的班级</Text>
                <Tag color="blue">{classes.length}</Tag>
              </Space>
            }
            loading={loading}
            extra={
              <Button type="link" onClick={() => navigate('/teacher/classes')}>
                查看全部
              </Button>
            }
          >
            {classes.length === 0 ? (
              <Empty description="暂无班级" style={{ padding: '40px 0' }} />
            ) : (
              <List
                dataSource={classes.slice(0, 5)}
                renderItem={(classItem) => (
                  <List.Item
                    actions={[
                      <Button
                        type="link"
                        icon={<EyeOutlined />}
                        onClick={() => handleViewClass(classItem.id)}
                      >
                        查看
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space>
                          <Text strong>{classItem.name}</Text>
                          {classItem.grade_level && (
                            <Tag>{classItem.grade_level}</Tag>
                          )}
                        </Space>
                      }
                      description={
                        <Space size="middle">
                          <Text type="secondary">
                            {classItem.student_count || 0} 名学生
                          </Text>
                          <Text type="secondary">
                            {classItem.subject}
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        {/* Recent Homework */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <Text strong>最近作业</Text>
                <Tag color="orange">{homeworkList.length}</Tag>
              </Space>
            }
            loading={loading}
            extra={
              <Button type="link" onClick={() => navigate('/teacher/homework')}>
                查看全部
              </Button>
            }
          >
            {homeworkList.length === 0 ? (
              <Empty description="暂无作业" style={{ padding: '40px 0' }} />
            ) : (
              <List
                dataSource={homeworkList.slice(0, 5)}
                renderItem={(homework) => {
                  const submittedCount = homework.submission_count || 0;
                  const totalCount = homework.student_count || 0;
                  const submissionRate = totalCount > 0 ? Math.round((submittedCount / totalCount) * 100) : 0;

                  return (
                    <List.Item>
                      <List.Item.Meta
                        title={
                          <Space>
                            <Text strong>{homework.title}</Text>
                            <Tag color={homework.is_completed ? 'default' : 'processing'}>
                              {homework.is_completed ? '已结束' : '进行中'}
                            </Tag>
                          </Space>
                        }
                        description={
                          <Space direction="vertical" size="small" style={{ width: '100%' }}>
                            <Text type="secondary">
                              截止：{new Date(homework.due_date).toLocaleString()}
                            </Text>
                            <div>
                              <Text type="secondary">提交率：</Text>
                              <Progress
                                percent={submissionRate}
                                size="small"
                                style={{ width: '100px', display: 'inline-block' }}
                              />
                              <Text type="secondary" style={{ marginLeft: '8px' }}>
                                {submittedCount}/{totalCount}
                              </Text>
                            </div>
                          </Space>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            )}
          </Card>
        </Col>

        {/* Top Students */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <Text strong>优秀学生</Text>
                <Tag color="green">TOP 5</Tag>
              </Space>
            }
            loading={loading}
            extra={
              <Button type="link" onClick={() => navigate('/teacher/students')}>
                查看全部
              </Button>
            }
          >
            {students.length === 0 ? (
              <Empty description="暂无学生" style={{ padding: '40px 0' }} />
            ) : (
              <List
                dataSource={students
                  .sort((a, b) => (b.accuracy || 0) - (a.accuracy || 0))
                  .slice(0, 5)}
                renderItem={(student, index) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background: index < 3 ? '#faad14' : '#d9d9d9',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                          }}
                        >
                          {index + 1}
                        </div>
                      }
                      title={
                        <Space>
                          <Text>{student.real_name || student.username}</Text>
                          {index < 3 && (
                            <TrophyOutlined style={{ color: '#faad14' }} />
                          )}
                        </Space>
                      }
                      description={
                        <Space size="middle">
                          <Text type="secondary">
                            正确率：{student.accuracy || 0}%
                          </Text>
                          <Text type="secondary">
                            学习时长：{student.total_study_minutes || 0} 分钟
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        {/* Quick Actions */}
        <Col xs={24} lg={12}>
          <Card title={<Text strong>快捷操作</Text>}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                block
                onClick={handleCreateHomework}
              >
                布置新作业
              </Button>
              <Button
                icon={<TeamOutlined />}
                block
                onClick={() => navigate('/teacher/classes')}
              >
                管理班级
              </Button>
              <Button
                icon={<TeamOutlined />}
                block
                onClick={() => navigate('/teacher/students')}
              >
                查看学生
              </Button>
              <Button
                icon={<BookOutlined />}
                block
                onClick={() => navigate('/teacher/homework')}
              >
                作业管理
              </Button>
              <Button
                icon={<TrophyOutlined />}
                block
                onClick={() => navigate('/teacher/statistics')}
              >
                数据统计
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default TeacherDashboard;
