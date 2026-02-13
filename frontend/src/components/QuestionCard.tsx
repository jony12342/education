import { useState } from 'react';
import { Card, Tag, Space, Button, Tooltip, Progress, Badge } from 'antd';
import {
  BookOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ClockCircleOutlined,
  StarFilled,
  TrophyOutlined,
} from '@ant-design/icons';

interface QuestionCardProps {
  question: {
    id: number;
    question_text: string;
    question_type: 'choice' | 'fill_blank' | 'essay' | 'true_false';
    subject: string;
    grade_level: string;
    difficulty_level: 'easy' | 'medium' | 'hard';
    points: number;
    correct_answer: string;
    options?: string;
    explanation?: string;
    knowledge_points?: string[];
    times_attempted?: number;
    times_correct?: number;
    is_mastered?: boolean;
  };
  onViewDetail?: (questionId: number) => void;
  onPractice?: (questionId: number) => void;
  showActions?: boolean;
}

const QuestionCard = ({
  question,
  onViewDetail,
  onPractice,
  showActions = true,
}: QuestionCardProps) => {
  const [expanded, setExpanded] = useState(false);

  const getDifficultyColor = (level: string) => {
    const colors = {
      easy: { color: '#52c41a', bg: '#f6ffed', text: '简单' },
      medium: { color: '#faad14', bg: '#fff7e6', text: '中等' },
      hard: { color: '#ff4d4f', bg: '#fff1f0', text: '困难' },
    };
    return colors[level] || colors.medium;
  };

  const getQuestionTypeTag = (type: string) => {
    const tags = {
      choice: { color: 'blue', icon: 'A', text: '选择题' },
      fill_blank: { color: 'cyan', icon: '_ ', text: '填空题' },
      essay: { color: 'purple', icon: '¶', text: '问答题' },
      true_false: { color: 'orange', icon: '✓', text: '判断题' },
    };
    return tags[type] || tags.choice;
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

  const difficulty = getDifficultyColor(question.difficulty_level);
  const typeTag = getQuestionTypeTag(question.question_type);

  const accuracy = question.times_attempted > 0
    ? Math.round((question.times_correct / question.times_attempted) * 100)
    : 0;

  const renderOptions = () => {
    if (!question.options) return null;

    try {
      const options = typeof question.options === 'string'
        ? JSON.parse(question.options)
        : question.options;

      return (
        <div style={{ marginTop: '12px' }}>
          {options.map((option: string, index: number) => (
            <div
              key={index}
              style={{
                padding: '8px 12px',
                background: index === 0 ? '#e6f7ff' : '#f5f5f5',
                marginBottom: '8px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontWeight: 'bold', marginRight: '8px', color: '#1890ff' }}>
                {String.fromCharCode(65 + index)}.
              </span>
              {option}
            </div>
          ))}
        </div>
      );
    } catch (error) {
      console.error('Failed to parse options:', error);
      return null;
    }
  };

  return (
    <Card
      hoverable
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '8px',
        border: `1px solid ${difficulty.bg}`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      }}
      bodyStyle={{ flex: 1, padding: '16px' }}
    >
      {/* Header */}
      <div style={{ marginBottom: '12px' }}>
        <Space wrap size="small">
          <Tag color={typeTag.color} style={{ margin: 0 }}>
            <span style={{ marginRight: '4px' }}>{typeTag.icon}</span>
            {typeTag.text}
          </Tag>
          <Tag color="blue">{getSubjectName(question.subject)}</Tag>
          <Tag>{getGradeName(question.grade_level)}</Tag>
          <Tag
            style={{
              color: difficulty.color,
              background: difficulty.bg,
              border: `1px solid ${difficulty.color}`,
            }}
          >
            {difficulty.text}
          </Tag>
          <Tag color="gold">
            <StarFilled style={{ marginRight: '4px' }} />
            {question.points}分
          </Tag>
        </Space>
      </div>

      {/* Question Content */}
      <div
        style={{
          fontSize: '16px',
          lineHeight: '1.6',
          marginBottom: '12px',
          fontWeight: 500,
        }}
      >
        {question.question_text}
      </div>

      {/* Options for Choice Questions */}
      {question.question_type === 'choice' && !expanded && renderOptions()}

      {/* Stats */}
      {(question.times_attempted > 0 || question.is_mastered) && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f0f0f0' }}>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Space>
                <ClockCircleOutlined style={{ color: '#8c8c8c' }} />
                <span style={{ color: '#8c8c8c' }}>
                  已练习 {question.times_attempted || 0} 次
                </span>
              </Space>
              {question.is_mastered && (
                <Badge count={<TrophyOutlined />} style={{ backgroundColor: '#52c41a' }} />
              )}
            </div>
            {question.times_attempted > 0 && (
              <div>
                <span style={{ color: '#8c8c8c' }}>正确率：</span>
                <Progress
                  percent={accuracy}
                  size="small"
                  strokeColor={
                    accuracy >= 80 ? '#52c41a' : accuracy >= 60 ? '#faad14' : '#ff4d4f'
                  }
                  style={{ width: '150px', marginLeft: '8px' }}
                />
              </div>
            )}
          </Space>
        </div>
      )}

      {/* Knowledge Points */}
      {question.knowledge_points && question.knowledge_points.length > 0 && (
        <div style={{ marginTop: '12px' }}>
          <Space wrap>
            {question.knowledge_points.map((kp, index) => (
              <Tag key={index} color="geekblue">
                <BookOutlined style={{ marginRight: '4px' }} />
                {kp}
              </Tag>
            ))}
          </Space>
        </div>
      )}

      {/* Explanation (Hidden by default) */}
      {expanded && question.explanation && (
        <div
          style={{
            marginTop: '12px',
            padding: '12px',
            background: '#f6ffed',
            borderRadius: '4px',
            border: '1px solid #b7eb8f',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '4px', color: '#389e0d' }}>
            <CheckCircleOutlined style={{ marginRight: '4px' }} />
            解析
          </div>
          <div style={{ color: '#52c41a' }}>{question.explanation}</div>
        </div>
      )}

      {/* Actions */}
      {showActions && (
        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
          <Space style={{ width: '100%' }}>
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => setExpanded(!expanded)}
              style={{ flex: 1 }}
            >
              {expanded ? '收起详情' : '查看详情'}
            </Button>
            {onViewDetail && (
              <Button
                type="default"
                onClick={() => onViewDetail(question.id)}
                style={{ flex: 1 }}
              >
                查看原题
              </Button>
            )}
            {onPractice && (
              <Button
                type="primary"
                icon={question.is_mastered ? <TrophyOutlined /> : <CheckCircleOutlined />}
                onClick={() => onPractice(question.id)}
                style={{ flex: 1 }}
              >
                {question.is_mastered ? '再练习一次' : '开始练习'}
              </Button>
            )}
          </Space>
        </div>
      )}
    </Card>
  );
};

export default QuestionCard;
