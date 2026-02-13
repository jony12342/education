import { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Tree,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Divider,
  Tag,
  Tooltip,
  Popconfirm,
  InputNumber,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FolderOutlined,
  FileOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { contentApi } from '@/services/api';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface KnowledgePoint {
  id: number;
  name: string;
  code: string;
  subject: string;
  grade_level: string;
  description: string;
  parent_id: number | null;
  children?: KnowledgePoint[];
  question_count: number;
  difficulty_level?: string;
  order: number;
}

const AdminKnowledgePoints = () => {
  const [knowledgePoints, setKnowledgePoints] = useState<KnowledgePoint[]>([]);
  const [filteredPoints, setFilteredPoints] = useState<KnowledgePoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<KnowledgePoint | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchKnowledgePoints();
  }, []);

  useEffect(() => {
    filterKnowledgePoints();
  }, [knowledgePoints, selectedSubject, selectedGrade]);

  const fetchKnowledgePoints = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getKnowledgePoints({ page: 1, limit: 1000 });
      const points = response.data?.items || [];
      setKnowledgePoints(points);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch knowledge points:', error);
      message.error('加载知识点失败');
      setLoading(false);
    }
  };

  const filterKnowledgePoints = () => {
    let filtered = [...knowledgePoints];

    if (selectedSubject !== 'all') {
      filtered = filtered.filter((p) => p.subject === selectedSubject);
    }

    if (selectedGrade !== 'all') {
      filtered = filtered.filter((p) => p.grade_level === selectedGrade);
    }

    setFilteredPoints(filtered);
  };

  const buildTreeData = (points: KnowledgePoint[]) => {
    const map = new Map<number, KnowledgePoint>();
    const roots: KnowledgePoint[] = [];

    // First pass: create map
    points.forEach((point) => {
      map.set(point.id, { ...point, children: [] });
    });

    // Second pass: build tree
    points.forEach((point) => {
      const node = map.get(point.id)!;
      if (point.parent_id === null) {
        roots.push(node);
      } else {
        const parent = map.get(point.parent_id);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(node);
        }
      }
    });

    return roots;
  };

  const handleCreate = (parentId: number | null = null) => {
    setEditing(false);
    form.resetFields();
    if (parentId !== null) {
      form.setFieldsValue({ parent_id: parentId });
    }
    setModalVisible(true);
  };

  const handleEdit = (point: KnowledgePoint) => {
    setEditing(true);
    setSelectedPoint(point);
    form.setFieldsValue(point);
    setModalVisible(true);
  };

  const handleDelete = async (pointId: number) => {
    try {
      await contentApi.deleteKnowledgePoint(pointId);
      message.success('删除成功');
      fetchKnowledgePoints();
    } catch (error) {
      console.error('Failed to delete knowledge point:', error);
      message.error('删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editing) {
        await contentApi.updateKnowledgePoint(form.getFieldValue('id'), values);
        message.success('更新成功');
      } else {
        await contentApi.createKnowledgePoint(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchKnowledgePoints();
    } catch (error) {
      console.error('Failed to save knowledge point:', error);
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

  const renderTreeNodes = (nodes: KnowledgePoint[]) => {
    return nodes.map((node) => ({
      title: (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '4px 0',
          }}
        >
          <Space>
            {node.question_count > 0 ? (
              <Tag color="blue">{node.question_count}题</Tag>
            ) : (
              <Tag>0题</Tag>
            )}
            <Text strong>{node.name}</Text>
            {node.description && (
              <Tooltip title={node.description}>
                <Text type="secondary" style={{ fontSize: '12px' }} ellipsis>
                  {node.description}
                </Text>
              </Tooltip>
            )}
          </Space>
          <Space size="small">
            <Button
              type="text"
              size="small"
              icon={<PlusOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleCreate(node.id);
              }}
            >
              添加子节点
            </Button>
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(node);
              }}
            >
              编辑
            </Button>
            {node.question_count === 0 && (
              <Popconfirm
                title="确定要删除这个知识点吗？"
                onConfirm={(e) => {
                  e?.stopPropagation();
                  handleDelete(node.id);
                }}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="text"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={(e) => e.stopPropagation()}
                >
                  删除
                </Button>
              </Popconfirm>
            )}
          </Space>
        </div>
      ),
      key: node.id,
      children: node.children && node.children.length > 0 ? renderTreeNodes(node.children) : undefined,
      icon: node.children && node.children.length > 0 ? <FolderOutlined /> : <FileOutlined />,
    }));
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>知识点管理</Title>
            <Paragraph type="secondary">
              管理和编辑各科目知识点体系
            </Paragraph>
          </Col>
          <Col>
            <Space>
              <Button
                icon={<SearchOutlined />}
                onClick={() => {
                  setSelectedSubject('all');
                  setSelectedGrade('all');
                }}
              >
                重置筛选
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleCreate(null)}
              >
                添加根知识点
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#1890ff' }}>
                {filteredPoints.length}
              </div>
              <div style={{ color: '#8c8c8c' }}>知识点总数</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#52c41a' }}>
                {filteredPoints.filter((p) => p.parent_id === null).length}
              </div>
              <div style={{ color: '#8c8c8c' }}>根节点数</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#faad14' }}>
                {filteredPoints.reduce((sum, p) => sum + (p.question_count || 0), 0)}
              </div>
              <div style={{ color: '#8c8c8c' }}>关联题目</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#722ed1' }}>
                {filteredPoints.filter((p) => p.children && p.children.length > 0).length}
              </div>
              <div style={{ color: '#8c8c8c' }}>父节点数</div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card style={{ marginBottom: '24px' }}>
        <Space size="middle" wrap>
          <Text strong>筛选：</Text>
          <Select
            value={selectedSubject}
            onChange={setSelectedSubject}
            style={{ width: 120 }}
            placeholder="科目"
          >
            <Select.Option value="all">全部科目</Select.Option>
            <Select.Option value="math">数学</Select.Option>
            <Select.Option value="chinese">语文</Select.Option>
            <Select.Option value="english">英语</Select.Option>
            <Select.Option value="science">科学</Select.Option>
          </Select>
          <Select
            value={selectedGrade}
            onChange={setSelectedGrade}
            style={{ width: 120 }}
            placeholder="年级"
          >
            <Select.Option value="all">全部年级</Select.Option>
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
        </Space>
      </Card>

      {/* Knowledge Tree */}
      <Card
        title={
          <Space>
            <Text strong>知识点树</Text>
            <Tag color="blue">{filteredPoints.length} 个知识点</Tag>
          </Space>
        }
      >
        {filteredPoints.length > 0 ? (
          <Tree
            treeData={renderTreeNodes(buildTreeData(filteredPoints))}
            defaultExpandAll
            showIcon
            switcherIcon={<FolderOutlined />}
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Text type="secondary">暂无知识点数据</Text>
          </div>
        )}
      </Card>

      {/* Create/Edit Knowledge Point Modal */}
      <Modal
        title={editing ? '编辑知识点' : '添加知识点'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSelectedPoint(null);
        }}
        onOk={() => form.submit()}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="知识点名称"
                name="name"
                rules={[{ required: true, message: '请输入知识点名称' }]}
              >
                <Input placeholder="例如：加法、乘法口诀" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="知识点代码"
                name="code"
                rules={[{ required: true, message: '请输入知识点代码' }]}
              >
                <Input placeholder="例如：math.g1.addition" />
              </Form.Item>
            </Col>
          </Row>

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
            label="知识点描述"
            name="description"
          >
            <TextArea rows={3} placeholder="请输入知识点描述" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="父节点"
                name="parent_id"
              >
                <Select
                  placeholder="请选择父节点（不选则为根节点）"
                  allowClear
                  showSearch
                  filterOption={(input, option) =>
                    (option?.children as string)?.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {knowledgePoints
                    .filter((p) => p.parent_id === null)
                    .map((point) => (
                      <Select.Option key={point.id} value={point.id}>
                        {point.name}
                      </Select.Option>
                                                    ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="排序序号"
                name="order"
                initialValue={0}
              >
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="难度等级"
            name="difficulty_level"
          >
            <Select placeholder="请选择难度">
              <Select.Option value="easy">简单</Select.Option>
              <Select.Option value="medium">中等</Select.Option>
              <Select.Option value="hard">困难</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminKnowledgePoints;
