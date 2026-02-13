import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Radio,
  Space,
  Progress,
  Tag,
  message,
  Spin,
  Modal,
  Result,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ArrowLeftOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  HomeOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { contentApi, learningApi } from '@/services/api';
import type { Question } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

interface AnswerRecord {
  questionId: number;
  userAnswer: string;
  isCorrect: boolean;
  correctAnswer: string;
}

const Practice = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const questionBankId = searchParams.get('question_bank_id');
  const subject = searchParams.get('subject') || 'math';

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<{
    correct: number;
    wrong: number;
    accuracy: number;
    details: AnswerRecord[];
  } | null>(null);

  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    fetchQuestions();
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);

      let response;
      if (questionBankId) {
        response = await contentApi.getQuestions({
          question_bank_id: Number(questionBankId),
          limit: 20,
        });
      } else {
        // Get questions by subject
        response = await contentApi.getQuestions({
          subject,
          limit: 20,
        });
      }

      const questionList = response.data?.items || [];
      setQuestions(questionList);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      message.error('加载题目失败');
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId: number, answer: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    const unanswered = questions.filter((q) => !userAnswers[q.id]);
    if (unanswered.length > 0) {
      message.warning(`还有 ${unanswered.length} 道题未作答`);
      return;
    }

    try {
      setSubmitting(true);

      // Submit each answer
      const details: AnswerRecord[] = [];
      let correct = 0;

      for (const question of questions) {
        const userAnswer = userAnswers[question.id];
        const isCorrect = userAnswer === question.correct_answer;

        if (isCorrect) correct++;

        // Submit answer
        await learningApi.createWrongQuestion({
          question_id: question.id,
          subject: question.subject,
          wrong_answer: userAnswer,
          is_correct: isCorrect,
        });

        details.push({
          questionId: question.id,
          userAnswer,
          isCorrect,
          correctAnswer: question.correct_answer,
        });
      }

      // Create exercise record
      await learningApi.createExerciseRecord({
        activity_type: 'practice',
        content_type: 'question_bank',
        content_id: questionBankId ? Number(questionBankId) : questions[0]?.id,
        subject,
        total_questions: questions.length,
        correct_answers: correct,
        accuracy: Math.round((correct / questions.length) * 100),
      });

      setResult({
        correct,
        wrong: questions.length - correct,
        accuracy: Math.round((correct / questions.length) * 100),
        details,
      });

      setShowResult(true);
      setSubmitting(false);
    } catch (error) {
      console.error('Failed to submit answers:', error);
      message.error('提交失败，请重试');
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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

  const answeredCount = Object.keys(userAnswers).length;
  const progressPercent = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Result
          status="info"
          title="暂无题目"
          subTitle="该题库暂无可用题目"
          extra={[
            <Button type="primary" key="back" onClick={() => navigate('/student/dashboard')}>
              返回首页
            </Button>,
          ]}
        />
      </div>
    );
  }

  if (showResult && result) {
    return (
      <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
        <Result
          status={result.accuracy >= 60 ? 'success' : 'warning'}
          title={result.accuracy >= 80 ? '太棒了！' : result.accuracy >= 60 ? '完成练习！' : '继续加油！'}
          subTitle={
            <div>
              <Paragraph style={{ fontSize: '16px' }}>
                本次练习共 <Text strong>{questions.length}</Text> 道题，
                正确 <Text strong style={{ color: '#52c41a' }}>{result.correct}</Text> 道，
                错误 <Text strong style={{ color: '#ff4d4f' }}>{result.wrong}</Text> 道
              </Paragraph>
              <Title level={3} style={{ color: result.accuracy >= 60 ? '#52c41a' : '#faad14' }}>
                正确率：{result.accuracy}%
              </Title>
            </div>
          }
          extra={[
            <Button
              key="dashboard"
              icon={<HomeOutlined />}
              onClick={() => navigate('/student/dashboard')}
            >
              返回首页
            </Button>,
            <Button
              key="review"
              type="primary"
              onClick={() => {
                setShowResult(false);
                setCurrentIndex(0);
                setUserAnswers({});
              }}
            >
              查看详情
            </Button>,
            <Button
              key="retry"
              icon={<ReloadOutlined />}
              onClick={() => {
                setShowResult(false);
                setCurrentIndex(0);
                setUserAnswers({});
              }}
            >
              重新练习
            </Button>,
          ]}
        />
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const currentAnswer = userAnswers[currentQuestion.id];

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8}>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/student/dashboard')}
            >
              返回
            </Button>
          </Col>
          <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
            <Title level={4} style={{ margin: 0 }}>
              {getSubjectName(subject)}练习
            </Title>
          </Col>
          <Col xs={24} sm={8} style={{ textAlign: 'right' }}>
            <Space size="large">
              <Text>
                <ClockCircleOutlined /> {formatTime(elapsed)}
              </Text>
              <Text strong>
                {currentIndex + 1} / {questions.length}
              </Text>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Progress */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={18}>
            <Progress percent={progressPercent} status="active" />
          </Col>
          <Col xs={24} md={6} style={{ textAlign: 'right' }}>
            <Text type="secondary">
              已答题：{answeredCount} / {questions.length}
            </Text>
          </Col>
        </Row>
      </Card>

      {/* Question Card */}
      <Card
        title={
          <Space>
            <Tag color="blue">第 {currentIndex + 1} 题</Tag>
            <Tag color={currentQuestion.difficulty_level === 'easy' ? 'green' : currentQuestion.difficulty_level === 'medium' ? 'orange' : 'red'}>
              {currentQuestion.difficulty_level === 'easy' ? '简单' : currentQuestion.difficulty_level === 'medium' ? '中等' : '困难'}
            </Tag>
          </Space>
        }
        style={{ marginBottom: '24px' }}
      >
        {/* Question Content */}
        <div style={{ marginBottom: '24px', fontSize: '16px', lineHeight: '1.8' }}>
          {currentQuestion.question_type === 'choice' ? (
            <div>
              <Paragraph style={{ fontSize: '18px', marginBottom: '24px' }}>
                {currentQuestion.question_text}
              </Paragraph>

              {currentQuestion.options && (
                <Radio.Group
                  value={currentAnswer}
                  onChange={(e) => handleAnswerSelect(currentQuestion.id, e.target.value)}
                  style={{ width: '100%' }}
                >
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    {JSON.parse(currentQuestion.options).map((option: string, index: number) => (
                      <Radio
                        key={index}
                        value={option}
                        style={{
                          padding: '12px 16px',
                          border: '1px solid #d9d9d9',
                          borderRadius: '8px',
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontSize: '16px' }}>{option}</span>
                      </Radio>
                    ))}
                  </Space>
                </Radio.Group>
              )}
            </div>
          ) : currentQuestion.question_type === 'fill_blank' ? (
            <div>
              <Paragraph style={{ fontSize: '18px', marginBottom: '16px' }}>
                {currentQuestion.question_text}
              </Paragraph>
              <Text type="secondary">请在下方填写答案：</Text>
            </div>
          ) : (
            <Paragraph style={{ fontSize: '18px' }}>
              {currentQuestion.question_text}
            </Paragraph>
          )}
        </div>

        {/* Navigation Buttons */}
        <Row gutter={[16, 16]}>
          <Col xs={12}>
            <Button
              block
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(currentIndex - 1)}
            >
              上一题
            </Button>
          </Col>
          <Col xs={12}>
            {currentIndex === questions.length - 1 ? (
              <Button
                type="primary"
                block
                disabled={!currentAnswer}
                loading={submitting}
                onClick={handleSubmit}
              >
                提交答案
              </Button>
            ) : (
              <Button
                type="primary"
                block
                disabled={!currentAnswer}
                onClick={() => setCurrentIndex(currentIndex + 1)}
              >
                下一题
              </Button>
            )}
          </Col>
        </Row>
      </Card>

      {/* Question Navigator */}
      <Card title="答题卡" size="small">
        <Row gutter={[8, 8]}>
          {questions.map((q, index) => {
            const answered = !!userAnswers[q.id];
            return (
              <Col key={q.id} xs={4} sm={3} md={2}>
                <Button
                  size="small"
                  type={currentIndex === index ? 'primary' : answered ? 'default' : 'dashed'}
                  style={{
                    width: '100%',
                    borderColor: answered ? '#52c41a' : undefined,
                    color: answered ? '#52c41a' : undefined,
                  }}
                  onClick={() => setCurrentIndex(index)}
                >
                  {index + 1}
                </Button>
              </Col>
            );
          })}
        </Row>
      </Card>
    </div>
  );
};

export default Practice;
