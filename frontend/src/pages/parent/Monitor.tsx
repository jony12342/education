import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Statistic,
  Progress,
  List,
  Tag,
  Space,
  Button,
  Select,
  DatePicker,
  Empty,
  Spin,
  message,
} from 'antd';
import {
  ArrowLeftOutlined,
  ClockCircleOutlined,
  BookOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { parentApi, learningApi } from '@/services/api';
import type { User, LearningRecord } from '@/services/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

const ParentMonitor = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedChildId = searchParams.get('child_id');

  const [children, setChildren] = useState<User[]>([]);
  const [selectedChild, setSelectedChild] = useState<number | null>(
    selectedChildId ? Number(selectedChildId) : null
  );
  const [todayStats, setTodayStats] = useState<any>(null);
  const [recentActivities, setRecentActivities] = useState<LearningRecord[]>([]);
  const [weeklyData, setWeeklyData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      fetchMonitorData();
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

  const fetchMonitorData = async () => {
    if (!selectedChild) return;

    try {
      setLoading(true);

      // Fetch today's stats, recent activities, and weekly data in parallel
      const [todayResp, activityResp, weeklyResp, streakResp] = await Promise.all([
        parentApi.getChildToday(selectedChild),
        parentApi.getChildActivity(selectedChild, { limit: 20 }),
        learningApi.getExerciseRecords({ days: 7, user_id: selectedChild }),
        learningApi.getLearningStreak(),
      ]);

      setTodayStats(todayResp.data || {});
      setRecentActivities(activityResp.data?.items || []);
      setWeeklyData(weeklyResp.data || {});

      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch monitor data:', error);
      message.error('加载监控数据失败');
      setLoading(false);
    }
  };

  const getActivityIcon = (activityType: string) => {
    const icons: Record<string, any> = {
      lesson_watch: <BookOutlined style={{ color: '#1890ff' }} />,
      practice: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      quiz: <TrophyOutlined style={{ color: '#faad14' }} />,
      homework: <BookOutlined style={{ color: '#722ed1' }} />,
    };
    return icons[activityType] || <BookOutlined />;
  };

  const getActivityName = (activityType: string) => {
    const names: Record<string, string> = {
      lesson_watch: '课程学习',
      practice: '练习',
      quiz: '测验',
      homework: '作业',
    };
    return names[activityType] || activityType;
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

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Space>
              <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/parent')}
              >
                返回
              </Button>
              <Title level={2} style={{ margin: 0 }}>
                学习监控
              </Title>
            </Space>
          </Col>
          <Col>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchMonitorData}
              loading={loading}
            >
              刷新
            </Button>
          </Col>
        </Row>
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

      {selectedChild && (
        <>
          {/* Today's Statistics */}
          <Card
            title={<Text strong>今日学习数据</Text>}
            style={{ marginBottom: '24px' }}
            loading={loading}
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="今日学习时长"
                    value={todayStats?.total_minutes || 0}
                    suffix="分钟"
                    prefix={<ClockCircleOutlined style={{ color: '#1890ff' }} />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="今日练习数"
                    value={todayStats?.exercises_count || 0}
                    prefix={<BookOutlined style={{ color: '#52c41a' }} />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="今日正确率"
                    value={todayStats?.accuracy || 0}
                    suffix="%"
                    prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
                    valueStyle={{ color: '#faad14' }}
                    precision={1}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="连续学习天数"
                    value={todayStats?.streak || 0}
                    suffix="天"
                    prefix={<CheckCircleOutlined style={{ color: '#722ed1' }} />}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
            </Row>
          </Card>

          {/* Weekly Progress */}
          <Card
            title={<Text strong>本周学习概况</Text>}
            style={{ marginBottom: '24px' }}
            loading={loading}
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <Card type="inner" title="本周学习时长">
                  <Progress
                    type="circle"
                    percent={Math.min(
                      100,
                      Math.round(((weeklyData?.total_study_minutes || 0) / 300) * 100)
                    )}
                    format={(percent) => `${weeklyData?.total_study_minutes || 0} 分钟`}
                    strokeColor="#1890ff"
                  />
                  <Paragraph type="secondary" style={{ textAlign: 'center', marginTop: '8px' }}>
                    目标：300 分钟/周
                  </Paragraph>
                </Card>
              </Col>
              <Col xs={24} md={12}>
                <Card type="inner" title="本周练习情况">
                  <Row gutter={[16, 16]}>
                    <Col span={12}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#52c41a' }}>
                          {weeklyData?.total_exercises || 0}
                        </div>
                        <div style={{ color: '#8c8c8c' }}>完成练习</div>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#faad14' }}>
                          {weeklyData?.avg_accuracy || 0}%
                        </div>
                        <div style={{ color: '#8c8c8c' }}>平均正确率</div>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          </Card>

          {/* Recent Activities */}
          <Card
            title={<Text strong>最近学习活动</Text>}
            loading={loading}
          >
            {recentActivities.length === 0 ? (
              <Empty description="暂无学习记录" style={{ padding: '40px 0' }} />
            ) : (
              <List
                dataSource={recentActivities}
                renderItem={(activity) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={getActivityIcon(activity.activity_type)}
                      title={
                        <Space>
                          <Text strong>{getActivityName(activity.activity_type)}</Text>
                          <Tag color="blue">{getSubjectName(activity.subject)}</Tag>
                          {activity.is_correct !== undefined && (
                            <Tag color={activity.is_correct ? 'success' : 'error'}>
                              {activity.is_correct ? '正确' : '错误'}
                            </Tag>
                          )}
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size="small">
                          <Text type="secondary">
                            时长：{activity.duration_minutes || 0} 分钟
                          </Text>
                          <Text type="secondary">
                            时间：{new Date(activity.created_at).toLocaleString()}
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </>
      )}

      {!selectedChild && (
        <Card>
          <Empty description="请先选择一个孩子" style={{ padding: '60px 0' }} />
        </Card>
      )}
    </div>
  );
};

export default ParentMonitor;
