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
  Upload,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  BookOutlined,
  PlayCircleOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { contentApi } from '@/services/api';
import type { Course, Lesson } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

const AdminCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [lessonModalVisible, setLessonModalVisible] = useState(false);
  const [editingCourse, setEditingCourse] = useState(false);
  const [form] = Form.useForm();
  const [lessonForm] = Form.useForm();
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getCourses({ page: 1, limit: 100 });
      setCourses(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      message.error('加载课程失败');
      setLoading(false);
    }
  };

  const fetchLessons = async (courseId: number) => {
    try {
      const response = await contentApi.getLessons({ course_id: courseId, limit: 100 });
      setLessons(response.data?.items || []);
    } catch (error) {
      console.error('Failed to fetch lessons:', error);
      message.error('加载课时失败');
    }
  };

  const handleCreateCourse = () => {
    setEditingCourse(false);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(true);
    form.setFieldsValue(course);
    setModalVisible(true);
  };

  const handleDeleteCourse = async (courseId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个课程吗？所有相关课时也会被删除。',
      onOk: async () => {
        try {
          await contentApi.deleteCourse(courseId);
          message.success('删除成功');
          fetchCourses();
        } catch (error) {
          console.error('Failed to delete course:', error);
          message.error('删除失败');
        }
      },
    });
  };

  const handleSubmitCourse = async (values: any) => {
    try {
      if (editingCourse) {
        await contentApi.updateCourse(form.getFieldValue('id'), values);
        message.success('更新成功');
      } else {
        await contentApi.createCourse(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      fetchCourses();
    } catch (error) {
      console.error('Failed to save course:', error);
      message.error(editingCourse ? '更新失败' : '创建失败');
    }
  };

  const handleCreateLesson = () => {
    if (!selectedCourse) return;
    lessonForm.resetFields();
    lessonForm.setFieldsValue({ course_id: selectedCourse.id });
    setLessonModalVisible(true);
  };

  const handleSubmitLesson = async (values: any) => {
    try {
      const lessonData = {
        ...values,
        course_id: selectedCourse?.id,
      };

      await contentApi.createLesson(lessonData);
      message.success('创建课时成功');
      setLessonModalVisible(false);
      lessonForm.resetFields();
      if (selectedCourse) {
        fetchLessons(selectedCourse.id);
      }
    } catch (error) {
      console.error('Failed to create lesson:', error);
      message.error('创建失败');
    }
  };

  const handleUploadCover = async (info: any) => {
    const { file } = info;
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/v1/content/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (editingCourse) {
        form.setFieldsValue({ thumbnail_url: data.url });
      } else {
        form.setFieldsValue({ cover_image_url: data.url });
      }

      message.success('上传成功');
    } catch (error) {
      console.error('Upload failed:', error);
      message.error('上传失败');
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
      g7: '七年级',
      g8: '八年级',
      g9: '九年级',
    };
    return names[grade] || grade;
  };

  const courseColumns = [
    {
      title: '课程名称',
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
      title: '课时数',
      dataIndex: 'lesson_count',
      key: 'lesson_count',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'is_published',
      key: 'is_published',
      width: 100,
      render: (isPublished: boolean) => (
        <Tag color={isPublished ? 'success' : 'default'}>
          {isPublished ? '已发布' : '草稿'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      render: (_, record: Course) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditCourse(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            onClick={() => {
              setSelectedCourse(record);
              fetchLessons(record.id);
            }}
          >
            管理课时
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteCourse(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const lessonColumns = [
    {
      title: '课时标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '类型',
      dataIndex: 'lesson_type',
      key: 'lesson_type',
      width: 120,
      render: (type: string) => {
        const types: Record<string, string> = {
          video: '视频',
          audio: '音频',
          text: '图文',
          practice: '练习',
        };
        return types[type] || type;
      },
    },
    {
      title: '时长(分钟)',
      dataIndex: 'duration',
      key: 'duration',
      width: 120,
    },
    {
      title: '排序',
      dataIndex: 'sort_order',
      key: 'sort_order',
      width: 80,
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>课程管理</Title>
            <Paragraph type="secondary">
              管理所有课程内容和课时
            </Paragraph>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreateCourse}
              >
                创建课程
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* Course List */}
      {!selectedCourse ? (
        <Card>
          <div style={{ marginBottom: '16px' }}>
            <Input
              placeholder="搜索课程名称..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ maxWidth: '300px' }}
              allowClear
            />
          </div>
          <Table
            dataSource={courses.filter((c) =>
              c.title.toLowerCase().includes(searchText.toLowerCase())
            )}
            columns={courseColumns}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }}
            onRow={(record) => ({
              style: { cursor: 'pointer' },
              onClick: () => {
                setSelectedCourse(record);
                fetchLessons(record.id);
              },
            })}
          />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {/* Course Info */}
          <Col xs={24} lg={8}>
            <Card
              title="课程信息"
              extra={
                <Button onClick={() => setSelectedCourse(null)}>
                  返回列表
                </Button>
              }
            >
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div>
                  <Text strong>课程名称：</Text>
                  <div style={{ fontSize: '24px', marginTop: '8px' }}>
                    {selectedCourse.title}
                  </div>
                </div>
                <div>
                  <Text strong>科目：</Text>
                  <Tag color="blue" style={{ marginLeft: '8px' }}>
                    {getSubjectName(selectedCourse.subject)}
                  </Tag>
                </div>
                <div>
                  <Text strong>年级：</Text>
                  <div style={{ marginLeft: '8px' }}>
                    {getGradeName(selectedCourse.grade_level)}
                  </div>
                </div>
                <div>
                  <Text strong>描述：</Text>
                  <Paragraph style={{ marginTop: '8px' }}>
                    {selectedCourse.description || '暂无描述'}
                  </Paragraph>
                </div>
                <div>
                  <Text strong>统计：</Text>
                  <div style={{ marginTop: '8px' }}>
                    <Tag color="blue">共 {selectedCourse.lesson_count || 0} 课时</Tag>
                    <Tag color={selectedCourse.is_published ? 'success' : 'default'}>
                      {selectedCourse.is_published ? '已发布' : '草稿'}
                    </Tag>
                  </div>
                </div>
              </Space>
            </Card>
          </Col>

          {/* Lessons List */}
          <Col xs={24} lg={16}>
            <Card
              title={`课时列表 (${lessons.length})`}
              extra={
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleCreateLesson}
                >
                  添加课时
                </Button>
              }
            >
              <Table
                dataSource={lessons}
                columns={lessonColumns}
                rowKey="id"
                pagination={false}
                size="small"
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Create/Edit Course Modal */}
      <Modal
        title={editingCourse ? '编辑课程' : '创建课程'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
        okText="保存"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmitCourse}
        >
          <Form.Item
            label="课程名称"
            name="title"
            rules={[{ required: true, message: '请输入课程名称' }]}
          >
            <Input placeholder="请输入课程名称" />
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
                  <Select.Option value="g7">七年级</Select.Option>
                  <Select.Option value="g8">八年级</Select.Option>
                  <Select.Option value="g9">九年级</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="课程描述"
            name="description"
          >
            <Input.TextArea rows={4} placeholder="请输入课程描述" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="预计学时"
                name="estimated_hours"
                rules={[{ required: true, message: '请输入预计学时' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入预计学时" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="难度等级"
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
          </Row>

          <Form.Item
            label="封面图片"
            name="cover_image_url"
          >
            <Upload
              listType="picture-card"
              maxCount={1}
              beforeUpload={() => false}
              onChange={(info) => handleUploadCover(info)}
            >
              {form.getFieldValue('cover_image_url') ? (
                <img src={form.getFieldValue('cover_image_url')} alt="cover" style={{ width: '100%' }} />
              ) : (
                <Button icon={<UploadOutlined />}>上传封面</Button>
              )}
            </Upload>
          </Form.Item>

          <Form.Item
            name="is_published"
            valuePropName="checked"
            initialValue={false}
          >
            <span>立即发布</span>
          </Form.Item>
        </Form>
      </Modal>

      {/* Create Lesson Modal */}
      <Modal
        title="添加课时"
        open={lessonModalVisible}
        onCancel={() => setLessonModalVisible(false)}
        onOk={() => lessonForm.submit()}
        width={800}
      >
        <Form
          form={lessonForm}
          layout="vertical"
          onFinish={handleSubmitLesson}
        >
          <Form.Item
            label="课时标题"
            name="title"
            rules={[{ required: true, message: '请输入课时标题' }]}
          >
            <Input placeholder="请输入课时标题" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="课时类型"
                name="lesson_type"
                rules={[{ required: true, message: '请选择课时类型' }]}
              >
                <Select placeholder="请选择类型">
                  <Select.Option value="video">视频</Select.Option>
                  <Select.Option value="audio">音频</Select.Option>
                  <Select.Option value="text">图文</Select.Option>
                  <Select.Option value="practice">练习</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="时长(分钟)"
                name="duration"
                rules={[{ required: true, message: '请输入时长' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="排序序号"
            name="sort_order"
            initialValue={1}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="视频URL"
            name="video_url"
          >
            <Input placeholder="请输入视频URL" />
          </Form.Item>

          <Form.Item
            label="课时内容"
            name="content_text"
          >
            <Input.TextArea rows={6} placeholder="请输入课时内容(支持HTML)" />
          </Form.Item>

          <Form.Item
            label="课时描述"
            name="description"
          >
            <Input.TextArea rows={3} placeholder="请输入课时描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminCourses;
