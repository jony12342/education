import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown } from 'antd';
import {
  HomeOutlined,
  BookOutlined,
  FormOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  NotificationOutlined,
  TrophyOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { authApi } from '@/services/api';

const { Header, Sider, Content } = Layout;

const StudentLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token') || '';
      await authApi.logout(refreshToken);
      localStorage.clear();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const menuItems = [
    {
      key: '/student',
      icon: <HomeOutlined />,
      label: '学习首页',
    },
    {
      key: '/student/courses',
      icon: <BookOutlined />,
      label: '课程学习',
    },
    {
      key: '/student/practice',
      icon: <FormOutlined />,
      label: '练习系统',
    },
    {
      key: '/student/homework',
      icon: <FileTextOutlined />,
      label: '作业中心',
    },
    {
      key: '/student/wrong-questions',
      icon: <QuestionCircleOutlined />,
      label: '错题本',
    },
    {
      key: '/student/notes',
      icon: <NotificationOutlined />,
      label: '我的笔记',
    },
    {
      key: '/student/achievements',
      icon: <TrophyOutlined />,
      label: '成就中心',
    },
    {
      key: '/student/ai-chat',
      icon: <QuestionCircleOutlined />,
      label: 'AI助手',
    },
    {
      key: '/student/settings',
      icon: <NotificationOutlined />,
      label: '设置',
    },
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={240}
        theme="dark"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div style={{ height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
          智慧教育
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout style={{ marginLeft: 240 }}>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
            学生学习平台
          </div>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Avatar style={{ cursor: 'pointer' }} icon={<UserOutlined />} />
          </Dropdown>
        </Header>
        <Content style={{ margin: '24px 16px', minHeight: 'calc(100vh - 64px - 48px)', background: '#fff', padding: '24px', borderRadius: '8px' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default StudentLayout;
