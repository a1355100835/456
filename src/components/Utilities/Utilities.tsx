import React, { useState, useEffect } from 'react';
import { Card, Button, Progress, Alert, Modal, Switch, Divider, message } from 'antd';
import { DropletOutlined, BellOutlined, DownloadOutlined, UploadOutlined, CheckOutlined } from '@ant-design/icons';
import useLocalStorage from '../../hooks/useLocalStorage';
import useDate from '../../hooks/useDate';
import { WaterRecord, CheckInRecord, Settings } from '../../types';

const Utilities: React.FC = () => {
  const [waterRecords, setWaterRecords] = useLocalStorage<WaterRecord[]>('waterRecords', []);
  const [checkInRecords, setCheckInRecords] = useLocalStorage<CheckInRecord[]>('checkInRecords', []);
  const [settings, setSettings] = useLocalStorage<Settings>('settings', {
    waterGoal: 2500,
    reminders: {
      diet: true,
      exercise: true,
      water: true,
      weight: true,
    },
  });
  const [currentWater, setCurrentWater] = useState<number>(0);
  const [showBackupModal, setShowBackupModal] = useState<boolean>(false);
  const [backupData, setBackupData] = useState<string>('');

  const { currentDate } = useDate();

  // 检查当日是否已打卡
  const todayRecord = waterRecords.find(record => record.date === currentDate);
  const todayCheckIn = checkInRecords.find(record => record.date === currentDate);
  const isCheckedIn = todayCheckIn?.water || false;

  // 初始化当日数据
  useEffect(() => {
    if (todayRecord) {
      setCurrentWater(todayRecord.amount);
    } else {
      setCurrentWater(0);
    }
  }, [currentDate, todayRecord]);

  // 计算饮水完成率
  const waterProgress = Math.min(Math.round((currentWater / settings.waterGoal) * 100), 100);

  // 处理饮水添加
  const handleAddWater = (amount: number) => {
    const newAmount = Math.min(currentWater + amount, settings.waterGoal);
    setCurrentWater(newAmount);
  };

  // 提交饮水记录
  const handleSubmitWater = () => {
    const newWaterRecord: WaterRecord = {
      date: currentDate,
      amount: currentWater,
      times: [{
        time: new Date().toISOString().split('T')[1].substring(0, 5),
        amount: currentWater,
      }],
    };

    // 更新饮水记录
    const updatedWaterRecords = waterRecords.filter(record => record.date !== currentDate);
    updatedWaterRecords.push(newWaterRecord);
    setWaterRecords(updatedWaterRecords);

    // 更新打卡记录
    const updatedCheckInRecords = checkInRecords.filter(record => record.date !== currentDate);
    updatedCheckInRecords.push({
      date: currentDate,
      diet: todayCheckIn?.diet || false,
      exercise: todayCheckIn?.exercise || false,
      water: true,
      weight: todayCheckIn?.weight || false,
    });
    setCheckInRecords(updatedCheckInRecords);

    Modal.success({ title: '打卡成功！' });
  };

  // 处理设置变更
  const handleSettingChange = (key: keyof Settings['reminders'], value: boolean) => {
    setSettings({
      ...settings,
      reminders: {
        ...settings.reminders,
        [key]: value,
      },
    });
  };

  // 处理饮水目标变更
  const handleWaterGoalChange = (value: number) => {
    setSettings({
      ...settings,
      waterGoal: value,
    });
  };

  // 导出数据
  const handleExportData = () => {
    const allData = {
      userData: localStorage.getItem('userData'),
      dietRecords: localStorage.getItem('dietRecords'),
      exerciseRecords: localStorage.getItem('exerciseRecords'),
      weightRecords: localStorage.getItem('weightRecords'),
      waterRecords: localStorage.getItem('waterRecords'),
      checkInRecords: localStorage.getItem('checkInRecords'),
      settings: localStorage.getItem('settings'),
    };
    setBackupData(JSON.stringify(allData, null, 2));
    setShowBackupModal(true);
  };

  // 导入数据
  const handleImportData = () => {
    try {
      const parsedData = JSON.parse(backupData);
      Object.entries(parsedData).forEach(([key, value]) => {
        if (value) {
          localStorage.setItem(key, value);
        }
      });
      message.success('数据导入成功，请刷新页面');
      setShowBackupModal(false);
    } catch (error) {
      message.error('数据导入失败，请检查数据格式');
    }
  };

  return (
    <div className="container mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-primary">辅助功能</h2>

      {/* 饮水打卡 */}
      <Card title="饮水打卡" className="mb-6">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-gray-600">今日饮水量</p>
              <p className="font-medium">{currentWater} / {settings.waterGoal} ml</p>
            </div>
            <Progress 
              percent={waterProgress} 
              status={waterProgress === 100 ? 'success' : 'active'} 
              strokeColor="#1890ff"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button 
              onClick={() => handleAddWater(250)}
              className="flex flex-col items-center justify-center p-4"
            >
              <DropletOutlined style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }} />
              <span>250ml</span>
            </Button>
            <Button 
              onClick={() => handleAddWater(500)}
              className="flex flex-col items-center justify-center p-4"
            >
              <DropletOutlined style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }} />
              <span>500ml</span>
            </Button>
            <Button 
              onClick={() => handleAddWater(750)}
              className="flex flex-col items-center justify-center p-4"
            >
              <DropletOutlined style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }} />
              <span>750ml</span>
            </Button>
            <Button 
              onClick={() => handleAddWater(1000)}
              className="flex flex-col items-center justify-center p-4"
            >
              <DropletOutlined style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }} />
              <span>1000ml</span>
            </Button>
          </div>

          <div className="text-center">
            <Button 
              type="primary" 
              size="large" 
              icon={<CheckOutlined />}
              onClick={handleSubmitWater}
              disabled={currentWater === 0 || isCheckedIn}
              className="px-8"
            >
              {isCheckedIn ? '已打卡' : '提交打卡'}
            </Button>
          </div>
        </div>
      </Card>

      {/* 智能提醒 */}
      <Card title="智能提醒" className="mb-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span>三餐打卡提醒</span>
            <Switch 
              checked={settings.reminders.diet}
              onChange={(checked) => handleSettingChange('diet', checked)}
            />
          </div>
          <div className="flex justify-between items-center">
            <span>运动提醒</span>
            <Switch 
              checked={settings.reminders.exercise}
              onChange={(checked) => handleSettingChange('exercise', checked)}
            />
          </div>
          <div className="flex justify-between items-center">
            <span>饮水提醒</span>
            <Switch 
              checked={settings.reminders.water}
              onChange={(checked) => handleSettingChange('water', checked)}
            />
          </div>
          <div className="flex justify-between items-center">
            <span>体重录入提醒</span>
            <Switch 
              checked={settings.reminders.weight}
              onChange={(checked) => handleSettingChange('weight', checked)}
            />
          </div>

          <Divider />

          <div>
            <label className="block text-gray-700 mb-2">每日饮水目标（ml）</label>
            <div className="flex items-center space-x-4">
              <input 
                type="range" 
                min="2000" 
                max="3500" 
                step="100"
                value={settings.waterGoal}
                onChange={(e) => handleWaterGoalChange(Number(e.target.value))}
                className="flex-1"
              />
              <span className="font-medium w-16 text-center">{settings.waterGoal} ml</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 数据备份与还原 */}
      <Card title="数据管理" className="mb-6">
        <div className="space-y-4">
          <p className="text-gray-600">
            为防止数据丢失，建议定期备份数据。备份的文件包含所有个人数据，请妥善保管。
          </p>
          <div className="flex space-x-4">
            <Button 
              type="primary" 
              icon={<DownloadOutlined />}
              onClick={handleExportData}
            >
              导出数据
            </Button>
            <Button 
              icon={<UploadOutlined />}
              onClick={() => setShowBackupModal(true)}
            >
              导入数据
            </Button>
          </div>
        </div>
      </Card>

      {/* 数据备份/导入弹窗 */}
      <Modal
        title={backupData ? "导入数据" : "导出数据"}
        open={showBackupModal}
        onOk={handleImportData}
        onCancel={() => setShowBackupModal(false)}
        okText={backupData ? "导入" : "关闭"}
        cancelText="取消"
      >
        <div>
          {backupData ? (
            <>
              <p className="text-gray-600 mb-4">请粘贴备份的JSON数据：</p>
              <textarea 
                value={backupData}
                onChange={(e) => setBackupData(e.target.value)}
                className="w-full h-64 p-4 border rounded"
                placeholder="请粘贴备份的JSON数据"
              />
            </>
          ) : (
            <>
              <p className="text-gray-600 mb-4">数据已生成，请复制以下内容保存到安全位置：</p>
              <textarea 
                value={backupData}
                readOnly
                className="w-full h-64 p-4 border rounded bg-gray-50"
              />
              <div className="mt-4 text-center">
                <Button 
                  onClick={() => {
                    navigator.clipboard.writeText(backupData);
                    message.success('数据已复制到剪贴板');
                  }}
                >
                  复制到剪贴板
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Utilities;