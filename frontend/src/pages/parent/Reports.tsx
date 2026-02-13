import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  List,
  Tag,
  Button,
  Select,
  DatePicker,
  Space,
  Empty,
  Spin,
  message,
  Modal,
  Progress,
  Statistic,
} from 'antd';
import {
  FileTextOutlined,
  EyeOutlined,
  DownloadOutlined,
  CalendarOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  BookOutlined,
} from '@ant-design/icons';
import { parentApi } from '@/services/api';
import type { LearningReport } from '@/services/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

const ParentReports = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedChildId = searchParams.get('child_id');

  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState<number | null>(
    selectedChildId ? Number(selectedChildId) : null
  );
  const [reports, setReports] = useState<LearningReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [reportDetailModalVisible, setReportDetailModalVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState<LearningReport | null>(null);
  const [generateModalVisible, setGenerateModalVisible] = useState(false);
  const [dateRange, setDateRange] = useState<[any, any]>([
    dayjs().subtract(7, 'days'),
    dayjs(),
  ]);

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedChild) {
      fetchReports();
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

  const fetchReports = async () => {
    if (!selectedChild) return;

    try {
      setLoading(true);
      const response = await parentApi.getReports();
      const reportList = response.data?.items || [];
      // Filter reports by selected child
      const childReports = reportList.filter((r: LearningReport) => r.child_id === selectedChild);
      setReports(childReports);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      message.error('加载报告失败');
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedChild || !dateRange || dateRange.length !== 2) {
      message.warning('请选择日期范围');
      return;
    }

    try {
      setLoading(true);

      await parentApi.createReport({
        child_id: selectedChild,
        start_date: dateRange[0].format('YYYY-MM-DD'),
        end_date: dateRange[1].format('YYYY-MM-DD'),
      });

      message.success('报告生成成功');
      setGenerateModalVisible(false);
      fetchReports();
      setLoading(false);
    } catch (error) {
      console.error('Failed to generate report:', error);
      message.error('生成报告失败');
      setLoading(false);
    }
  };

  const handleViewReport = (report: LearningReport) => {
    setSelectedReport(report);
    setReportDetailModalVisible(true);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#52c41a';
    if (score >= 75) return '#1890ff';
    if (score >= 60) return '#faad14';
    return '#ff4d4f';
  };

  const getScoreLevel = (score: number) => {
    if (score >= 90) return '优秀';
    if (score >= 75) return '良好';
    if (score >= 60) return '及格';
    return '需努力';
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Button
              icon={<CalendarOutlined />}
              onClick={() => navigate('/parent')}
              style={{ marginRight: '12px' }}
            >
              返回
            </Button>
            <Title level={2} style={{ display: 'inline-block' }}>
              学习报告
            </Title>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<FileTextOutlined />}
              onClick={() => setGenerateModalVisible(true)}
            >
              生成新报告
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

      {/* Reports List */}
      <Card
        title={
          <Space>
            <Text>报告列表</Text>
            <Tag color="blue">{reports.length} 份</Tag>
          </Space>
        }
        loading={loading}
      >
        {reports.length === 0 ? (
          <Empty
            description="暂无学习报告"
            style={{ padding: '60px 0' }}
          >
            <Button type="primary" icon={<FileTextOutlined />} onClick={() => setGenerateModalVisible(true)}>
              生成第一份报告
            </Button>
          </Empty>
        ) : (
          <List
            dataSource={reports}
            renderItem={(report) => (
              <List.Item
                actions={[
                  <Button
                    type="primary"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewReport(report)}
                  >
                    查看详情
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        background: getScoreColor(report.overall_score || 0),
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '20px',
                        fontWeight: 'bold',
                      }}
                    >
                      {report.overall_score || 0}
                    </div>
                  }
                  title={
                    <Space>
                      <Text strong>
                        {dayjs(report.start_date).format('YYYY-MM-DD')} 至{' '}
                        {dayjs(report.end_date).format('YYYY-MM-DD')}
                      </Text>
                      <Tag color={getScoreColor(report.overall_score || 0)}>
                        {getScoreLevel(report.overall_score || 0)}
                      </Tag>
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Text type="secondary">
                        生成时间：{dayjs(report.created_at).format('YYYY-MM-DD HH:mm')}
                      </Text>
                      <Space size="middle">
                        <Text type="secondary">
                          <ClockCircleOutlined /> {report.total_study_time || 0} 分钟
                        </Text>
                        <Text type="secondary">
                          <BookOutlined /> {report.completed_lessons || 0} 节课
                        </Text>
                        <Text type="secondary">
                          <TrophyOutlined /> 正确率 {report.accuracy || 0}%
                        </Text>
                      </Space>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* Report Detail Modal */}
      <Modal
        title="学习报告详情"
        open={reportDetailModalVisible}
        onCancel={() => setReportDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setReportDetailModalVisible(false)}>
            关闭
          </Button>,
          <Button key="download" type="primary" icon={<DownloadOutlined />}>
            下载报告
          </Button>,
        ]}
        width={800}
      >
        {selectedReport && (
          <div>
            {/* Header */}
            <Card style={{ marginBottom: '16px', textAlign: 'center' }}>
              <Title level={3} style={{ margin: 0 }}>
                学习成绩报告
              </Title>
              <Paragraph type="secondary">
                {dayjs(selectedReport.start_date).format('YYYY年MM月DD日')} 至{' '}
                {dayjs(selectedReport.end_date).format('YYYY年MM月DD日')}
              </Paragraph>
            </Card>

            {/* Overall Score */}
            <Card style={{ marginBottom: '16px' }}>
              <Row gutter={[24, 16]}>
                <Col xs={24} md={8} style={{ textAlign: 'center' }}>
                  <Progress
                    type="circle"
                    percent={selectedReport.overall_score || 0}
                    format={(percent) => `${percent}`}
                    strokeColor={getScoreColor(selectedReport.overall_score || 0)}
                    size={120}
                  />
                  <div style={{ marginTop: '8px' }}>
                    <Text strong>综合得分</Text>
                  </div>
                </Col>
                <Col xs={24} md={8}>
                  <Statistic
                    title="学习时长"
                    value={selectedReport.total_study_time || 0}
                    suffix="分钟"
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
                <Col xs={24} md={8}>
                  <Statistic
                    title="完成课程"
                    value={selectedReport.completed_lessons || 0}
                    suffix="节"
                    prefix={<BookOutlined />}
                  />
                </Col>
              </Row>
            </Card>

            {/* Subject Performance */}
            <Card
              title={<Text strong>各科表现</Text>}
              style={{ marginBottom: '16px' }}
            >
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                {selectedReport.subject_performance && Object.keys(selectedReport.subject_performance).length > 0 ? (
                  Object.entries(selectedReport.subject_performance).map(([subject, data]: [string, any]) => (
                    <div key={subject}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <Text strong>{subject}</Text>
                        <Text>{data.score || 0} 分</Text>
                      </div>
                      <Progress
                        percent={data.score || 0}
                        strokeColor={getScoreColor(data.score || 0)}
                      />
                    </div>
                  ))
                ) : (
                  <Text type="secondary">暂无详细数据</Text>
                )}
              </Space>
            </Card>

            {/* AI Suggestions */}
            {selectedReport.ai_suggestions && (
              <Card title={<Text strong>AI 建议</Text>} style={{ background: '#f0f2f5' }}>
                <Paragraph>
                  {selectedReport.ai_suggestions}
                </Paragraph>
              </Card>
            )}
          </div>
        )}
      </Modal>

      {/* Generate Report Modal */}
      <Modal
        title="生成学习报告"
        open={generateModalVisible}
        onCancel={() => setGenerateModalVisible(false)}
        onOk={handleGenerateReport}
        confirmLoading={loading}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Text strong>选择孩子：</Text>
            <Select
              value={selectedChild}
              onChange={setSelectedChild}
              style={{ width: '100%', marginTop: '8px' }}
              placeholder="请选择孩子"
            >
              {children.map((child) => (
                <Select.Option key={child.id} value={child.id}>
                  {child.real_name || child.username}
                </Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong>选择日期范围：</Text>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [any, any])}
              style={{ width: '100%', marginTop: '8px' }}
            />
          </div>

          <div>
            <Text type="secondary">
              系统将基于所选时间段内的学习数据，生成包含学习时长、课程完成情况、各科表现和AI建议的详细报告。
            </Text>
          </div>
        </Space>
      </Modal>
    </div>
  );
};

export default ParentReports;
