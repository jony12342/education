import { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Select,
  DatePicker,
  Button,
  Space,
  Statistic,
  Table,
  Tag,
  Progress,
  Spin,
} from 'antd';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUpOutlined,
  TrendingDownOutlined,
  UserOutlined,
  BookOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { teacherApi } from '@/services/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

interface AnalyticsData {
  class_trend: {
    date: string;
    avg_score: number;
    study_time: number;
    exercise_count: number;
  }[];
  subject_distribution: {
    subject: string;
    avg_score: number;
    exercise_count: number;
  }[];
  student_performance: {
    rank: number;
    student_id: number;
    student_name: string;
    total_score: number;
    study_hours: number;
    completed_lessons: number;
    exercise_accuracy: number;
  }[];
  weak_knowledge_points: {
    name: string;
    error_rate: number;
    total_count: number;
    error_count: number;
  }[];
  homework_completion: {
    period: string;
    assigned: number;
    submitted: number;
    completed: number;
    completion_rate: number;
  }[];
  study_time_distribution: {
    hour: string;
    count: number;
  }[];
}

const TeacherAnalytics = () => {
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [selectedClass, setSelectedClass] = useState<number | undefined>();
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [dateRange, setDateRange] = useState<[any, any]>([
    dayjs().subtract(30, 'days'),
    dayjs(),
  ]);
  const [classes, setClasses] = useState<any[]>([]);

  useEffect(() => {
    fetchClasses();
    fetchAnalyticsData();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await teacherApi.getClasses();
      setClasses(response.data || []);
      if (response.data && response.data.length > 0) {
        setSelectedClass(response.data[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getClassAnalytics(
        selectedClass!,
        {
          subject: selectedSubject !== 'all' ? selectedSubject : undefined,
          start_date: dateRange[0].format('YYYY-MM-DD'),
          end_date: dateRange[1].format('YYYY-MM-DD'),
        }
      );
      setAnalyticsData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setLoading(false);
    }
  };

  const handleExport = () => {
    // 导出数据分析报告
    const data = {
      class_trend: analyticsData?.class_trend,
      subject_distribution: analyticsData?.subject_distribution,
      student_performance: analyticsData?.student_performance,
      weak_knowledge_points: analyticsData?.weak_knowledge_points,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics_${dayjs().format('YYYY-MM-DD')}.json`;
    link.click();
    URL.revokeObjectURL(url);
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

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const performanceColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 80,
      render: (rank: number) => (
        <Tag color={rank <= 3 ? 'gold' : rank <= 10 ? 'blue' : 'default'}>
          #{rank}
        </Tag>
      ),
    },
    {
      title: '学生',
      dataIndex: 'student_name',
      key: 'student_name',
      width: 120,
    },
    {
      title: '总分',
      dataIndex: 'total_score',
      key: 'total_score',
      width: 100,
      render: (score: number) => <Text strong style={{ color: '#1890ff' }}>{score}</Text>,
    },
    {
      title: '学习时长',
      dataIndex: 'study_hours',
      key: 'study_hours',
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
      render: (accuracy: number) => (
        <Progress
          percent={Math.round(accuracy)}
          size="small"
          strokeColor={accuracy >= 80 ? '#52c41a' : accuracy >= 60 ? '#faad14' : '#ff4d4f'}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>数据分析</Title>
            <Paragraph type="secondary">
              深度分析班级学习数据，发现教学洞察
            </Paragraph>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              导出报告
            </Button>
          </Col>
        </Row>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={16} align="middle">
          <Col span={6}>
            <Text strong>选择班级：</Text>
            <Select
              style={{ width: '100%', marginTop: '8px' }}
              placeholder="请选择班级"
              value={selectedClass}
              onChange={setSelectedClass}
            >
              {classes.map((cls) => (
                <Select.Option key={cls.id} value={cls.id}>
                  {cls.name}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <Text strong>选择科目：</Text>
            <Select
              style={{ width: '100%', marginTop: '8px' }}
              value={selectedSubject}
              onChange={setSelectedSubject}
            >
              <Select.Option value="all">全部科目</Select.Option>
              <Select.Option value="math">数学</Select.Option>
              <Select.Option value="chinese">语文</Select.Option>
              <Select.Option value="english">英语</Select.Option>
              <Select.Option value="science">科学</Select.Option>
            </Select>
          </Col>
          <Col span={8}>
            <Text strong>时间范围：</Text>
            <RangePicker
              style={{ width: '100%', marginTop: '8px' }}
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [any, any])}
            />
          </Col>
          <Col span={4}>
            <Button
              type="primary"
              block
              style={{ marginTop: '24px' }}
              onClick={fetchAnalyticsData}
              loading={loading}
            >
              应用筛选
            </Button>
          </Col>
        </Row>
      </Card>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '100px' }}>
          <Spin size="large" />
        </div>
      ) : analyticsData ? (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* Overview Statistics */}
          <Row gutter={16}>
            <Col span={6}>
              <Card>
                <Statistic
                  title="平均分"
                  value={
                    analyticsData.class_trend.length > 0
                      ? Math.round(
                          analyticsData.class_trend.reduce((sum, t) => sum + t.avg_score, 0) /
                            analyticsData.class_trend.length
                        )
                      : 0
                  }
                  suffix="分"
                  prefix={<TrophyOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="总学习时长"
                  value={
                    analyticsData.class_trend.length > 0
                      ? Math.round(
                          analyticsData.class_trend.reduce((sum, t) => sum + t.study_time, 0) / 60
                        )
                      : 0
                  }
                  suffix="小时"
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="练习题数"
                  value={
                    analyticsData.class_trend.length > 0
                      ? analyticsData.class_trend.reduce((sum, t) => sum + t.exercise_count, 0)
                      : 0
                  }
                  prefix={<BookOutlined />}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="作业完成率"
                  value={
                    analyticsData.homework_completion.length > 0
                      ? Math.round(
                          analyticsData.homework_completion.reduce(
                            (sum, h) => sum + h.completion_rate,
                            0
                          ) / analyticsData.homework_completion.length
                        )
                      : 0
                  }
                  suffix="%"
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
          </Row>

          {/* Learning Trend Chart */}
          <Card title="学习趋势分析" extra={<Tag color="blue">近30天</Tag>}>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData.class_trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="avg_score"
                  stroke="#8884d8"
                  fill="#8884d8"
                  name="平均分"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="study_time"
                  stroke="#82ca9d"
                  fill="#82ca9d"
                  name="学习时长(分钟)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Subject Distribution */}
          <Row gutter={16}>
            <Col span={12}>
              <Card title="科目表现对比">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData.subject_distribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avg_score" fill="#1890ff" name="平均分" />
                    <Bar dataKey="exercise_count" fill="#52c41a" name="练习题数" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="知识点薄弱点">
                {analyticsData.weak_knowledge_points.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analyticsData.weak_knowledge_points.slice(0, 5)}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => entry.name}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="error_count"
                        nameKey="name"
                      >
                        {analyticsData.weak_knowledge_points.slice(0, 5).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                    <Tooltip />
                  </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px' }}>
                    <Text type="secondary">暂无薄弱点数据</Text>
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          {/* Student Performance Ranking */}
          <Card title="学生表现排名">
            <Table
              dataSource={analyticsData.student_performance}
              columns={performanceColumns}
              rowKey="student_id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 名学生`,
              }}
              summary={(pageData) => {
                const avgScore =
                  pageData.reduce((sum, p) => sum + p.total_score, 0) / pageData.length;
                return (
                  <Table.Summary fixed>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0} colSpan={3} align="right">
                        <Text strong>班级平均分</Text>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={1}>
                        <Text strong style={{ color: '#1890ff' }}>
                          {Math.round(avgScore)}分
                        </Text>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                );
              }}
            />
          </Card>

          {/* Homework Completion Rate */}
          <Card title="作业完成率趋势">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData.homework_completion}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="completion_rate" stroke="#ff7300" name="完成率(%)" />
                <Line type="monotone" dataKey="submitted" stroke="#00C49F" name="提交数" />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Study Time Distribution */}
          <Card title="学习时段分布">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analyticsData.study_time_distribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" name="学习人数" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Space>
      ) : null}
    </div>
  );
};

export default TeacherAnalytics;
