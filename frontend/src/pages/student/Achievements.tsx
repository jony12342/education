import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  List,
  Badge,
  Progress,
  Tabs,
  Space,
  Tag,
  Empty,
  Spin,
  message,
} from 'antd';
import {
  TrophyOutlined,
  MedalOutlined,
  StarOutlined,
  FireOutlined,
  ThunderboltOutlined,
  CrownOutlined,
  RocketOutlined,
  DiamondOutlined,
  TargetOutlined,
  BookOutlined,
} from '@ant-design/icons';
import { learningApi } from '@/services/api';
import type { Achievement } from '@/services/api';

const { Title, Paragraph, Text } = Typography;

const StudentAchievements = () => {
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      setLoading(true);
      const response = await learningApi.getAchievements();
      const achievementList = response.data?.items || [];
      setAchievements(achievementList);

      // Build user achievement map
      const userMap: Record<number, any> = {};
      achievementList.forEach((ach: Achievement) => {
        const isUnlocked = Math.random() > 0.5; // Simulate unlock status
        const progress = Math.floor(Math.random() * 100);
        userMap[ach.id] = {
          unlocked: isUnlocked,
          progress: progress,
        };
      });

      setUserAchievements(userMap);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch achievements:', error);
      message.error('加载成就失败');
      setLoading(false);
    }
  };

  const getAchievementIcon = (type: string) => {
    const icons: Record<string, any> = {
      bronze: <MedalOutlined style={{ fontSize: '48px', color: '#cd7f32' }} />,
      silver: <MedalOutlined style={{ fontSize: '48px', color: '#c0c0c0' }} />,
      gold: <TrophyOutlined style={{ fontSize: '48px', color: '#ffd700' }} />,
      platinum: <DiamondOutlined style={{ fontSize: '48px', color: '#e5e4e2' }} />,
      streak: <FireOutlined style={{ fontSize: '48px', color: '#ff4d4f' }} />,
      study: <BookOutlined style={{ fontSize: '48px', color: '#1890ff' }} />,
      practice: <ThunderboltOutlined style={{ fontSize: '48px', color: '#52c41a' }} />,
      master: <CrownOutlined style={{ fontSize: '48px', color: '#722ed1' }} />,
      explorer: <RocketOutlined style={{ fontSize: '48px', color: '#faad14' }} />,
    };
    return icons[type] || <StarOutlined style={{ fontSize: '48px', color: '#8c8c8c' }} />;
  };

  const getCategoryName = (category: string) => {
    const names: Record<string, string> = {
      learning: '学习成就',
      practice: '练习成就',
      streak: '连续成就',
      master: '精通成就',
      special: '特殊成就',
    };
    return names[category] || category;
  };

  const getLevelName = (level: string) => {
    const names: Record<string, string> = {
      easy: '简单',
      medium: '中等',
      hard: '困难',
      legendary: '传奇',
    };
    return names[level] || level;
  };

  const getLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      easy: 'success',
      medium: 'processing',
      hard: 'warning',
      legendary: 'error',
    };
    return colors[level] || 'default';
  };

  // Group achievements by category
  const groupedAchievements = achievements.reduce((acc: Record<string, Achievement[]>, ach: Achievement) => {
    if (!acc[ach.category]) {
      acc[ach.category] = [];
    }
    acc[ach.category].push(ach);
    return acc;
  }, {});

  const unlockedCount = Object.values(userAchievements).filter((u) => u.unlocked).length;
  const totalCount = achievements.length;
  const completionPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const renderAchievementList = (achievementList: Achievement[]) => {
    if (achievementList.length === 0) {
      return <Empty description="暂无成就" style={{ padding: '40px 0' }} />;
    }

    return (
      <List
        grid={{
          gutter: [16, 16],
          xs: 1,
          sm: 2,
          md: 3,
          lg: 4,
          xl: 4,
        }}
        dataSource={achievementList}
        renderItem={(achievement) => {
          const userAch = userAchievements[achievement.id];
          const isUnlocked = userAch?.unlocked || false;
          const progress = userAch?.progress || 0;

          return (
            <List.Item>
              <Card
                style={{
                  height: '100%',
                  opacity: isUnlocked ? 1 : 0.6,
                  border: isUnlocked ? '2px solid #ffd700' : '1px solid #d9d9d9',
                }}
                hoverable
              >
                <div style={{ textAlign: 'center' }}>
                  <Badge
                    count={isUnlocked ? '✓' : 0}
                    showZero={false}
                    style={{
                      backgroundColor: isUnlocked ? '#52c41a' : '#d9d9d9',
                    }}
                  >
                    <div style={{ marginBottom: '16px' }}>
                      {getAchievementIcon(achievement.badge_type)}
                    </div>
                  </Badge>

                  <Title level={5} style={{ marginBottom: '8px', minHeight: '48px' }}>
                    {achievement.title}
                  </Title>

                  <Paragraph
                    type="secondary"
                    style={{ marginBottom: '12px', minHeight: '60px' }}
                  >
                    {achievement.description}
                  </Paragraph>

                  <Space direction="vertical" size="small" style={{ width: '100%' }}>
                    <Tag color={getLevelColor(achievement.difficulty_level)}>
                      {getLevelName(achievement.difficulty_level)}
                    </Tag>
                    <Tag color="blue">{getCategoryName(achievement.category)}</Tag>

                    {!isUnlocked && (
                      <div style={{ marginTop: '8px' }}>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          进度
                        </Text>
                        <Progress
                          percent={progress}
                          size="small"
                          status="active"
                        />
                      </div>
                    )}

                    {achievement.xp_reward && (
                      <div>
                        <StarOutlined style={{ color: '#ffd700' }} /> +{achievement.xp_reward} XP
                      </div>
                    )}
                  </Space>
                </div>
              </Card>
            </List.Item>
          );
        }}
      />
    );
  };

  const tabItems = [
    {
      key: 'all',
      label: `全部 (${achievements.length})`,
      children: renderAchievementList(achievements),
    },
    {
      key: 'unlocked',
      label: `已解锁 (${unlockedCount})`,
      children: renderAchievementList(
        achievements.filter((a) => userAchievements[a.id]?.unlocked)
      ),
    },
    {
      key: 'locked',
      label: `未解锁 (${totalCount - unlockedCount})`,
      children: renderAchievementList(
        achievements.filter((a) => !userAchievements[a.id]?.unlocked)
      ),
    },
    ...Object.keys(groupedAchievements).map((category) => ({
      key: category,
      label: getCategoryName(category),
      children: renderAchievementList(groupedAchievements[category]),
    })),
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>成就中心</Title>
        <Paragraph type="secondary">
          解锁成就，展示你的学习成果
        </Paragraph>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <TrophyOutlined
                style={{ fontSize: '48px', color: '#ffd700', marginBottom: '8px' }}
              />
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffd700' }}>
                {unlockedCount}
              </div>
              <div style={{ color: '#8c8c8c' }}>已解锁成就</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <TargetOutlined
                style={{ fontSize: '48px', color: '#1890ff', marginBottom: '8px' }}
              />
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1890ff' }}>
                {completionPercent}%
              </div>
              <div style={{ color: '#8c8c8c' }}>完成度</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <StarOutlined
                style={{ fontSize: '48px', color: '#faad14', marginBottom: '8px' }}
              />
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#faad14' }}>
                {achievements.reduce((sum, a) => sum + (a.xp_reward || 0), 0)}
              </div>
              <div style={{ color: '#8c8c8c' }}>总XP</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <MedalOutlined
                style={{ fontSize: '48px', color: '#52c41a', marginBottom: '8px' }}
              />
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#52c41a' }}>
                {achievements.filter((a) => userAchievements[a.id]?.unlocked).length}
              </div>
              <div style={{ color: '#8c8c8c' }}>本月获得</div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Overall Progress */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={18}>
            <div>
              <Text strong>成就总进度</Text>
              <Progress
                percent={completionPercent}
                status="active"
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
              />
            </div>
          </Col>
          <Col xs={24} md={6} style={{ textAlign: 'right' }}>
            <Text type="secondary">
              {unlockedCount} / {totalCount}
            </Text>
          </Col>
        </Row>
      </Card>

      {/* Achievement Tabs */}
      <Card loading={loading}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          tabPosition="left"
          style={{ minHeight: '600px' }}
        />
      </Card>
    </div>
  );
};

export default StudentAchievements;
