import { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Select,
  message,
  List,
  Avatar,
  Tabs,
  Input,
  Alert,
  Spin,
  Statistic,
  Progress,
  Empty,
  Divider,
  Descriptions,
} from 'antd';
import {
  SyncOutlined,
  CloudDownloadOutlined,
  BookOutlined,
  PlayCircleOutlined,
  FileTextOutlined,
  SearchOutlined,
  FilterOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { contentApi } from '@/services/api';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

interface ExternalResource {
  id: string;
  title: string;
  description: string;
  subject: string;
  grade_level: string;
  source: 'khan_academy' | 'openstax';
  url: string;
  thumbnail_url?: string;
  video_url?: string;
  duration?: number;
  difficulty_level?: string;
  type?: 'video' | 'text' | 'exercise';
  synced: boolean;
  synced_at?: string;
}

interface SyncResult {
  platform: string;
  success: boolean;
  total_fetched: number;
  total_synced: number;
  message: string;
}

const AdminExternalResources = () => {
  const [khanResources, setKhanResources] = useState<ExternalResource[]>([]);
  const [openstaxResources, setOpenstaxResources] = useState<ExternalResource[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncModalVisible, setSyncModalVisible] = useState(false);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [selectedResource, setSelectedResource] = useState<ExternalResource | null>(null);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncResults, setSyncResults] = useState<SyncResult[]>([]);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('khan_academy');
  const [searchText, setSearchText] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getExternalResources();
      setKhanResources(response.data?.khan_academy || []);
      setOpenstaxResources(response.data?.openstax || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch external resources:', error);
      message.error('加载外部资源失败');
      setLoading(false);
    }
  };

  const handleSync = async (values: any) => {
    const { platforms, subject, grade_level } = values;

    setSyncing(true);
    setSyncProgress(0);
    setSyncResults([]);

    const totalPlatforms = platforms.length;
    let currentPlatform = 0;

    for (const platform of platforms) {
      try {
        setSyncProgress(Math.round((currentPlatform / totalPlatforms) * 100));

        const response = await contentApi.syncExternalResources({
          platform,
          subject,
          grade_level,
        });

        setSyncResults((prev) => [
          ...prev,
          {
            platform,
            success: response.data?.success || false,
            total_fetched: response.data?.total_fetched || 0,
            total_synced: response.data?.total_synced || 0,
            message: response.data?.message || '',
          },
        ]);

        currentPlatform++;
      } catch (error) {
        console.error(`Failed to sync ${platform}:`, error);
        setSyncResults((prev) => [
          ...prev,
          {
            platform,
            success: false,
            total_fetched: 0,
            total_synced: 0,
            message: '同步失败',
          },
        ]);
      }
    }

    setSyncProgress(100);
    setSyncing(false);

    // Refresh resources
    await fetchResources();

    message.success(`成功同步 ${syncResults.length} 个平台`);
    setTimeout(() => {
      setSyncModalVisible(false);
      setSyncResults([]);
    }, 3000);
  };

  const syncToDatabase = async (resource: ExternalResource) => {
    try {
      setLoading(true);
      await contentApi.syncSingleResource(resource);
      message.success('同步成功');
      fetchResources();
      setLoading(false);
    } catch (error) {
      console.error('Failed to sync resource:', error);
      message.error('同步失败');
      setLoading(false);
    }
  };

  const handlePreview = (resource: ExternalResource) => {
    setSelectedResource(resource);
    setPreviewModalVisible(true);
  };

  const openResource = (resource: ExternalResource) => {
    window.open(resource.url, '_blank');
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

  const getSourceTag = (source: string) => {
    const config: Record<string, { color: string; text: string }> = {
      khan_academy: { color: 'blue', text: 'Khan Academy' },
      openstax: { color: 'green', text: 'OpenStax' },
    };
    const c = config[source] || { color: 'default', text: source };
    return <Tag color={c.color}>{c.text}</Tag>;
  };

  const filterResources = (resources: ExternalResource[]) => {
    return resources.filter((r) => {
      const matchSearch = r.title.toLowerCase().includes(searchText.toLowerCase());
      const matchSubject = selectedSubject === 'all' || r.subject === selectedSubject;
      const matchGrade = selectedGrade === 'all' || r.grade_level === selectedGrade;
      return matchSearch && matchSubject && matchGrade;
    });
  };

  const renderResourceList = (resources: ExternalResource[]) => {
    const filtered = filterResources(resources);

    if (filtered.length === 0) {
      return (
        <Empty
          description="暂无符合条件的资源"
          style={{ padding: '40px' }}
        />
      );
    }

    return (
      <List
        grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 3, xl: 4, xxl: 4 }}
        dataSource={filtered}
        renderItem={(item) => (
          <List.Item>
            <Card
              hoverable
              cover={
                item.thumbnail_url ? (
                  <div style={{ height: '160px', overflow: 'hidden' }}>
                    <img
                      alt={item.title}
                      src={item.thumbnail_url}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      height: '160px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#f0f2f5',
                    }}
                  >
                    {item.type === 'video' ? (
                      <PlayCircleOutlined style={{ fontSize: '48px', color: '#8c8c8c' }} />
                    ) : (
                      <FileTextOutlined style={{ fontSize: '48px', color: '#8c8c8c' }} />
                    )}
                  </div>
                )
              }
              actions={[
                <Button
                  key="preview"
                  type="text"
                  icon={<SearchOutlined />}
                  onClick={() => handlePreview(item)}
                >
                  预览
                </Button>,
                <Button
                  key="open"
                  type="text"
                  icon={<CloudDownloadOutlined />}
                  onClick={() => openResource(item)}
                >
                  打开
                </Button>,
                !item.synced ? (
                  <Button
                    key="sync"
                    type="text"
                    icon={<SyncOutlined />}
                    onClick={() => syncToDatabase(item)}
                  >
                    同步
                  </Button>
                ) : (
                  <Button
                    key="synced"
                    type="text"
                    icon={<CheckCircleOutlined />}
                    disabled
                  >
                    已同步
                  </Button>
                ),
              ]}
            >
              <Card.Meta
                title={
                  <div
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.title}
                  </div>
                }
                description={
                  <div>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <div>
                        {getSourceTag(item.source)}
                        <Tag color="cyan">{getSubjectName(item.subject)}</Tag>
                        <Tag>{getGradeName(item.grade_level)}</Tag>
                      </div>
                      <Text
                        ellipsis={{ tooltip: item.description }}
                        style={{ fontSize: '12px' }}
                      >
                        {item.description}
                      </Text>
                    </Space>
                  </div>
                }
              />
            </Card>
          </List.Item>
        )}
      />
    );
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>外部资源</Title>
            <Paragraph type="secondary">
              浏览和同步开源教育资源（Khan Academy、OpenStax）
            </Paragraph>
          </Col>
          <Col>
            <Space>
              <Button
                icon={<SyncOutlined />}
                onClick={fetchResources}
                loading={loading}
              >
                刷新
              </Button>
              <Button
                type="primary"
                icon={<CloudDownloadOutlined />}
                onClick={() => setSyncModalVisible(true)}
              >
                同步资源
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Khan Academy"
              value={khanResources.length}
              prefix={<PlayCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="OpenStax"
              value={openstaxResources.length}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已同步资源"
              value={khanResources.filter(r => r.synced).length + openstaxResources.filter(r => r.synced).length}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待同步资源"
              value={khanResources.filter(r => !r.synced).length + openstaxResources.filter(r => !r.synced).length}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={16} align="middle">
          <Col span={8}>
            <Search
              placeholder="搜索资源标题..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={4}>
            <Select
              value={selectedSubject}
              onChange={setSelectedSubject}
              style={{ width: '100%' }}
              placeholder="科目"
            >
              <Select.Option value="all">全部科目</Select.Option>
              <Select.Option value="math">数学</Select.Option>
              <Select.Option value="chinese">语文</Select.Option>
              <Select.Option value="english">英语</Select.Option>
              <Select.Option value="science">科学</Select.Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              value={selectedGrade}
              onChange={setSelectedGrade}
              style={{ width: '100%' }}
              placeholder="年级"
            >
              <Select.Option value="all">全部年级</Select.Option>
              <Select.Option value="g1">一年级</Select.Option>
              <Select.Option value="g2">二年级</Select.Option>
              <Select.Option value="g3">三年级</Select.Option>
              <Select.Option value="g4">四年级</Select.Option>
              <Select.Option value="g5">五年级</Select.Option>
              <Select.Option value="g6">六年级</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Resource Tabs */}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'khan_academy',
              label: `Khan Academy (${khanResources.length})`,
              children: renderResourceList(khanResources),
            },
            {
              key: 'openstax',
              label: `OpenStax (${openstaxResources.length})`,
              children: renderResourceList(openstaxResources),
            },
          ]}
        />
      </Card>

      {/* Sync Modal */}
      <Modal
        title="同步外部资源"
        open={syncModalVisible}
        onCancel={() => {
          if (!syncing) {
            setSyncModalVisible(false);
            setSyncResults([]);
            setSyncProgress(0);
          }
        }}
        footer={null}
        width={600}
      >
        <Alert
          message="资源同步说明"
          description="将从选定的平台获取教育资源，并同步到本地数据库。同步后，这些资源将显示在课程列表中。"
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        {!syncing && syncResults.length === 0 && (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSync}
            initialValues={{
              platforms: ['khan_academy', 'openstax'],
              subject: 'math',
              grade_level: 'g1',
            }}
          >
            <Form.Item
              label="选择平台"
              name="platforms"
              rules={[{ required: true, message: '请选择至少一个平台' }]}
            >
              <Select mode="multiple" placeholder="请选择平台">
                <Select.Option value="khan_academy">Khan Academy</Select.Option>
                <Select.Option value="openstax">OpenStax</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="科目"
              name="subject"
              rules={[{ required: true, message: '请选择科目' }]}
            >
              <Select placeholder="请选择科目">
                <Select.Option value="math">数学</Select.Option>
                <Select.Option value="science">科学</Select.Option>
                <Select.Option value="english">英语</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="年级"
              name="grade_level"
              rules={[{ required: true, message: '请选择年级' }]}
            >
              <Select placeholder="请选择年级">
                <Select.Option value="g1">一年级</Select.Option>
                <Select.Option value="g2">二年级</Select.Option>
                <Select.Option value="g3">三年级</Select.Option>
                <Select.Option value="g4">四年级</Select.Option>
                <Select.Option value="g5">五年级</Select.Option>
                <Select.Option value="g6">六年级</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
              <Space>
                <Button onClick={() => setSyncModalVisible(false)}>取消</Button>
                <Button type="primary" htmlType="submit" icon={<SyncOutlined />}>
                  开始同步
                </Button>
              </Space>
            </Form.Item>
          </Form>
        )}

        {syncing && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>
              <Text>正在同步资源...</Text>
              <Progress percent={syncProgress} style={{ marginTop: '8px' }} />
            </div>
          </div>
        )}

        {syncResults.length > 0 && (
          <div>
            <Divider />
            <Title level={5}>同步结果</Title>
            <List
              dataSource={syncResults}
              renderItem={(result) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        icon={result.success ? <CheckCircleOutlined /> : null}
                        style={{ backgroundColor: result.success ? '#52c41a' : '#ff4d4f' }}
                      />
                    }
                    title={
                      <Space>
                        <Text strong>
                          {result.platform === 'khan_academy' ? 'Khan Academy' : 'OpenStax'}
                        </Text>
                        {result.success ? (
                          <Tag color="success">成功</Tag>
                        ) : (
                          <Tag color="error">失败</Tag>
                        )}
                      </Space>
                    }
                    description={
                      <Space direction="vertical">
                        <Text>获取资源：{result.total_fetched} 个</Text>
                        <Text>同步成功：{result.total_synced} 个</Text>
                        <Text type="secondary">{result.message}</Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </div>
        )}
      </Modal>

      {/* Preview Modal */}
      <Modal
        title="资源预览"
        open={previewModalVisible}
        onCancel={() => {
          setPreviewModalVisible(false);
          setSelectedResource(null);
        }}
        footer={[
          <Button key="close" onClick={() => setPreviewModalVisible(false)}>
            关闭
          </Button>,
          <Button
            key="open"
            type="primary"
            icon={<CloudDownloadOutlined />}
            onClick={() => selectedResource && openResource(selectedResource)}
          >
            在新窗口打开
          </Button>,
        ]}
        width={800}
      >
        {selectedResource && (
          <Card>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div>
                <Title level={4}>{selectedResource.title}</Title>
                <Space>
                  {getSourceTag(selectedResource.source)}
                  <Tag color="cyan">{getSubjectName(selectedResource.subject)}</Tag>
                  <Tag>{getGradeName(selectedResource.grade_level)}</Tag>
                  {selectedResource.synced ? (
                    <Tag color="success">已同步</Tag>
                  ) : (
                    <Tag>未同步</Tag>
                  )}
                </Space>
              </div>

              <Paragraph>{selectedResource.description}</Paragraph>

              {selectedResource.video_url && (
                <div>
                  <Text strong>视频URL：</Text>
                  <br />
                  <Text type="secondary" copyable>
                    {selectedResource.video_url}
                  </Text>
                </div>
              )}

              <Descriptions>
                <Descriptions.Item label="资源类型">
                  {selectedResource.type || '未知'}
                </Descriptions.Item>
                <Descriptions.Item label="难度">
                  {selectedResource.difficulty_level || '-'}
                </Descriptions.Item>
                {selectedResource.duration && (
                  <Descriptions.Item label="时长">
                    {selectedResource.duration} 分钟
                  </Descriptions.Item>
                )}
                {selectedResource.synced_at && (
                  <Descriptions.Item label="同步时间">
                    {new Date(selectedResource.synced_at).toLocaleString()}
                  </Descriptions.Item>
                )}
              </Descriptions>
            </Space>
          </Card>
        )}
      </Modal>
    </div>
  );
};

export default AdminExternalResources;
