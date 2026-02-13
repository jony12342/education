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
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Empty,
  Spin,
  Statistic,
  Progress,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  EyeOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { teacherApi } from '@/services/api';

const { Title, Text, Paragraph } = Typography;

const TeacherClasses = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedClassId = searchParams.get('class_id');

  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [classStudents, setClassStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'addStudent'>('create');
  const [form] = Form.useForm();

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId && classes.length > 0) {
      const classItem = classes.find((c) => c.id === Number(selectedClassId));
      if (classItem) {
        setSelectedClass(classItem);
        fetchClassStudents(classItem.id);
      }
    }
  }, [selectedClassId, classes]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await teacherApi.getClasses({ limit: 100 });
      const classesList = response.data?.items || [];
      setClasses(classesList);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
      message.error('加载班级失败');
      setLoading(false);
    }
  };

  const fetchClassStudents = async (classId: number) => {
    try {
      setLoading(true);
      const response = await teacherApi.getClassStudents(classId);
      setClassStudents(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch class students:', error);
      message.error('加载学生失败');
      setLoading(false);
    }
  };

  const handleCreateClass = async (values: any) => {
    try {
      await teacherApi.createClass({
        name: values.name,
        grade_level: values.grade_level,
        subject: values.subject,
        description: values.description,
      });

      message.success('创建班级成功');
      setModalVisible(false);
      form.resetFields();
      fetchClasses();
    } catch (error) {
      console.error('Failed to create class:', error);
      message.error('创建失败');
    }
  };

  const handleUpdateClass = async (values: any) => {
    try {
      await teacherApi.updateClass(selectedClass?.id, {
        name: values.name,
        grade_level: values.grade_level,
        subject: values.subject,
        description: values.description,
      });

      message.success('更新班级成功');
      setModalVisible(false);
      form.resetFields();
      fetchClasses();
    } catch (error) {
      console.error('Failed to update class:', error);
      message.error('更新失败');
    }
  };

  const handleDeleteClass = async (classId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个班级吗？',
      onOk: async () => {
        try {
          await teacherApi.deleteClass(classId);
          message.success('删除成功');
          fetchClasses();
          if (selectedClass?.id === classId) {
            setSelectedClass(null);
            setClassStudents([]);
          }
        } catch (error) {
          console.error('Failed to delete class:', error);
          message.error('删除失败');
        }
      },
    });
  };

  const handleAddStudent = async (values: any) => {
    try {
      await teacherApi.addStudentToClass(selectedClass?.id, values.student_id);
      message.success('添加学生成功');
      setModalVisible(false);
      form.resetFields();
      fetchClassStudents(selectedClass?.id);
    } catch (error) {
      console.error('Failed to add student:', error);
      message.error('添加失败');
    }
  };

  const handleRemoveStudent = async (studentId: number) => {
    Modal.confirm({
      title: '确认移除',
      content: '确定要移除这个学生吗？',
      onOk: async () => {
        try {
          await teacherApi.removeStudentFromClass(selectedClass?.id, studentId);
          message.success('移除成功');
          fetchClassStudents(selectedClass?.id);
        } catch (error) {
          console.error('Failed to remove student:', error);
          message.error('移除失败');
        }
      },
    });
  };

  const openModal = (type: 'create' | 'edit' | 'addStudent', classItem?: any) => {
    setModalType(type);

    if (type === 'create') {
      form.resetFields();
    } else if (type === 'edit' && classItem) {
      form.setFieldsValue(classItem);
    }

    setModalVisible(true);
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>班级管理</Title>
            <Paragraph type="secondary">管理您的班级和学生</Paragraph>
          </Col>
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('create')}>
              创建班级
            </Button>
          </Col>
        </Row>
      </div>

      <Row gutter={[16, 16]}>
        {/* Classes List */}
        <Col xs={24} lg={selectedClass ? 12 : 24}>
          <Card
            title={
              <Space>
                <Text strong>我的班级</Text>
                <Tag color="blue">{classes.length}</Tag>
              </Space>
            }
            loading={loading}
          >
            {classes.length === 0 ? (
              <Empty description="暂无班级" style={{ padding: '40px 0' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('create')}>
                  创建第一个班级
                </Button>
              </Empty>
            ) : (
              <List
                dataSource={classes}
                renderItem={(classItem) => (
                  <List.Item
                    style={{
                      background: selectedClass?.id === classItem.id ? '#e6f7ff' : 'transparent',
                      padding: '16px',
                      borderRadius: '8px',
                      marginBottom: '8px',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      navigate(`/teacher/classes?class_id=${classItem.id}`);
                    }}
                    actions={[
                      <Button
                        type="link"
                        icon={<EyeOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/teacher/classes?class_id=${classItem.id}`);
                        }}
                      >
                        查看
                      </Button>,
                      <Button
                        type="link"
                        icon={<EditOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          openModal('edit', classItem);
                        }}
                      >
                        编辑
                      </Button>,
                      <Button
                        type="link"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClass(classItem.id);
                        }}
                      >
                        删除
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        <div
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '8px',
                            background: '#1890ff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '20px',
                          }}
                        >
                          <TeamOutlined />
                        </div>
                      }
                      title={
                        <Space>
                          <Text strong>{classItem.name}</Text>
                          <Tag color="blue">{classItem.grade_level}</Tag>
                          <Tag>{classItem.subject}</Tag>
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size="small">
                          <Text type="secondary">{classItem.description || '暂无描述'}</Text>
                          <Text type="secondary">
                            <TeamOutlined /> {classItem.student_count || 0} 名学生
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        {/* Class Details */}
        {selectedClass && (
          <Col xs={24} lg={12}>
            <Card
              title={
                <Space>
                  <Text strong>{selectedClass.name}</Text>
                  <Tag color="blue">{selectedClass.grade_level}</Tag>
                </Space>
              }
              extra={
                <Space>
                  <Button
                    icon={<UserAddOutlined />}
                    onClick={() => openModal('addStudent')}
                  >
                    添加学生
                  </Button>
                  <Button
                    icon={<EditOutlined />}
                    onClick={() => openModal('edit', selectedClass)}
                  >
                    编辑
                  </Button>
                </Space>
              }
            >
              {/* Class Stats */}
              <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col span={8}>
                  <Statistic
                    title="学生总数"
                    value={classStudents.length}
                    prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="活跃学生"
                    value={classStudents.filter((s) => s.is_active).length}
                    prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="平均正确率"
                    value={
                      classStudents.length > 0
                        ? Math.round(
                            classStudents.reduce((sum, s) => sum + (s.accuracy || 0), 0) /
                              classStudents.length
                          )
                        : 0
                    }
                    suffix="%"
                    prefix={<TrophyOutlined style={{ color: '#faad14' }} />}
                    precision={1}
                  />
                </Col>
              </Row>

              {/* Students List */}
              <Title level={5}>班级学生</Title>
              {classStudents.length === 0 ? (
                <Empty description="暂无学生" style={{ padding: '20px 0' }} />
              ) : (
                <List
                  dataSource={classStudents}
                  renderItem={(student) => (
                    <List.Item
                      actions={[
                        <Button
                          type="link"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleRemoveStudent(student.id)}
                        >
                          移除
                        </Button>,
                      ]}
                    >
                      <List.Item.Meta
                        title={
                          <Space>
                            <Text>{student.real_name || student.username}</Text>
                            {student.is_active ? (
                              <Tag color="success">活跃</Tag>
                            ) : (
                              <Tag>不活跃</Tag>
                            )}
                          </Space>
                        }
                        description={
                          <Space size="middle">
                            <Text type="secondary">正确率: {student.accuracy || 0}%</Text>
                            <Text type="secondary">
                              学习时长: {student.total_study_minutes || 0} 分钟
                            </Text>
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </Col>
        )}
      </Row>

      {/* Create/Edit Class Modal */}
      <Modal
        title={modalType === 'create' ? '创建班级' : '编辑班级'}
        open={modalVisible && (modalType === 'create' || modalType === 'edit')}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={modalType === 'create' ? handleCreateClass : handleUpdateClass}
        >
          <Form.Item
            label="班级名称"
            name="name"
            rules={[{ required: true, message: '请输入班级名称' }]}
          >
            <Input placeholder="请输入班级名称" />
          </Form.Item>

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
              <Select.Option value="art">美术</Select.Option>
              <Select.Option value="music">音乐</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="班级描述" name="description">
            <Input.TextArea rows={4} placeholder="请输入班级描述（可选）" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Student Modal */}
      <Modal
        title="添加学生"
        open={modalVisible && modalType === 'addStudent'}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddStudent}
        >
          <Form.Item
            label="学生ID"
            name="student_id"
            rules={[{ required: true, message: '请输入学生ID' }]}
          >
            <Input placeholder="请输入要添加的学生ID" />
          </Form.Item>

          <Paragraph type="secondary">
            提示：请输入要添加的学生的用户ID
          </Paragraph>
        </Form>
      </Modal>
    </div>
  );
};

export default TeacherClasses;
