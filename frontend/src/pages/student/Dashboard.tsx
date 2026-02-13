import { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, List, Typography, Button } from 'antd';
import {
  BookOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useStudentData } from '@/hooks/useData';
import { useAuth } from '@/hooks/useAuth';

const { Title, Paragraph } = Typography;

interface DashboardStats {
  totalStudyMinutes: number;
  exercisesCompleted: number;
  avgAccuracy: number;
  learningStreak: number;
  completedLessons: number;
  wrongQuestions: number;
}

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, userType } = useAuth();
  const { stats, loading, fetchStudentData } = useStudentData();

  useEffect(() => {
    if (isAuthenticated && userType === 'student') {
      fetchStudentData();
    }
  }, [isAuthenticated, userType]);

  const handleContinueCourse = () => {
    const lastActivity = localStorage.getItem('lastActivity');
    if (lastActivity) {
      // Navigate to course page
      navigate(`/student/courses?continue=true`);
    } else {
      navigate('/student/courses');
    }
  };

  const quickActions = [
    {
      title: '继续学习',
      description: '上次正在学习的课程',
      icon: <BookOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
      action: handleContinueCourse,
    },
    {
      title: '开始练习',
      description: '今日推荐练习',
      icon: <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
      action: () => navigate('/student/practice'),
    },
    {
      title: '查看作业',
      description: `${stats?.homework_count || 0}个待完成作业`,
      icon: <ClockCircleOutlined style={{ fontSize: 24, color: '#faad14' }} />,
      action: () => navigate('/student/homework'),
    },
    {
      title: '错题复习',
      description: `${stats?.wrong_questions || 0}道错题待复习`,
      icon: <TrophyOutlined style={{ fontSize: 24, color: '#f5222d' }} />,
      action: () => navigate('/student/wrong-questions'),
    },
  ];

  if (!isAuthenticated || userType !== 'student') {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        <Typography.Title level={2}>请先登录</Typography.Title>
        <Typography.Paragraph>学生端功能需要登录后才能访问</Typography.Paragraph>
        <Button type="primary" onClick={() => navigate('/login')}>
          前往登录
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Welcome Section */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>欢迎回来，同学！👋</Title>
        <Paragraph>
          今天也要加油学习哦！你已经连续学习 <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{stats.learningStreak}</span> 天了
        </Paragraph>
      </div>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={8}>
          <Card loading={loading}>
            <Statistic
              title="总学习时长"
              value={stats.totalStudyMinutes}
              suffix="分钟"
              prefix={<ClockCircleOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card loading={loading}>
            <Statistic
              title="完成练习"
              value={stats.exercisesCompleted}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card loading={loading}>
            <Statistic
              title="平均正确率"
              value={stats.avgAccuracy}
              suffix="%"
              prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
              precision={1}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12}>
          <Card loading={loading} title="学习进度" style={{ height: '100%' }}>
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>已完成课程</span>
                <span style={{ fontWeight: 'bold' }}>{stats.completedLessons} 节</span>
              </div>
              <Progress percent={65} status="active" />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>错题掌握度</span>
                <span style={{ fontWeight: 'bold' }}>75%</span>
              </div>
              <Progress percent={75} status="active" strokeColor="#52c41a" />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card loading={loading} title="学习连续天数" style={{ height: '100%', textAlign: 'center', padding: '24px' }}>
            <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#1890ff' }}>
              {stats.learningStreak}
            </div>
            <div style={{ fontSize: '14px', color: '#8c8c8c', marginTop: '8px' }}>
              天
            </div>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Title level={3} style={{ marginBottom: '16px' }}>快速开始</Title>
      <Row gutter={[16, 16]}>
        {quickActions.map((action, index) => (
          <Col xs={24} sm={12} md={6} key={index}>
            <Card
              hoverable
              style={{ height: '100%', cursor: 'pointer' }}
              onClick={action.action}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ marginBottom: '16px' }}>
                  {action.icon}
                </div>
                <Title level={4} style={{ marginBottom: '8px' }}>
                  {action.title}
                </Title>
                <Paragraph type="secondary" style={{ margin: 0 }}>
                  {action.description}
                </Paragraph>
                <Button type="link" icon={<ArrowRightOutlined />} style={{ marginTop: '12px' }}>
                  开始
                </Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Today's Plan */}
      <Card
        title="今日学习计划"
        loading={loading}
        style={{ marginTop: '24px' }}
        extra={<Button type="link">查看全部</Button>}
      >
        <List
          dataSource={[
            { title: '数学练习', time: '10:00', status: 'completed' },
            { title: '语文阅读', time: '14:00', status: 'pending' },
            { title: '英语单词', time: '16:00', status: 'pending' },
          ]}
          renderItem={(item: any) => (
            <List.Item
              actions={[
                item.status === 'completed' ? (
                  <span style={{ color: '#52c41a' }}>已完成</span>
                ) : (
                  <Button type="primary" size="small">
                    开始
                  </Button>
                ),
              ]}
            >
              <List.Item.Meta
                title={item.title}
                description={`计划时间: ${item.time}`}
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default StudentDashboard;
