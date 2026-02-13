import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  List,
  Tag,
  Button,
  Input,
  Select,
  Space,
  Modal,
  Form,
  message,
  Empty,
  Spin,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  BookOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { learningApi } from '@/services/api';
import type { Note } from '@/services/api';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

const StudentNotes = () => {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [editing, setEditing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchNotes();
  }, []);

  useEffect(() => {
    filterNotes();
  }, [notes, searchText, selectedSubject]);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await learningApi.getNotes({ limit: 100 });
      const notesList = response.data?.items || [];
      setNotes(notesList);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch notes:', error);
      message.error('加载笔记失败');
      setLoading(false);
    }
  };

  const filterNotes = () => {
    let filtered = [...notes];

    if (searchText) {
      filtered = filtered.filter(
        (note) =>
          note.title?.toLowerCase().includes(searchText.toLowerCase()) ||
          note.content?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (selectedSubject !== 'all') {
      filtered = filtered.filter((note) => note.subject === selectedSubject);
    }

    setFilteredNotes(filtered);
  };

  const handleCreate = () => {
    setEditing(false);
    setSelectedNote(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (note: Note) => {
    setEditing(true);
    setSelectedNote(note);
    form.setFieldsValue({
      title: note.title,
      subject: note.subject,
      content: note.content,
      lesson_id: note.lesson_id,
    });
    setModalVisible(true);
  };

  const handleView = (note: Note) => {
    setSelectedNote(note);
    setViewModalVisible(true);
  };

  const handleDelete = (noteId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条笔记吗？',
      onOk: async () => {
        try {
          await learningApi.deleteNote(noteId);
          message.success('删除成功');
          fetchNotes();
        } catch (error) {
          console.error('Failed to delete note:', error);
          message.error('删除失败');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editing && selectedNote) {
        await learningApi.updateNote(selectedNote.id, values);
        message.success('更新成功');
      } else {
        await learningApi.createNote(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchNotes();
    } catch (error) {
      console.error('Failed to save note:', error);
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

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, string> = {
      math: '#1890ff',
      chinese: '#52c41a',
      english: '#faad14',
      science: '#722ed1',
    };
    return colors[subject] || '#8c8c8c';
  };

  const subjects = [
    { value: 'all', label: '全部科目' },
    { value: 'math', label: '数学' },
    { value: 'chinese', label: '语文' },
    { value: 'english', label: '英语' },
    { value: 'science', label: '科学' },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>学习笔记</Title>
            <Paragraph type="secondary">
              记录学习心得和重要知识点
            </Paragraph>
          </Col>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              新建笔记
            </Button>
          </Col>
        </Row>
      </div>

      {/* Search and Filter */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={16}>
            <Input
              placeholder="搜索笔记标题或内容"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} md={8}>
            <Select
              value={selectedSubject}
              onChange={setSelectedSubject}
              style={{ width: '100%' }}
              options={subjects}
            />
          </Col>
        </Row>
      </Card>

      {/* Notes List */}
      <Card
        title={
          <Space>
            <Text strong>我的笔记</Text>
            <Tag color="blue">{filteredNotes.length} 条</Tag>
          </Space>
        }
        loading={loading}
      >
        {filteredNotes.length === 0 ? (
          <Empty
            description={notes.length === 0 ? '还没有笔记，开始创建第一条吧' : '没有找到匹配的笔记'}
            style={{ padding: '60px 0' }}
          >
            {notes.length === 0 && (
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                创建第一条笔记
              </Button>
            )}
          </Empty>
        ) : (
          <List
            grid={{
              gutter: 16,
              xs: 1,
              sm: 2,
              md: 2,
              lg: 3,
              xl: 3,
              xxl: 4,
            }}
            dataSource={filteredNotes}
            renderItem={(note) => (
              <List.Item>
                <Card
                  hoverable
                  style={{ height: '100%' }}
                  bodyStyle={{ height: 'calc(100% - 64px)' }}
                  actions={[
                    <Button
                      type="text"
                      icon={<EyeOutlined />}
                      onClick={() => handleView(note)}
                    >
                      查看
                    </Button>,
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => handleEdit(note)}
                    >
                      编辑
                    </Button>,
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleDelete(note.id)}
                    >
                      删除
                    </Button>,
                  ]}
                >
                  <Card.Meta
                    avatar={
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          background: getSubjectColor(note.subject),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                        }}
                      >
                        <BookOutlined />
                      </div>
                    }
                    title={
                      <Space>
                        <Text strong ellipsis style={{ maxWidth: '150px' }}>
                          {note.title}
                        </Text>
                        <Tag color={getSubjectColor(note.subject)} style={{ fontSize: '12px' }}>
                          {getSubjectName(note.subject)}
                        </Tag>
                      </Space>
                    }
                    description={
                      <div>
                        <Paragraph
                          ellipsis={{ rows: 3 }}
                          style={{ marginBottom: '8px', color: '#8c8c8c' }}
                        >
                          {note.content}
                        </Paragraph>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {new Date(note.created_at).toLocaleString()}
                        </Text>
                      </div>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editing ? '编辑笔记' : '新建笔记'}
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
            label="标题"
            name="title"
            rules={[{ required: true, message: '请输入笔记标题' }]}
          >
            <Input placeholder="请输入笔记标题" />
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
              <Form.Item label="关联课时（可选）" name="lesson_id">
                <Input type="number" placeholder="输入课时ID" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="内容"
            name="content"
            rules={[{ required: true, message: '请输入笔记内容' }]}
          >
            <TextArea
              rows={10}
              placeholder="在这里记录你的学习心得、知识点总结等..."
              showCount
              maxLength={5000}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title={selectedNote?.title}
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)}>
            关闭
          </Button>,
          <Button
            key="edit"
            type="primary"
            icon={<EditOutlined />}
            onClick={() => {
              setViewModalVisible(false);
              if (selectedNote) handleEdit(selectedNote);
            }}
          >
            编辑
          </Button>,
        ]}
        width={700}
      >
        {selectedNote && (
          <div>
            <Space style={{ marginBottom: '16px' }}>
              <Tag color={getSubjectColor(selectedNote.subject)}>
                {getSubjectName(selectedNote.subject)}
              </Tag>
              <Text type="secondary">
                {new Date(selectedNote.created_at).toLocaleString()}
              </Text>
            </Space>

            <Divider />

            <div
              style={{
                minHeight: '300px',
                lineHeight: '1.8',
                fontSize: '16px',
                whiteSpace: 'pre-wrap',
              }}
            >
              {selectedNote.content}
            </div>

            {selectedNote.updated_at && selectedNote.updated_at !== selectedNote.created_at && (
              <>
                <Divider />
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  最后更新：{new Date(selectedNote.updated_at).toLocaleString()}
                </Text>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StudentNotes;
