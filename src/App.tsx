import React, { useState } from 'react';
import { Layout, Menu, Tabs } from 'antd';
import Dashboard from './components/Dashboard/Dashboard';
import DietTracker from './components/DietTracker/DietTracker';
import ExerciseTracker from './components/ExerciseTracker/ExerciseTracker';
import WeightTracker from './components/WeightTracker/WeightTracker';
import Utilities from './components/Utilities/Utilities';

const { Header, Content, Sider } = Layout;
const { TabPane } = Tabs;

const App: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState('1');

  const handleMenuClick = (e: any) => {
    setSelectedKey(e.key);
  };

  return (
    <Layout className="min-h-screen">
      <Header className="bg-primary text-white">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">低基础代谢人群专属·全水煮降脂抗氧化打卡</h1>
        </div>
      </Header>
      <Layout>
        <Sider width={200} className="bg-white">
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            onClick={handleMenuClick}
            style={{ height: '100%', borderRight: 0 }}
          >
            <Menu.Item key="1" icon={<DashboardOutlined />}>
              数据仪表盘
            </Menu.Item>
            <Menu.Item key="2" icon={<AppstoreOutlined />}>
              饮食打卡
            </Menu.Item>
            <Menu.Item key="3" icon={<PlayCircleOutlined />}>
              运动打卡
            </Menu.Item>
            <Menu.Item key="4" icon={<LineChartOutlined />}>
              体重追踪
            </Menu.Item>
            <Menu.Item key="5" icon={<ToolOutlined />}>
              辅助功能
            </Menu.Item>
          </Menu>
        </Sider>
        <Layout className="flex-1">
          <Content className="p-6">
            <Tabs activeKey={selectedKey} onChange={setSelectedKey}>
              <TabPane tab="数据仪表盘" key="1">
                <Dashboard />
              </TabPane>
              <TabPane tab="饮食打卡" key="2">
                <DietTracker />
              </TabPane>
              <TabPane tab="运动打卡" key="3">
                <ExerciseTracker />
              </TabPane>
              <TabPane tab="体重追踪" key="4">
                <WeightTracker />
              </TabPane>
              <TabPane tab="辅助功能" key="5">
                <Utilities />
              </TabPane>
            </Tabs>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

// 导入图标
import { 
  DashboardOutlined, 
  AppstoreOutlined, 
  PlayCircleOutlined, 
  LineChartOutlined, 
  ToolOutlined 
} from '@ant-design/icons';

export default App;