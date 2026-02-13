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
  Radio,
  Checkbox,
  Upload,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  BookOutlined,
  BulbOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { contentApi } from '@/services/api';
import type { Question } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

const AdminQuestions = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [form] = Form.useForm();
  const [importForm] = ImportForm.useForm();

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getQuestions({ page: 1, limit: 100 });
      const questionList = response.data?.items || [];
      setQuestions(questionList);
      setFilteredQuestions(questionList);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      message.error('加载题目失败');
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...questions];

    if (selectedSubject !== 'all') {
      filtered = filtered.filter((q) => q.subject === selectedSubject);
    }

    if (selectedGrade !== 'all') {
      filtered = filtered.filter((q) => q.grade_level === selectedGrade);
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter((q) => q.question_type === selectedType);
    }

    setFilteredQuestions(filtered);
  }, [questions, selectedSubject, selectedGrade, selectedType]);

  const handleCreate = () => {
    setEditing(false);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (question: Question) => {
    setEditing(true);
    form.setFieldsValue({
      ...question,
      options: question.options ? JSON.parse(question.options) : [],
    });
    setModalVisible(true);
  };

  const handleDelete = async (questionId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这道题目吗？',
      onOk: async () => {
        try {
          await contentApi.deleteQuestion(questionId);
          message.success('删除成功');
          fetchQuestions();
        } catch (error) {
          console.error('Failed to delete question:', error);
          message.error('删除失败');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    try {
      const questionData = {
        ...values,
        options: Array.isArray(values.options) ? JSON.stringify(values.options) : values.options,
      };

      if (editing) {
        await contentApi.updateQuestion(form.getFieldValue('id'), questionData);
        message.success('更新成功');
      } else {
        await contentApi.createQuestion(questionData);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchQuestions();
    } catch (error) {
      console.error('Failed to save question:', error);
      message.error(editing ? '更新失败' : '创建失败');
    }
  };

  const handleImport = async (values: any) => {
    const { file, subject, grade_level } = values;

    if (!file) {
      message.warning('请选择文件');
      return;
    }

    const formData = new FormData();
    formData.append('file', file.fileList[0].originFileObj);
    formData.append('subject', subject);
    formData.append('grade_level', grade_level);

    try {
      message.loading({ content: '正在导入...', key: 'import' });

      const response = await fetch('/api/v1/content/import-questions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: formData,
      });

      const data = await response.json();

      message.success({ content: `成功导入 ${data.count || 0} 道题目`, key: 'import' });
      setImportModalVisible(false);
      importForm.resetFields();
      fetchQuestions();
    } catch (error) {
      console.error('Import failed:', error);
      message.error({ content: '导入失败', key: 'import' });
    }
  };

  const handleExportTemplate = () => {
    const template = [
      ['题目内容', '题型', '科目', '年级', '难度', '正确答案', '选项A', '选项B', '选项C', '选项D', '解析'],
      ['示例：1+1等于几？', 'choice', 'math', 'g1', 'easy', '2', '2', '3', '4', '5', '因为1+1=2'],
    ];

    const csvContent = template.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'questions_template.csv';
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
      g7: '七年级',
      g8: '八年级',
      g9: '九年级',
    };
    return names[grade] || grade;
  };

  const getTypeName = (type: string) => {
    const names: Record<string, string> = {
      choice: '选择题',
      fill_blank: '填空题',
      essay: '问答题',
      true_false: '判断题',
    };
    return names[type] || type;
  };

  const getDifficultyColor = (level: string) => {
    const colors: Record<string, string> = {
      easy: 'success',
      medium: 'processing',
      hard: 'warning',
    };
    return colors[level] || 'default';
  };

  const columns = [
    {
      title: '题目内容',
      dataIndex: 'question_text',
      key: 'question_text',
      width: 300,
      ellipsis: true,
    },
    {
      title: '题型',
      dataIndex: 'question_type',
      key: 'question_type',
      width: 100,
      render: (type: string) => (
        <Tag color="blue">{getTypeName(type)}</Tag>
      ),
    },
    {
      title: '科目',
      dataIndex: 'subject',
      key: 'subject',
      width: 100,
      render: (subject: string) => getSubjectName(subject),
    },
    {
      title: '年级',
      dataIndex: 'grade_level',
      key: 'grade_level',
      width: 100,
      render: (grade: string) => getGradeName(grade),
    },
    {
      title: '难度',
      dataIndex: 'difficulty_level',
      key: 'difficulty_level',
      width: 100,
      render: (level: string) => (
        <Tag color={getDifficultyColor(level)}>
          {level === 'easy' ? '简单' : level === 'medium' ? '中等' : '困难'}
        </Tag>
      ),
    },
    {
      title: '正确答案',
      dataIndex: 'correct_answer',
      key: 'correct_answer',
      width: 120,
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
      render: (_, record: Question) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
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
            <Title level={2}>题目管理</Title>
            <Paragraph type="secondary">
              管理所有题目录入、编辑和批量导入
            </Paragraph>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreate}
              >
                添加题目
              </Button>
              <Button
                icon={<UploadOutlined />}
                onClick={() => setImportModalVisible(true)}
              >
                导入题目
              </Button>
              <Button
                icon={<UploadOutlined />}
                onClick={handleExportTemplate}
              >
                下载模板
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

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
          <Select
            value={selectedType}
            onChange={setSelectedType}
            style={{ width: 120 }}
            placeholder="题型"
          >
            <Select.Option value="all">全部题型</Select.Option>
            <Select.Option value="choice">选择题</Select.Option>
            <Select.Option value="fill_blank">填空题</Select.Option>
            <Select.Option value="essay">问答题</Select.Option>
            <Select.Option value="true_false">判断题</Select.Option>
          </Select>
        </Space>
      </Card>

      {/* Questions Table */}
      <Card
        title={
          <Space>
            <Text strong>题库列表</Text>
            <Tag color="blue">{filteredQuestions.length} 道</Tag>
          </Space>
        }
      >
        <Table
          dataSource={filteredQuestions}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 道题目`,
          }}
        />
      </Card>

      {/* Create/Edit Question Modal */}
      <Modal
        title={editing ? '编辑题目' : '添加题目'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            label="题目类型"
            name="question_type"
            rules={[{ required: true, message: '请选择题目类型' }]}
          >
            <Radio.Group>
              <Radio value="choice">选择题</Radio>
              <Radio value="fill_blank">填空题</Radio>
              <Radio value="essay">问答题</Radio>
              <Radio value="true_false">判断题</Radio>
            </Radio.Group>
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
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="难度"
                name="difficulty_level"
                rules={[{ required: true, message: '请选择难度' }]}
              >
                <Select placeholder="请选择难度">
                  <Select.Option value="easy">简单</Select.Option>
                  <Select.Option value="medium">中等</Select.Option>
                  <Select.Option value="hard">困难</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="分值"
                name="points"
                rules={[{ required: true, message: '请输入分值' }]}
              >
                <InputNumber min={1} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="题目内容"
            name="question_text"
            rules={[{ required: true, message: '请输入题目内容' }]}
          >
            <Input.TextArea rows={4} placeholder="请输入题目内容" />
          </Form.Item>

          <Form.Item noStyle shouldUpdate={(prev, next, name) => {
            if (form.getFieldValue('question_type') === 'choice') {
              return { ...prev, [name]: true };
            }
            return next;
          }}>
            <Form.Item
              label="选项"
              name="options"
              rules={[{ required: true, message: '请输入选项' }]}
            >
              <Form.List name="options">
                {(fields, { add, remove }) => (
                  <Space direction="vertical" style={{ width: '100%' }} key={fields.map((f) => f.key)}>
                    {fields.map((field, index) => (
                      <Space key={field.key} style={{ width: '100%' }}>
                        <Input
                          placeholder={`选项 ${String.fromCharCode(65 + index)}`}
                          {...field}
                        />
                        {fields.length > 1 && (
                          <Button
                            type="text"
                            danger
                            onClick={() => remove(field.name)}
                            icon={<DeleteOutlined />}
                          />
                        )}
                      </Space>
                    ))}
                    <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>
                      添加选项
                    </Button>
                  </Form.List>
                )}
              </Form.Item>
            </Form.Item>
          </Form.Item>

          <Form.Item
            label="正确答案"
            name="correct_answer"
            rules={[{ required: true, message: '请输入正确答案' }]}
          >
            <Input placeholder="请输入正确答案" />
          </Form.Item>

          <Form.Item
            label="解析（可选）"
            name="explanation"
          >
            <Input.TextArea rows={3} placeholder="请输入题目解析" />
          </Form.Item>

          <Form.Item
            label="知识点标签"
            name="knowledge_points"
          >
            <Select mode="tags" placeholder="输入知识点标签后按回车添加" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Import Modal */}
      <Modal
        title="批量导入题目"
        open={importModalVisible}
        onCancel={() => {
          setImportModalVisible(false);
          importForm.resetFields();
        }}
        onOk={() => importForm.submit()}
        width={600}
      >
        <Form
          form={importForm}
          layout="vertical"
          onFinish={handleImport}
        >
          <div style={{ marginBottom: '16px', padding: '16px', background: '#f0f2f5', borderRadius: '8px' }}>
            <BulbOutlined style={{ fontSize: '24px', color: '#1890ff', marginRight: '12px' }} />
            <Text strong>导入说明：</Text>
          </div>
          <ul style={{ marginBottom: '16px', paddingLeft: '20px' }}>
            <li>请先下载CSV模板文件</li>
            <li>按照模板格式填写题目信息</li>
            <li>第一行为标题行，从第二行开始是数据</li>
            <li>选择题的选项放在"选项A/B/C/D"列中</li>
            <li>支持UTF-8编码的CSV文件</li>
          </ul>
          <Divider />
          <Form.Item
            label="选择CSV文件"
            name="file"
            rules={[{ required: true, message: '请选择文件' }]}
          >
            <Upload
              accept=".csv"
              maxCount={1}
              beforeUpload={() => false}
            >
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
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
        </Form>
      </Modal>
    </div>
  );
};

export default AdminQuestions;
