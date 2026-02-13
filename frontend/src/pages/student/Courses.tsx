import { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Tag,
  Progress,
  Button,
  Input,
  Select,
  Space,
  Empty,
  Spin,
} from 'antd';
import {
  SearchOutlined,
  PlayCircleOutlined,
  BookOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { contentApi } from '@/services/api';
import type { Course } from '@/services/api';

const { Title, Paragraph, Text } = Typography;
const { Search } = Input;

const StudentCourses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [courses, searchText, selectedSubject, selectedGrade]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await contentApi.getCourses({ page: 1, limit: 100 });
      setCourses(response.data?.items || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = [...courses];

    // Filter by search text
    if (searchText) {
      filtered = filtered.filter(
        (course) =>
          course.title.toLowerCase().includes(searchText.toLowerCase()) ||
          course.description?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    // Filter by subject
    if (selectedSubject !== 'all') {
      filtered = filtered.filter((course) => course.subject === selectedSubject);
    }

    // Filter by grade
    if (selectedGrade !== 'all') {
      filtered = filtered.filter((course) => course.grade_level === selectedGrade);
    }

    setFilteredCourses(filtered);
  };

  const handleCourseClick = (courseId: number) => {
    navigate(`/student/courses/${courseId}`);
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

  const subjects = [
    { value: 'all', label: '全部科目' },
    { value: 'math', label: '数学' },
    { value: 'chinese', label: '语文' },
    { value: 'english', label: '英语' },
    { value: 'science', label: '科学' },
    { value: 'art', label: '美术' },
    { value: 'music', label: '音乐' },
  ];

  const grades = [
    { value: 'all', label: '全部年级' },
    { value: 'k1', label: '幼儿园小班' },
    { value: 'k2', label: '幼儿园中班' },
    { value: 'k3', label: '幼儿园大班' },
    { value: 'g1', label: '一年级' },
    { value: 'g2', label: '二年级' },
    { value: 'g3', label: '三年级' },
    { value: 'g4', label: '四年级' },
    { value: 'g5', label: '五年级' },
    { value: 'g6', label: '六年级' },
    { value: 'g7', label: '七年级' },
    { value: 'g8', label: '八年级' },
    { value: 'g9', label: '九年级' },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>课程学习</Title>
        <Paragraph type="secondary">选择你想学习的课程开始学习吧</Paragraph>
      </div>

      {/* Search and Filters */}
      <Card style={{ marginBottom: '24px' }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Search
            placeholder="搜索课程名称或描述"
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={setSearchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Space size="middle" wrap>
            <Select
              value={selectedSubject}
              onChange={setSelectedSubject}
              style={{ width: 150 }}
              options={subjects}
            />
            <Select
              value={selectedGrade}
              onChange={setSelectedGrade}
              style={{ width: 180 }}
              options={grades}
            />
            <Button onClick={() => { setSearchText(''); setSelectedSubject('all'); setSelectedGrade('all'); }}>
              重置筛选
            </Button>
          </Space>
        </Space>
      </Card>

      {/* Course Count */}
      <div style={{ marginBottom: '16px' }}>
        <Text type="secondary">
          共找到 <Text strong style={{ color: '#1890ff' }}>{filteredCourses.length}</Text> 门课程
        </Text>
      </div>

      {/* Course List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '100px 0' }}>
          <Spin size="large" />
        </div>
      ) : filteredCourses.length === 0 ? (
        <Empty
          description="暂无课程"
          style={{ padding: '100px 0' }}
        />
      ) : (
        <Row gutter={[16, 16]}>
          {filteredCourses.map((course) => (
            <Col xs={24} sm={12} lg={8} key={course.id}>
              <Card
                hoverable
                cover={
                  <div
                    style={{
                      height: '180px',
                      background: `linear-gradient(135deg, ${getSubjectColor(course.subject)} 0%, ${getSubjectColor(course.subject)}dd 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <BookOutlined style={{ fontSize: '64px', color: 'white' }} />
                    <Tag
                      color={getSubjectColor(course.subject)}
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                      }}
                    >
                      {getSubjectName(course.subject)}
                    </Tag>
                  </div>
                }
                onClick={() => handleCourseClick(course.id)}
                style={{ height: '100%' }}
              >
                <div style={{ marginBottom: '12px' }}>
                  <Title level={4} style={{ marginBottom: '8px' }}>
                    {course.title}
                  </Title>
                  <Paragraph
                    ellipsis={{ rows: 2 }}
                    type="secondary"
                    style={{ marginBottom: '12px', minHeight: '40px' }}
                  >
                    {course.description || '暂无描述'}
                  </Paragraph>
                  <Space size="middle" wrap>
                    <Text type="secondary">
                      <ClockCircleOutlined /> {course.estimated_hours || 0} 课时
                    </Text>
                    <Text type="secondary">
                      <TrophyOutlined /> {getGradeName(course.grade_level)}
                    </Text>
                  </Space>
                </div>

                <div style={{ marginTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Text type="secondary">学习进度</Text>
                    <Text strong>{course.progress || 0}%</Text>
                  </div>
                  <Progress percent={course.progress || 0} status="active" />
                </div>

                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  block
                  style={{ marginTop: '16px' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCourseClick(course.id);
                  }}
                >
                  {course.progress && course.progress > 0 ? '继续学习' : '开始学习'}
                </Button>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default StudentCourses;
