import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  List,
  Tag,
  Progress,
  Tabs,
  Divider,
  Space,
  message,
  Spin,
} from 'antd';
import {
  PlayCircleOutlined,
  CheckCircleOutlined,
  LockOutlined,
  ArrowLeftOutlined,
  BookOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { contentApi, learningApi } from '@/services/api';
import type { Course, Lesson } from '@/services/api';

const { Title, Paragraph, Text } = Typography;

const CourseDetail = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState('lessons');

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);

      // Fetch course details and lessons in parallel
      const [courseResp, lessonsResp, progressResp] = await Promise.all([
        contentApi.getCourseById(Number(courseId)),
        contentApi.getLessons({ course_id: Number(courseId), limit: 100 }),
        contentApi.getCourseProgress(Number(courseId)),
      ]);

      setCourse(courseResp.data);
      setLessons(lessonsResp.data?.items || []);

      // Set completed lessons from progress
      if (progressResp.data?.completed_lessons) {
        setCompletedLessons(new Set(progressResp.data.completed_lessons));
      }

      // Auto-select first uncompleted lesson
      const lessonList = lessonsResp.data?.items || [];
      const firstUncompleted = lessonList.find((lesson) => !progressResp.data?.completed_lessons?.includes(lesson.id));
      setCurrentLesson(firstUncompleted || lessonList[0] || null);

      setLoading(false);
    } catch (error: any) {
      console.error('Failed to fetch course data:', error);
      message.error('加载课程数据失败');
      setLoading(false);
    }
  };

  const handleLessonClick = async (lesson: Lesson) => {
    try {
      setCurrentLesson(lesson);
      // Record learning activity
      await learningApi.createExerciseRecord({
        activity_type: 'lesson_watch',
        content_type: 'lesson',
        content_id: lesson.id,
        subject: course?.subject || 'math',
        duration_minutes: 0,
      });
    } catch (error) {
      console.error('Failed to select lesson:', error);
    }
  };

  const handleLessonComplete = async (lessonId: number) => {
    try {
      await contentApi.updateProgress({
        content_id: lessonId,
        content_type: 'lesson',
        progress_percent: 100,
        completed: true,
      });

      setCompletedLessons((prev) => new Set([...prev, lessonId]));
      message.success('已完成本课时');

      // Move to next lesson
      const currentIndex = lessons.findIndex((l) => l.id === lessonId);
      if (currentIndex >= 0 && currentIndex < lessons.length - 1) {
        setCurrentLesson(lessons[currentIndex + 1]);
      }
    } catch (error) {
      console.error('Failed to complete lesson:', error);
      message.error('标记失败，请重试');
    }
  };

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, string> = {
      math: '#1890ff',
      chinese: '#52c41a',
      english: '#faad14',
      science: '#722ed1',
      art: '#eb2f96',
      music: '#13c2c2',
    };
    return colors[subject] || '#8c8c8c';
  };

  const getSubjectName = (subject: string) => {
    const names: Record<string, string> = {
      math: '数学',
      chinese: '语文',
      english: '英语',
      science: '科学',
      art: '美术',
      music: '音乐',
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

  const getLessonTypeName = (type: string) => {
    const types: Record<string, string> = {
      video: '视频',
      audio: '音频',
      text: '图文',
      practice: '练习',
      quiz: '测验',
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!course) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Paragraph>课程不存在</Paragraph>
        <Button onClick={() => navigate('/student/courses')}>返回课程列表</Button>
      </div>
    );
  }

  const progressPercent = lessons.length > 0
    ? Math.round((completedLessons.size / lessons.length) * 100)
    : 0;

  const tabItems = [
    {
      key: 'lessons',
      label: `课程目录 (${lessons.length})`,
      children: (
        <List
          dataSource={lessons}
          renderItem={(lesson, index) => (
            <List.Item
              style={{
                cursor: 'pointer',
                background: currentLesson?.id === lesson.id ? '#f0f2f5' : 'transparent',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '8px',
              }}
              onClick={() => handleLessonClick(lesson)}
            >
              <List.Item.Meta
                avatar={
                  <div style={{ width: '40px', textAlign: 'center' }}>
                    {completedLessons.has(lesson.id) ? (
                      <CheckCircleOutlined style={{ fontSize: '20px', color: '#52c41a' }} />
                    ) : (
                      <PlayCircleOutlined
                        style={{
                          fontSize: '20px',
                          color: currentLesson?.id === lesson.id ? '#1890ff' : '#8c8c8c',
                        }}
                      />
                    )}
                  </div>
                }
                title={
                  <Space>
                    <span>课时 {index + 1}: {lesson.title}</span>
                    <Tag color="blue">{getLessonTypeName(lesson.lesson_type)}</Tag>
                  </Space>
                }
                description={
                  <Space size="middle">
                    <Text type="secondary">
                      <ClockCircleOutlined /> {lesson.duration || 0} 分钟
                    </Text>
                    {lesson.description && (
                      <Text type="secondary" ellipsis>
                        {lesson.description}
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      ),
    },
    {
      key: 'details',
      label: '课程详情',
      children: (
        <div>
          <Paragraph>{course.description || '暂无课程描述'}</Paragraph>
          <Divider />
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <Text strong>科目：</Text>
              <Tag color={getSubjectColor(course.subject)}>
                {getSubjectName(course.subject)}
              </Tag>
            </div>
            <div>
              <Text strong>年级：</Text>
              <Text>{getGradeName(course.grade_level)}</Text>
            </div>
            <div>
              <Text strong>预计学时：</Text>
              <Text>{course.estimated_hours || 0} 课时</Text>
            </div>
            <div>
              <Text strong>难度等级：</Text>
              <Tag color={course.difficulty_level === 'easy' ? 'green' : course.difficulty_level === 'medium' ? 'orange' : 'red'}>
                {course.difficulty_level === 'easy' ? '简单' : course.difficulty_level === 'medium' ? '中等' : '困难'}
              </Tag>
            </div>
          </Space>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/student/courses')}
        style={{ marginBottom: '16px' }}
      >
        返回课程列表
      </Button>

      {/* Course Info */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[24, 16]}>
          <Col xs={24} md={18}>
            <Space direction="vertical" size="small">
              <Title level={2} style={{ margin: 0 }}>{course.title}</Title>
              <Paragraph type="secondary" style={{ margin: 0 }}>
                {course.description || '暂无描述'}
              </Paragraph>
              <Space wrap>
                <Tag color={getSubjectColor(course.subject)} style={{ fontSize: '14px' }}>
                  {getSubjectName(course.subject)}
                </Tag>
                <Tag color="default">{getGradeName(course.grade_level)}</Tag>
                <Tag color="blue">
                  <ClockCircleOutlined /> {course.estimated_hours || 0} 课时
                </Tag>
              </Space>
            </Space>
          </Col>
          <Col xs={24} md={6}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ marginBottom: '8px' }}>
                <Text type="secondary">学习进度</Text>
              </div>
              <Progress type="circle" percent={progressPercent} size={100} />
              <div style={{ marginTop: '8px' }}>
                <Text>{completedLessons.size} / {lessons.length} 课时已完成</Text>
              </div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Content Area */}
      <Row gutter={[16, 16]}>
        {/* Left: Video Player / Content */}
        <Col xs={24} lg={16}>
          <Card
            title={currentLesson ? `正在学习：${currentLesson.title}` : '请选择课时'}
            extra={
              currentLesson && (
                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  onClick={() => handleLessonComplete(currentLesson.id)}
                  disabled={completedLessons.has(currentLesson.id)}
                >
                  {completedLessons.has(currentLesson.id) ? '已完成' : '标记完成'}
                </Button>
              )
            }
          >
            {currentLesson ? (
              <div>
                {/* Video Player or Content Display */}
                {currentLesson.lesson_type === 'video' && currentLesson.video_url ? (
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '16 / 9',
                      background: '#000',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      marginBottom: '16px',
                    }}
                  >
                    <video
                      key={currentLesson.id}
                      controls
                      style={{ width: '100%', height: '100%' }}
                      poster={currentLesson.thumbnail_url}
                    >
                      <source src={currentLesson.video_url} type="video/mp4" />
                      您的浏览器不支持视频播放
                    </video>
                  </div>
                ) : currentLesson.lesson_type === 'text' && currentLesson.content_text ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: currentLesson.content_text }}
                    style={{
                      padding: '24px',
                      background: '#f5f5f5',
                      borderRadius: '8px',
                      minHeight: '400px',
                      lineHeight: '1.8',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      padding: '100px 24px',
                      textAlign: 'center',
                      background: '#f5f5f5',
                      borderRadius: '8px',
                    }}
                  >
                    <FileTextOutlined style={{ fontSize: '64px', color: '#8c8c8c' }} />
                    <Paragraph type="secondary" style={{ marginTop: '16px' }}>
                      {currentLesson.description || '本课时暂无内容'}
                    </Paragraph>
                  </div>
                )}

                {/* Lesson Info */}
                <div style={{ marginTop: '16px' }}>
                  <Space direction="vertical" size="small" style={{ width: '100%' }}>
                    <div>
                      <Text strong>课时描述：</Text>
                      <Paragraph style={{ marginTop: '8px' }}>
                        {currentLesson.description || '暂无描述'}
                      </Paragraph>
                    </div>
                    <Space>
                      <Tag color="blue">{getLessonTypeName(currentLesson.lesson_type)}</Tag>
                      <Text type="secondary">
                        <ClockCircleOutlined /> 预计 {currentLesson.duration || 0} 分钟
                      </Text>
                    </Space>
                  </Space>
                </div>
              </div>
            ) : (
              <div
                style={{
                  padding: '100px 24px',
                  textAlign: 'center',
                  background: '#f5f5f5',
                  borderRadius: '8px',
                }}
              >
                <PlayCircleOutlined style={{ fontSize: '64px', color: '#8c8c8c' }} />
                <Paragraph type="secondary" style={{ marginTop: '16px' }}>
                  请从右侧选择要学习的课时
                </Paragraph>
              </div>
            )}
          </Card>
        </Col>

        {/* Right: Lesson List */}
        <Col xs={24} lg={8}>
          <Card>
            <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CourseDetail;
