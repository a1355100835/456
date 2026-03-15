import React, { useState, useEffect } from 'react';
import { Card, InputNumber, Button, Alert, Modal, Table, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'antd';
import { CheckOutlined, TrendingDownOutlined, AlertOutlined } from '@ant-design/icons';
import useLocalStorage from '../../hooks/useLocalStorage';
import useDate from '../../hooks/useDate';
import useCalculations from '../../hooks/useCalculations';
import { WeightRecord, CheckInRecord, UserData } from '../../types';

const WeightTracker: React.FC = () => {
  const [userData, setUserData] = useLocalStorage<UserData>('userData', {
    height: 170,
    initialWeight: 79,
    currentWeight: 79,
    targetWeight: 60,
    gender: 'male',
    startDate: '2026-03-15',
  });

  const [weightRecords, setWeightRecords] = useLocalStorage<WeightRecord[]>('weightRecords', []);
  const [checkInRecords, setCheckInRecords] = useLocalStorage<CheckInRecord[]>('checkInRecords', []);
  const [currentWeight, setCurrentWeight] = useState<number>(userData.currentWeight);

  const { currentDate } = useDate();
  const { calculateWeeklyWeightLoss, isPlateaus, calculateEstimatedGoalDate } = useCalculations();

  // 检查当日是否已打卡
  const todayRecord = weightRecords.find(record => record.date === currentDate);
  const todayCheckIn = checkInRecords.find(record => record.date === currentDate);
  const isCheckedIn = todayCheckIn?.weight || false;

  // 初始化当日数据
  useEffect(() => {
    if (todayRecord) {
      setCurrentWeight(todayRecord.weight);
    } else {
      setCurrentWeight(userData.currentWeight);
    }
  }, [currentDate, todayRecord, userData.currentWeight]);

  // 计算周减重速度
  const weeklyWeightLoss = calculateWeeklyWeightLoss(weightRecords);

  // 检查是否处于平台期
  const plateaus = isPlateaus(weightRecords);

  // 计算预计达成目标时间
  const estimatedGoalDate = calculateEstimatedGoalDate(userData.currentWeight, userData.targetWeight, weeklyWeightLoss || 0.6);

  // 提交体重记录
  const handleSubmit = () => {
    const newWeightRecord: WeightRecord = {
      date: currentDate,
      weight: currentWeight,
    };

    // 更新体重记录
    const updatedWeightRecords = weightRecords.filter(record => record.date !== currentDate);
    updatedWeightRecords.push(newWeightRecord);
    setWeightRecords(updatedWeightRecords);

    // 更新用户当前体重
    setUserData({ ...userData, currentWeight });

    // 更新打卡记录
    const updatedCheckInRecords = checkInRecords.filter(record => record.date !== currentDate);
    updatedCheckInRecords.push({
      date: currentDate,
      diet: todayCheckIn?.diet || false,
      exercise: todayCheckIn?.exercise || false,
      water: todayCheckIn?.water || false,
      weight: true,
    });
    setCheckInRecords(updatedCheckInRecords);

    Modal.success({ title: '记录成功！' });
  };

  // 表格列定义
  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '体重（kg）',
      dataIndex: 'weight',
      key: 'weight',
    },
  ];

  // 准备图表数据
  const chartData = weightRecords
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(record => ({
      date: record.date,
      weight: record.weight,
    }));

  return (
    <div className="container mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-primary">体重追踪</h2>

      {/* 体重录入 */}
      <Card title="今日体重录入" className="mb-6">
        <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1">
            <label className="block text-gray-700 mb-2">当前体重（kg）</label>
            <InputNumber 
              min={40} 
              max={150} 
              step={0.1}
              value={currentWeight}
              onChange={(value) => value && setCurrentWeight(value)}
              className="w-full"
              size="large"
            />
          </div>
          <div className="md:w-48">
            <Button 
              type="primary" 
              size="large" 
              icon={<CheckOutlined />}
              onClick={handleSubmit}
              disabled={isCheckedIn}
              className="w-full"
            >
              {isCheckedIn ? '已记录' : '提交记录'}
            </Button>
          </div>
        </div>
      </Card>

      {/* 体重变化曲线 */}
      <Card title="体重变化曲线" className="mb-6">
        <div className="h-80">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis 
                  domain={[Math.min(...chartData.map(d => d.weight)) - 2, Math.max(...chartData.map(d => d.weight)) + 2]}
                  tickFormatter={(value) => `${value}kg`}
                />
                <Tooltip formatter={(value) => [`${value} kg`, '体重']} />
                <Line 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="#4F7942" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              暂无体重数据，请开始记录
            </div>
          )}
        </div>
      </Card>

      {/* 体重统计 */}
      <Card title="体重统计" className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <p className="text-gray-600 mb-1">初始体重</p>
            <p className="text-xl font-bold">{userData.initialWeight} kg</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <p className="text-gray-600 mb-1">当前体重</p>
            <p className="text-xl font-bold">{userData.currentWeight} kg</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <p className="text-gray-600 mb-1">目标体重</p>
            <p className="text-xl font-bold">{userData.targetWeight} kg</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <p className="text-gray-600 mb-1">已减重</p>
            <p className="text-xl font-bold text-green-500">
              {userData.initialWeight - userData.currentWeight} kg
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <p className="text-gray-600 mb-1">周减重速度</p>
            <p className={`text-xl font-bold ${weeklyWeightLoss > 0.8 ? 'text-red-500' : weeklyWeightLoss < 0.4 ? 'text-yellow-500' : 'text-green-500'}`}>
              {weeklyWeightLoss.toFixed(1)} kg/周
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <p className="text-gray-600 mb-1">预计达成时间</p>
            <p className="text-xl font-bold">{estimatedGoalDate}</p>
          </div>
        </div>
      </Card>

      {/* 平台期预警 */}
      {plateaus && (
        <Alert 
          message="平台期预警" 
          description="连续2周体重无明显变化，建议调整饮食和运动计划，增加力量训练强度或调整饮食结构" 
          type="warning" 
          showIcon 
          className="mb-6"
        />
      )}

      {/* 减重速度提醒 */}
      {weeklyWeightLoss > 0.8 && (
        <Alert 
          message="减重速度过快" 
          description="每周减重超过0.8kg，可能影响健康，建议适当增加热量摄入，确保营养均衡" 
          type="warning" 
          showIcon 
          className="mb-6"
        />
      )}

      {weeklyWeightLoss < 0.4 && weeklyWeightLoss > 0 && (
        <Alert 
          message="减重速度过慢" 
          description="每周减重不足0.4kg，建议增加运动强度，调整饮食结构，减少精制碳水摄入" 
          type="info" 
          showIcon 
          className="mb-6"
        />
      )}

      {/* 体重记录历史 */}
      <Card title="体重记录历史" className="mb-6">
        <Table 
          dataSource={weightRecords.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())} 
          columns={columns} 
          rowKey="date"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default WeightTracker;