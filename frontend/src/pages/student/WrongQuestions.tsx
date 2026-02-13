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
  Radio,
  message,
  Select,
  Progress,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  EyeOutlined,
  TrophyOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { learningApi, contentApi } from '@/services/api';
import type { WrongQuestion, Question } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

const WrongQuestionsReview = () => {
  const navigate = useNavigate();
  const [wrongQuestions, setWrongQuestions] = useState<WrongQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedQuestion, setSelectedQuestion] = useState<WrongQuestion | null>(null);
  const [questionDetail, setQuestionDetail] = useState<Question | null>(null);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [masteredCount, setMasteredCount] = useState(0);

  useEffect(() => {
    fetchWrongQuestions();
  }, [selectedSubject]);

  const fetchWrongQuestions = async () => {
    try {
      setLoading(true);
      const response = await learningApi.getWrongQuestions({
        subject: selectedSubject !== 'all' ? selectedSubject : undefined,
        limit: 100,
      });

      const questions = response.data?.items || [];
      setWrongQuestions(questions);
      setMasteredCount(questions.filter((q: WrongQuestion) => q.is_mastered).length);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch wrong questions:', error);
      message.error('加载错题失败');
      setLoading(false);
    }
  };

  const handleReview = async (wrongQ: WrongQuestion) => {
    try {
      setSelectedQuestion(wrongQ);

      // Fetch question details
      const response = await contentApi.getQuestionById(wrongQ.question_id);
      setQuestionDetail(response.data);
      setUserAnswer('');
      setReviewModalVisible(true);
    } catch (error) {
      console.error('Failed to fetch question details:', error);
      message.error('加载题目详情失败');
    }
  };

  const handleReAnswer = async () => {
    if (!selectedQuestion || !questionDetail) return;

    if (!userAnswer) {
      message.warning('请先选择答案');
      return;
    }

    const isCorrect = userAnswer === questionDetail.correct_answer;

    if (isCorrect) {
      // Mark as mastered
      await learningApi.updateWrongQuestion(selectedQuestion.id, {
        is_mastered: true,
        review_count: (selectedQuestion.review_count || 0) + 1,
      });

      message.success('回答正确！已标记为已掌握');
      setReviewModalVisible(false);
      fetchWrongQuestions();
    } else {
      message.error('回答不正确，请再试试');
      await learningApi.updateWrongQuestion(selectedQuestion.id, {
        review_count: (selectedQuestion.review_count || 0) + 1,
      });
    }
  };

  const handleDelete = async (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这道错题吗？',
      onOk: async () => {
        try {
          await learningApi.deleteWrongQuestion(id);
          message.success('删除成功');
          fetchWrongQuestions();
        } catch (error) {
          console.error('Failed to delete wrong question:', error);
          message.error('删除失败');
        }
      },
    });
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

  const subjects = [
    { value: 'all', label: '全部科目' },
    { value: 'math', label: '数学' },
    { value: 'chinese', label: '语文' },
    { value: 'english', label: '英语' },
    { value: 'science', label: '科学' },
  ];

  const masteredPercent = wrongQuestions.length > 0
    ? Math.round((masteredCount / wrongQuestions.length) * 100)
    : 0;

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>错题本</Title>
        <Paragraph type="secondary">
            复习错题，巩固薄弱知识点
        </Paragraph>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#ff4d4f' }}>
                {wrongQuestions.length}
              </div>
              <div style={{ color: '#8c8c8c', marginTop: '8px' }}>错题总数</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#52c41a' }}>
                {masteredCount}
              </div>
              <div style={{ color: '#8c8c8c', marginTop: '8px' }}>已掌握</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1890ff' }}>
                {wrongQuestions.length - masteredCount}
              </div>
              <div style={{ color: '#8c8c8c', marginTop: '8px' }}>待复习</div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Mastery Progress */}
      <Card
        title="掌握进度"
        style={{ marginBottom: '24px' }}
        extra={
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchWrongQuestions}
          >
            刷新
          </Button>
        }
      >
        <Progress
          percent={masteredPercent}
          status="active"
          strokeColor={{
            '0%': '#ff4d4f',
            '100%': '#52c41a',
          }}
        />
        <div style={{ marginTop: '8px', textAlign: 'center' }}>
          <Text type="secondary">
            已掌握 {masteredCount} / {wrongQuestions.length} 道错题
          </Text>
        </div>
      </Card>

      {/* Filter */}
      <Card style={{ marginBottom: '24px' }}>
        <Space>
          <Text>筛选科目：</Text>
          <Select
            value={selectedSubject}
            onChange={setSelectedSubject}
            style={{ width: 150 }}
            options={subjects}
          />
        </Space>
      </Card>

      {/* Wrong Questions List */}
      <Card
        title={
          <Space>
            <Text>错题列表</Text>
            <Tag color="blue">{wrongQuestions.length} 道题</Tag>
          </Space>
        }
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Spin size="large" />
          </div>
        ) : wrongQuestions.length === 0 ? (
          <Empty
            description="暂无错题"
            style={{ padding: '60px 0' }}
          />
        ) : (
          <List
            dataSource={wrongQuestions}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button
                    type="primary"
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => handleReview(item)}
                  >
                    复习
                  </Button>,
                  <Button
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(item.id)}
                  >
                    删除
                  </Button>,
                ]}
                style={{
                  background: item.is_mastered ? '#f6ffed' : 'transparent',
                  padding: '16px',
                  borderRadius: '8px',
                  marginBottom: '8px',
                }}
              >
                <List.Item.Meta
                  avatar={
                    item.is_mastered ? (
                      <CheckCircleOutlined style={{ fontSize: '24px', color: '#52c41a' }} />
                    ) : (
                      <CloseCircleOutlined style={{ fontSize: '24px', color: '#ff4d4f' }} />
                    )
                  }
                  title={
                    <Space>
                      <Tag color={getSubjectColor(item.subject)}>
                        {getSubjectName(item.subject)}
                      </Tag>
                      <Text strong>题目 ID: {item.question_id}</Text>
                      {item.is_mastered && (
                        <Tag color="success">已掌握</Tag>
                      )}
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Text type="secondary">
                        错误答案：{item.wrong_answer}
                      </Text>
                      <Text type="secondary">
                        复习次数：{item.review_count || 0} 次
                      </Text>
                      <Text type="secondary">
                        最后复习时间：{item.last_review_at ? new Date(item.last_review_at).toLocaleString() : '未复习'}
                      </Text>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* Review Modal */}
      <Modal
        title="复习错题"
        open={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        width={800}
        footer={[
          <Button key="cancel" onClick={() => setReviewModalVisible(false)}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={handleReAnswer}>
            提交答案
          </Button>,
        ]}
      >
        {questionDetail && selectedQuestion && (
          <div>
            {/* Question Content */}
            <Card style={{ marginBottom: '16px' }}>
              <Paragraph style={{ fontSize: '16px', lineHeight: '1.8' }}>
                {questionDetail.question_text}
              </Paragraph>

              {questionDetail.question_type === 'choice' && questionDetail.options && (
                <Radio.Group
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  style={{ width: '100%', marginTop: '16px' }}
                >
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    {JSON.parse(questionDetail.options).map((option: string, index: number) => (
                      <Radio key={index} value={option}>
                        {option}
                      </Radio>
                    ))}
                  </Space>
                </Radio.Group>
              )}
            </Card>

            {/* Previous Wrong Answer */}
            <Card
              type="inner"
              title="上次错误"
              style={{ marginBottom: '16px' }}
            >
              <Space direction="vertical" size="small">
                <Text>
                  你的答案：<Text type="danger">{selectedQuestion.wrong_answer}</Text>
                </Text>
                <Text>
                  正确答案：<Text type="success">{questionDetail.correct_answer}</Text>
                </Text>
              </Space>
            </Card>

            {/* Explanation */}
            {questionDetail.explanation && (
              <Card
                type="inner"
                title="解析"
                style={{ background: '#f0f2f5' }}
              >
                <Paragraph>{questionDetail.explanation}</Paragraph>
              </Card>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default WrongQuestionsReview;
