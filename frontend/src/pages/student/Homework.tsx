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
  Empty,
  Spin,
  Modal,
  Tabs,
  Progress,
  message,
  Badge,
} from 'antd';
import {
  ClockCircleOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  BookOutlined,
} from '@ant-design/icons';
import { learningApi } from '@/services/api';
import type { Homework, HomeworkSubmission } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

const StudentHomework = () => {
  const navigate = useNavigate();
  const [homeworkList, setHomeworkList] = useState<Homework[]>([]);
  const [submissionList, setSubmissionList] = useState<HomeworkSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHomework, setSelectedHomework] = useState<Homework | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  useEffect(() => {
    fetchHomeworkData();
  }, []);

  const fetchHomeworkData = async () => {
    try {
      setLoading(true);

      // Fetch homework list and submissions in parallel
      const [homeworkResp, submissionResp] = await Promise.all([
        learningApi.getHomeworks({ limit: 100 }),
        learningApi.getHomeworkSubmissions({ limit: 100 }),
      ]);

      setHomeworkList(homeworkResp.data?.items || []);
      setSubmissionList(submissionResp.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch homework data:', error);
      message.error('加载作业数据失败');
      setLoading(false);
    }
  };

  const handleViewDetail = (homework: Homework) => {
    setSelectedHomework(homework);
    setDetailModalVisible(true);
  };

  const handleStartHomework = (homeworkId: number) => {
    // Navigate to practice page with homework ID
    navigate(`/student/practice?homework_id=${homeworkId}`);
  };

  const getStatus = (homework: Homework) => {
    const now = new Date();
    const dueDate = new Date(homework.due_date);
    const submission = submissionList.find((s) => s.homework_id === homework.id);

    if (submission) {
      return { status: 'submitted', text: '已提交', color: 'success' };
    } else if (now > dueDate) {
      return { status: 'overdue', text: '已逾期', color: 'error' };
    } else {
      return { status: 'pending', text: '待完成', color: 'warning' };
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

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, string> = {
      math: '#1890ff',
      chinese: '#52c41a',
      english: '#faad14',
      science: '#722ed1',
    };
    return colors[subject] || '#8c8c8c';
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: 'green',
      medium: 'orange',
      hard: 'red',
    };
    return colors[difficulty] || 'default';
  };

  const getDifficultyName = (difficulty: string) => {
    const names: Record<string, string> = {
      easy: '简单',
      medium: '中等',
      hard: '困难',
    };
    return names[difficulty] || difficulty;
  };

  // Filter homework by status
  const pendingHomework = homeworkList.filter((h) => getStatus(h).status === 'pending');
  const submittedHomework = homeworkList.filter((h) => getStatus(h).status === 'submitted');
  const overdueHomework = homeworkList.filter((h) => getStatus(h).status === 'overdue');

  const renderHomeworkList = (homeworks: Homework[], showActions: boolean = true) => {
    if (homeworks.length === 0) {
      return <Empty description="暂无作业" style={{ padding: '40px 0' }} />;
    }

    return (
      <List
        dataSource={homeworks}
        renderItem={(homework) => {
          const { status, text, color } = getStatus(homework);
          const submission = submissionList.find((s) => s.homework_id === homework.id);

          return (
            <List.Item
              actions={
                showActions
                  ? [
                      status === 'pending' ? (
                        <Button
                          type="primary"
                          icon={<PlayCircleOutlined />}
                          onClick={() => handleStartHomework(homework.id)}
                        >
                          开始作业
                        </Button>
                      ) : status === 'submitted' ? (
                        <Button
                          icon={<CheckCircleOutlined />}
                          onClick={() => handleViewDetail(homework)}
                        >
                          查看详情
                        </Button>
                      ) : (
                        <Button
                          danger
                          icon={<ClockCircleOutlined />}
                          onClick={() => handleViewDetail(homework)}
                        >
                          已逾期
                        </Button>
                      ),
                    ]
                  : undefined
              }
            >
              <List.Item.Meta
                avatar={
                  <Badge status={color as any}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        background: getSubjectColor(homework.subject),
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <FileTextOutlined style={{ fontSize: '24px', color: 'white' }} />
                    </div>
                  </Badge>
                }
                title={
                  <Space>
                    <Text strong>{homework.title}</Text>
                    <Tag color={getSubjectColor(homework.subject)}>
                      {getSubjectName(homework.subject)}
                    </Tag>
                    <Tag color={getDifficultyColor(homework.difficulty_level)}>
                      {getDifficultyName(homework.difficulty_level)}
                    </Tag>
                    <Tag color={color as any}>{text}</Tag>
                  </Space>
                }
                description={
                  <Space direction="vertical" size="small" style={{ width: '100%' }}>
                    <Text type="secondary" ellipsis>
                      {homework.description}
                    </Text>
                    <Space size="middle">
                      <Text type="secondary">
                        <ClockCircleOutlined /> 截止：{new Date(homework.due_date).toLocaleString()}
                      </Text>
                      <Text type="secondary">
                        <BookOutlined /> {homework.question_count || 0} 道题
                      </Text>
                      {submission && (
                        <Text type="secondary">
                          得分：<Text strong style={{ color: submission.score >= 60 ? '#52c41a' : '#ff4d4f' }}>
                            {submission.score || 0} 分
                          </Text>
                        </Text>
                      )}
                    </Space>
                  </Space>
                }
              />
            </List.Item>
          );
        }}
      />
    );
  };

  const tabItems = [
    {
      key: 'pending',
      label: `待完成 (${pendingHomework.length})`,
      children: renderHomeworkList(pendingHomework),
    },
    {
      key: 'submitted',
      label: `已提交 (${submittedHomework.length})`,
      children: renderHomeworkList(submittedHomework),
    },
    {
      key: 'overdue',
      label: `已逾期 (${overdueHomework.length})`,
      children: renderHomeworkList(overdueHomework),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>我的作业</Title>
        <Paragraph type="secondary">
          完成老师布置的作业，及时巩固学习成果
        </Paragraph>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1890ff' }}>
                {homeworkList.length}
              </div>
              <div style={{ color: '#8c8c8c', marginTop: '8px' }}>总作业数</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#faad14' }}>
                {pendingHomework.length}
              </div>
              <div style={{ color: '#8c8c8c', marginTop: '8px' }}>待完成</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#52c41a' }}>
                {submittedHomework.length}
              </div>
              <div style={{ color: '#8c8c8c', marginTop: '8px' }}>已提交</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#ff4d4f' }}>
                {overdueHomework.length}
              </div>
              <div style={{ color: '#8c8c8c', marginTop: '8px' }}>已逾期</div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Homework Completion Rate */}
      {homeworkList.length > 0 && (
        <Card style={{ marginBottom: '24px' }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={18}>
              <div>
                <Text strong>作业完成率</Text>
                <Progress
                  percent={Math.round((submittedHomework.length / homeworkList.length) * 100)}
                  status="active"
                  style={{ marginTop: '8px' }}
                />
              </div>
            </Col>
            <Col xs={24} md={6}>
              <div style={{ textAlign: 'right' }}>
                <Text type="secondary">
                  已提交 {submittedHomework.length} / {homeworkList.length}
                </Text>
              </div>
            </Col>
          </Row>
        </Card>
      )}

      {/* Homework List */}
      <Card>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Spin size="large" />
          </div>
        ) : (
          <Tabs defaultActiveKey="pending" items={tabItems} />
        )}
      </Card>

      {/* Homework Detail Modal */}
      <Modal
        title={selectedHomework?.title}
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          selectedHomework && getStatus(selectedHomework).status === 'pending' && (
            <Button
              key="start"
              type="primary"
              icon={<PlayCircleOutlined />}
              onClick={() => {
                setDetailModalVisible(false);
                handleStartHomework(selectedHomework.id);
              }}
            >
              开始作业
            </Button>
          ),
        ]}
        width={700}
      >
        {selectedHomework && (
          <div>
            {/* Basic Info */}
            <Space direction="vertical" size="middle" style={{ width: '100%', marginBottom: '16px' }}>
              <div>
                <Text strong>科目：</Text>
                <Tag color={getSubjectColor(selectedHomework.subject)}>
                  {getSubjectName(selectedHomework.subject)}
                </Tag>
                <Tag color={getDifficultyColor(selectedHomework.difficulty_level)}>
                  {getDifficultyName(selectedHomework.difficulty_level)}
                </Tag>
              </div>
              <div>
                <Text strong>截止时间：</Text>
                <Text>{new Date(selectedHomework.due_date).toLocaleString()}</Text>
              </div>
              <div>
                <Text strong>题目数量：</Text>
                <Text>{selectedHomework.question_count || 0} 道</Text>
              </div>
            </Space>

            <Divider />

            {/* Description */}
            <div style={{ marginBottom: '16px' }}>
              <Text strong>作业说明：</Text>
              <Paragraph style={{ marginTop: '8px' }}>
                {selectedHomework.description}
              </Paragraph>
            </div>

            {/* Submission Info */}
            {(() => {
              const submission = submissionList.find((s) => s.homework_id === selectedHomework.id);
              if (submission) {
                return (
                  <>
                    <Divider />
                    <div>
                      <Text strong>提交情况：</Text>
                      <Card size="small" style={{ marginTop: '8px', background: '#f0f2f5' }}>
                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                          <div>
                            <Text>提交时间：</Text>
                            <Text type="secondary">
                              {new Date(submission.submitted_at).toLocaleString()}
                            </Text>
                          </div>
                          <div>
                            <Text>得分：</Text>
                            <Text
                              strong
                              style={{
                                color: submission.score >= 60 ? '#52c41a' : '#ff4d4f',
                                fontSize: '18px',
                              }}
                            >
                              {submission.score || 0} 分
                            </Text>
                          </div>
                          {submission.feedback && (
                            <div>
                              <Text strong>老师评语：</Text>
                              <Paragraph style={{ marginTop: '8px' }}>
                                {submission.feedback}
                              </Paragraph>
                            </div>
                          )}
                        </Space>
                      </Card>
                    </div>
                  </>
                );
              }
              return null;
            })()}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StudentHomework;
