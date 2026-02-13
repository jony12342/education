import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Input,
  Button,
  Space,
  Typography,
  List,
  Tag,
  Avatar,
  Spin,
  message,
  Divider,
} from 'antd';
import {
  SendOutlined,
  RobotOutlined,
  UserOutlined,
  ClearOutlined,
  BulbOutlined,
} from '@ant-design/icons';
import { aiApi } from '@/services/api';

const { Title, Text } = Typography;

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const AIChat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load chat history from localStorage
    const saved = localStorage.getItem('chat_history');
    if (saved) {
      setMessages(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    // Auto scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || loading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => {
      const updated = [...prev, userMessage];
      localStorage.setItem('chat_history', JSON.stringify(updated));
      return updated;
    });

    setInputText('');
    setLoading(true);
    setStreaming(true);

    try {
      // Call AI chat API
      const response = await aiApi.chat({
        message: inputText.trim(),
        context: messages.slice(-5).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.data?.response || '抱歉，我无法回答这个问题。',
        timestamp: new Date(),
      };

      setMessages((prev) => {
        const updated = [...prev, assistantMessage];
        localStorage.setItem('chat_history', JSON.stringify(updated));
        return updated;
      });
    } catch (error) {
      console.error('Chat error:', error);
      message.error('发送失败，请重试');
    } finally {
      setLoading(false);
      setStreaming(false);
    }
  };

  const handleClear = () => {
    setMessages([]);
    localStorage.removeItem('chat_history');
    message.success('聊天记录已清空');
  };

  const handleQuickQuestion = (question: string) => {
    setInputText(question);
  };

  const quickQuestions = [
    '今天应该学习什么？',
    '帮我总结数学的重点知识',
    '如何提高英语听力？',
    '给我推荐一些练习题',
    '帮我制定学习计划',
  ];

  const suggestedTopics = [
    { icon: '📚', label: '课程学习', prompt: '帮我安排今天的学习内容' },
    { icon: '✏️', label: '作业辅导', prompt: '这道题怎么做：' },
    { icon: '🎯', label: '错题分析', prompt: '帮我分析我的错题原因' },
    { icon: '📝', label: '写作指导', prompt: '帮我修改这段话' },
    { icon: '🔢', label: '数学问题', prompt: '如何解决这个数学问题' },
    { icon: '🌍', label: '英语学习', prompt: '如何提高英语水平' },
  ];

  return (
    <div style={{ padding: '24px', height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ marginBottom: '16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2} style={{ margin: 0 }}>AI学习助手</Title>
            <Text type="secondary">我是你的智能学习伙伴，随时为你解答问题</Text>
          </div>
          <Button
            icon={<ClearOutlined />}
            onClick={handleClear}
          >
            清空对话
          </Button>
        </div>
      </div>

      {/* Chat Messages */}
      <Card
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
        bodyStyle={{
          flex: 1,
          overflow: 'auto',
          padding: '16px'
        }}
      >
        <div style={{ height: '100%', overflow: 'auto' }}>
          {messages.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 24px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <RobotOutlined style={{ fontSize: '64px', color: '#1890ff', marginBottom: '24px' }} />
              <Title level={3} style={{ marginBottom: '16px' }}>你好！我是AI学习助手</Title>
              <Text type="secondary" style={{ fontSize: '16px', marginBottom: '32px' }}>
                我可以帮你解答学习问题、制定学习计划、提供学习建议
              </Text>
              <div style={{ maxWidth: '600px' }}>
                <Text strong>试试问我：</Text>
                <div style={{ marginTop: '16px' }}>
                  {quickQuestions.map((q, index) => (
                    <Tag
                      key={index}
                      style={{
                        margin: '4px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        padding: '4px 12px',
                      }}
                      onClick={() => handleQuickQuestion(q)}
                    >
                      {q}
                    </Tag>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <List
              dataSource={messages}
              renderItem={(message) => (
                <List.Item
                  style={{
                    border: 'none',
                    padding: '12px 0',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      width: '100%',
                      justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        maxWidth: '70%',
                        gap: '12px',
                      }}
                    >
                      {message.role === 'assistant' && (
                        <Avatar
                          size={40}
                          icon={<RobotOutlined />}
                          style={{ backgroundColor: '#1890ff' }}
                        />
                      )}
                      <div>
                        <Card
                          size="small"
                          style={{
                            backgroundColor: message.role === 'user' ? '#1890ff' : '#f0f2f5',
                            color: message.role === 'user' ? 'white' : 'inherit',
                            borderRadius: '12px',
                            border: 'none',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                          }}
                          bodyStyle={{ padding: '12px 16px' }}
                        >
                          <div style={{
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            lineHeight: '1.6',
                          }}>
                            {message.content}
                          </div>
                          <div style={{
                            marginTop: '8px',
                            fontSize: '12px',
                            opacity: 0.7
                          }}>
                            {new Date(message.timestamp).toLocaleTimeString()}
                          </div>
                        </Card>
                      </div>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          )}

          {loading && (
            <div style={{
              textAlign: 'center',
              padding: '24px',
              marginLeft: '52px',
            }}>
              <Spin tip="AI正在思考..." />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </Card>

      {/* Quick Topics */}
      <Card
        title={<Text strong>快捷话题</Text strong>}
        style={{ marginTop: '16px', flexShrink: 0 }}
      >
        <div style={{ marginBottom: '12px' }}>
          <Text type="secondary">选择一个话题快速开始对话</Text>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {suggestedTopics.map((topic, index) => (
            <Button
              key={index}
              size="large"
              style={{
                height: 'auto',
                padding: '12px 24px',
                borderRadius: '12px',
                fontSize: '16px',
              }}
              onClick={() => handleQuickQuestion(topic.prompt)}
            >
              <span style={{ fontSize: '24px', marginRight: '8px' }}>
                {topic.icon}
              </span>
              {topic.label}
            </Button>
          ))}
        </div>
      </Card>

      {/* Input Area */}
      <Card
        style={{
          marginTop: '16px',
          flexShrink: 0,
        }}
        bodyStyle={{ padding: '16px' }}
      >
        <Space.Compact style={{ width: '100%', display: 'flex' }}>
          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onPressEnter={handleSend}
            placeholder="输入你的问题..."
            size="large"
            disabled={loading}
            style={{ flex: 1 }}
            maxLength={500}
            showCount
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSend}
            loading={loading}
            size="large"
            disabled={!inputText.trim()}
          >
            发送
          </Button>
        </Space.Compact>
      </Card>
    </div>
  );
};

export default AIChat;
