import { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  message,
  Statistic,
  Popconfirm,
  Progress,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  BookOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { contentApi } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

interface QuestionBank {
  id: number;
  title: string;
  description: string;
  subject: string;
  grade_level: string;
  question_count: number;
  difficulty_distribution: {
    easy: number;
    medium: number;
    hard: number;
  };
  created_by: number;
  created_at: string;
  is_public: boolean;
}

const AdminQuestionBanks = () => {
  const [questionBanks, setQuestionBanks] = useState<QuestionBank[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchQuestionBanks();
  }, []);

  const fetchQuestionBanks = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getQuestionBanks({ page: 1, limit: 100 });
      setQuestionBanks(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch question banks:', error);
      message.error('加载题库失败');
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditing(false);
    form.resetFields();
    form.setFieldsValue({ is_public: false });
    setModalVisible(true);
  };

  const handleEdit = (bank: QuestionBank) => {
    setEditing(true);
    form.setFieldsValue(bank);
    setModalVisible(true);
  };

  const handleDelete = async (bankId: number) => {
    try {
      await contentApi.deleteQuestionBank(bankId);
      message.success('删除成功');
      fetchQuestionBanks();
    } catch (error) {
      console.error('Failed to delete question bank:', error);
      message.error('删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editing) {
        await contentApi.updateQuestionBank(form.getFieldValue('id'), values);
        message.success('更新成功');
      } else {
        await contentApi.createQuestionBank(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchQuestionBanks();
    } catch (error) {
      console.error('Failed to save question bank:', error);
      message.error(editing ? '更新失败' : '创建失败');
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

  const getGradeName = (grade: string) => {
    const names: Record<string, string> = {
      k1: '幼儿园小班',
      k2: '幼儿园中班',
      k3: '幼儿园大班',
      g1: '一年级',
      g2: '二年级',
      g3: '三年级',
      g4: '四年级',
      g5: '五年级',
      g6: '六年级',
    };
    return names[grade] || grade;
  };

  const columns = [
    {
      title: '题库名称',
      dataIndex: 'title',
      key: 'title',
      width: 200,
    },
    {
      title: '科目',
      dataIndex: 'subject',
      key: 'subject',
      width: 100,
      render: (subject: string) => (
        <Tag color="blue">{getSubjectName(subject)}</Tag>
      ),
    },
    {
      title: '年级',
      dataIndex: 'grade_level',
      key: 'grade_level',
      width: 120,
      render: (grade: string) => getGradeName(grade),
    },
    {
      title: '题目总数',
      dataIndex: 'question_count',
      key: 'question_count',
      width: 120,
      render: (count: number) => (
        <Space>
          <QuestionCircleOutlined />
          <Text strong>{count}</Text>
        </Space>
      ),
    },
    {
      title: '难度分布',
      key: 'difficulty',
      width: 200,
      render: (_: any, record: QuestionBank) => {
        const { easy, medium, hard } = record.difficulty_distribution;
        const total = easy + medium + hard;
        if (total === 0) return <Text type="secondary">暂无数据</Text>;

        return (
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <div>
              <Text style={{ fontSize: '12px' }}>简单 </Text>
              <Progress
                percent={Math.round((easy / total) * 100)}
                size="small"
                strokeColor="#52c41a"
                showInfo={false}
              />
              <Text style={{ fontSize: '12px' }}>{easy}</Text>
            </div>
            <div>
              <Text style={{ fontSize: '12px' }}>中等 </Text>
              <Progress
                percent={Math.round((medium / total) * 100)}
                size="small"
                strokeColor="#faad14"
                showInfo={false}
              />
              <Text style={{ fontSize: '12px' }}>{medium}</Text>
            </div>
            <div>
              <Text style={{ fontSize: '12px' }}>困难 </Text>
              <Progress
                percent={Math.round((hard / total) * 100)}
                size="small"
                strokeColor="#ff4d4f"
                showInfo={false}
              />
              <Text style={{ fontSize: '12px' }}>{hard}</Text>
            </div>
          </Space>
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'is_public',
      key: 'is_public',
      width: 100,
      render: (isPublic: boolean) => (
        <Tag color={isPublic ? 'success' : 'default'}>
          {isPublic ? '公开' : '私有'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_: any, record: QuestionBank) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个题库吗？所有关联的题目也会被删除。"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>题库管理</Title>
            <Paragraph type="secondary">
              管理和编辑题库信息
            </Paragraph>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              创建题库
            </Button>
          </Col>
        </Row>
      </div>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="题库总数"
              value={questionBanks.length}
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="题目总数"
              value={questionBanks.reduce((sum, bank) => sum + bank.question_count, 0)}
              prefix={<QuestionCircleOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="公开题库"
              value={questionBanks.filter(b => b.is_public).length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均题目数"
              value={
                questionBanks.length > 0
                  ? Math.round(
                      questionBanks.reduce((sum, bank) => sum + bank.question_count, 0) /
                        questionBanks.length
                    )
                  : 0
              }
              suffix="题/库"
            />
          </Card>
        </Col>
      </Row>

      {/* Question Banks Table */}
      <Card>
        <div style={{ marginBottom: '16px' }}>
          <Input
            placeholder="搜索题库名称..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ maxWidth: '300px' }}
            allowClear
          />
        </div>
        <Table
          dataSource={questionBanks.filter((bank) =>
            bank.title.toLowerCase().includes(searchText.toLowerCase())
          )}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 个题库`,
          }}
        />
      </Card>

      {/* Create/Edit Question Bank Modal */}
      <Modal
        title={editing ? '编辑题库' : '创建题库'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="题库名称"
            name="title"
            rules={[{ required: true, message: '请输入题库名称' }]}
          >
            <Input placeholder="请输入题库名称" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="科目"
                name="subject"
                rules={[{ required: true, message: '请选择科目' }]}
              >
                <Select placeholder="请选择科目">
                  <Select.Option value="math">数学</Select.Option>
                  <Select.Option value="chinese">语文</Select.Option>
                  <Select.Option value="english">英语</Select.Option>
                  <Select.Option value="science">科学</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="年级"
                name="grade_level"
                rules={[{ required: true, message: '请选择年级' }]}
              >
                <Select placeholder="请选择年级">
                  <Select.Option value="k1">幼儿园小班</Select.Option>
                  <Select.Option value="k2">幼儿园中班</Select.Option>
                  <Select.Option value="k3">幼儿园大班</Select.Option>
                  <Select.Option value="g1">一年级</Select.Option>
                  <Select.Option value="g2">二年级</Select.Option>
                  <Select.Option value="g3">三年级</Select.Option>
                  <Select.Option value="g4">四年级</Select.Option>
                  <Select.Option value="g5">五年级</Select.Option>
                  <Select.Option value="g6">六年级</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="题库描述"
            name="description"
          >
            <Input.TextArea rows={4} placeholder="请输入题库描述" />
          </Form.Item>

          <Form.Item
            name="is_public"
            valuePropName="checked"
            initialValue={false}
          >
            <span>公开题库（所有教师可见）</span>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminQuestionBanks;
