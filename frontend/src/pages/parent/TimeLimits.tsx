import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Typography,
  Form,
  TimePicker,
  Select,
  InputNumber,
  Button,
  Space,
  List,
  Tag,
  Switch,
  message,
  Empty,
  Modal,
} from 'antd';
import {
  ClockCircleOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SaveOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { parentApi } from '@/services/api';
import type { TimeLimit } from '@/services/api';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

const ParentTimeLimits = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedChildId = searchParams.get('child_id');

  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState<number | null>(null);
  const [timeLimits, setTimeLimits] = useState<TimeLimit[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedChildId && children.length > 0) {
      setSelectedChild(Number(selectedChildId));
    }
  }, [selectedChildId, children]);

  useEffect(() => {
    if (selectedChild) {
      fetchTimeLimits();
    }
  }, [selectedChild]);

  const fetchChildren = async () => {
    try {
      const response = await parentApi.getChildren();
      const childrenList = response.data?.items || [];
      setChildren(childrenList);
      if (childrenList.length > 0 && !selectedChild) {
        setSelectedChild(childrenList[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch children:', error);
      message.error('加载孩子列表失败');
    }
  };

  const fetchTimeLimits = async () => {
    if (!selectedChild) return;

    try {
      setLoading(true);
      const response = await parentApi.getTimeLimits();
      const limits = response.data?.items || [];
      // Filter limits for selected child
      const childLimits = limits.filter((limit) => limit.child_id === selectedChild);
      setTimeLimits(childLimits);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch time limits:', error);
      message.error('加载时间限制失败');
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditing(false);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (limit: TimeLimit) => {
    setEditing(true);
    form.setFieldsValue({
      ...limit,
      start_time: dayjs(limit.start_time, 'HH:mm'),
      end_time: dayjs(limit.end_time, 'HH:mm'),
      max_daily_minutes: limit.max_daily_minutes,
      weekdays: limit.weekdays || [1, 2, 3, 4, 5],
    });
    setModalVisible(true);
  };

  const handleDelete = async (limitId: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个时间限制吗？',
      onOk: async () => {
        try {
          await parentApi.deleteTimeLimit(limitId);
          message.success('删除成功');
          fetchTimeLimits();
        } catch (error) {
          console.error('Failed to delete time limit:', error);
          message.error('删除失败');
        }
      },
    });
  };

  const handleSubmit = async (values: any) => {
    try {
      const limitData = {
        child_id: selectedChild,
        start_time: values.start_time.format('HH:mm'),
        end_time: values.end_time.format('HH:mm'),
        max_daily_minutes: values.max_daily_minutes,
        weekdays: values.weekdays,
        is_enabled: true,
      };

      if (editing) {
        await parentApi.updateTimeLimit(form.getFieldValue('id'), limitData);
        message.success('更新成功');
      } else {
        await parentApi.createTimeLimit(limitData);
        message.success('添加成功');
      }

      setModalVisible(false);
      form.resetFields();
      fetchTimeLimits();
    } catch (error) {
      console.error('Failed to save time limit:', error);
      message.error(editing ? '更新失败' : '添加失败');
    }
  };

  const getWeekdayName = (day: number) => {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[day];
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <Button
          icon={<ClockCircleOutlined />}
          onClick={() => navigate('/parent')}
          style={{ marginRight: '12px' }}
        >
          返回
        </Button>
        <Title level={2} style={{ display: 'inline-block' }}>
          时间限制设置
        </Title>
      </div>

      {/* Child Selector */}
      <Card style={{ marginBottom: '24px' }}>
        <Space>
          <Text strong>选择孩子：</Text>
          <Select
            value={selectedChild}
            onChange={setSelectedChild}
            style={{ width: 200 }}
            placeholder="请选择孩子"
          >
            {children.map((child) => (
              <Select.Option key={child.id} value={child.id}>
                {child.real_name || child.username}
              </Select.Option>
            ))}
          </Select>
        </Space>
      </Card>

      {/* Time Limits List */}
      <Card
        title={
          <Space>
            <Text strong>时间限制规则</Text>
            <Tag color="blue">{timeLimits.length} 条</Tag>
          </Space>
        }
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加限制
          </Button>
        }
        loading={loading}
      >
        {timeLimits.length === 0 ? (
          <Empty
            description="暂无时间限制"
            style={{ padding: '40px 0' }}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              创建第一条限制
            </Button>
          </Empty>
        ) : (
          <List
            dataSource={timeLimits}
            renderItem={(limit) => (
              <List.Item
                actions={[
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(limit)}
                  >
                    编辑
                  </Button>,
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(limit.id)}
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
                        background: limit.is_enabled ? '#52c41a' : '#d9d9d9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '20px',
                      }}
                    >
                      <ClockCircleOutlined />
                    </div>
                  }
                  title={
                    <Space>
                      <Text strong>
                        {limit.start_time} - {limit.end_time}
                      </Text>
                      {limit.is_enabled ? (
                        <Tag color="success">启用</Tag>
                      ) : (
                        <Tag>禁用</Tag>
                      )}
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size="small">
                      <Text>
                        每日最长：{limit.max_daily_minutes} 分钟
                      </Text>
                      <Text>
                        适用：{limit.weekdays?.map((d) => getWeekdayName(d)).join('、')}
                      </Text>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={editing ? '编辑时间限制' : '添加时间限制'}
        open={modalVisible}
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
          onFinish={handleSubmit}
          initialValues={{
            start_time: dayjs('09:00', 'HH:mm'),
            end_time: dayjs('21:00', 'HH:mm'),
            max_daily_minutes: 120,
            weekdays: [1, 2, 3, 4, 5],
            is_enabled: true,
          }}
        >
          <Form.Item
            label="开始时间"
            name="start_time"
            rules={[{ required: true, message: '请选择开始时间' }]}
          >
            <TimePicker format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="结束时间"
            name="end_time"
            rules={[{ required: true, message: '请选择结束时间' }]}
          >
            <TimePicker format="HH:mm" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="每日最长时长（分钟）"
            name="max_daily_minutes"
            rules={[{ required: true, message: '请输入每日最长时长' }]}
          >
            <InputNumber min={1} max={480} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="适用星期"
            name="weekdays"
            rules={[{ required: true, message: '请选择适用星期' }]}
          >
            <Select mode="multiple" placeholder="请选择星期">
              <Select.Option value={0}>周日</Select.Option>
              <Select.Option value={1}>周一</Select.Option>
              <Select.Option value={2}>周二</Select.Option>
              <Select.Option value={3}>周三</Select.Option>
              <Select.Option value={4}>周四</Select.Option>
              <Select.Option value={5}>周五</Select.Option>
              <Select.Option value={6}>周六</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="状态"
            name="is_enabled"
            valuePropName="checked"
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Usage Tips */}
      <Card
        title={<Text strong>使用说明</Text strong>}
        style={{ marginTop: '24px' }}
      >
        <Space direction="vertical" size="small">
          <Paragraph>
            <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
            时间限制可以控制孩子在特定时间段的使用时长
          </Paragraph>
          <Paragraph>
            <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
            可以设置不同星期的不同规则，实现灵活管理
          </Paragraph>
          <Paragraph>
            <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
            当达到时间限制后，系统将自动提醒并可以强制下线
          </Paragraph>
          <Paragraph>
            <CheckCircleOutlined style={{ color: '#52c41a', marginRight: '8px' }} />
            建议与孩子充分沟通，合理设定学习与娱乐的平衡
          </Paragraph>
        </Space>
      </Card>
    </div>
  );
};

export default ParentTimeLimits;
