import React from 'react';
import { Card, Row, Col, Progress, Statistic, Alert, Badge } from 'antd';
import { ArrowDownOutlined, CalendarOutlined, ClockCircleOutlined, TargetOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import useLocalStorage from '../../hooks/useLocalStorage';
import useDate from '../../hooks/useDate';
import useCalculations from '../../hooks/useCalculations';
import { UserData, DietRecord, ExerciseRecord, WaterRecord, CheckInRecord } from '../../types';

const Dashboard: React.FC = () => {
  // 从本地存储获取数据
  const [userData, setUserData] = useLocalStorage<UserData>('userData', {
    height: 170,
    initialWeight: 79,
    currentWeight: 79,
    targetWeight: 60,
    gender: 'male',
    startDate: '2026-03-15',
  });

  const [dietRecords, setDietRecords] = useLocalStorage<DietRecord[]>('dietRecords', []);
  const [exerciseRecords, setExerciseRecords] = useLocalStorage<ExerciseRecord[]>('exerciseRecords', []);
  const [waterRecords, setWaterRecords] = useLocalStorage<WaterRecord[]>('waterRecords', []);
  const [checkInRecords, setCheckInRecords] = useLocalStorage<CheckInRecord[]>('checkInRecords', []);

  const { currentDate, isMetabolicRefreshDay, getDaysDifference } = useDate();
  const { calculateWeeklyWeightLoss, calculateEstimatedGoalDate, isPlateaus } = useCalculations();

  // 计算已减重重量
  const weightLost = userData.initialWeight - userData.currentWeight;

  // 计算累计打卡天数
  const totalCheckInDays = checkInRecords.filter(record => 
    record.diet || record.exercise || record.water || record.weight
  ).length;

  // 计算连续打卡天数
  let consecutiveDays = 0;
  let checkDate = new Date(currentDate);
  
  while (true) {
    const dateString = checkDate.toISOString().split('T')[0];
    const record = checkInRecords.find(r => r.date === dateString);
    
    if (record && (record.diet || record.exercise || record.water || record.weight)) {
      consecutiveDays++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // 计算当日完成情况
  const todayRecord = checkInRecords.find(record => record.date === currentDate);
  const dietCompleted = todayRecord?.diet || false;
  const exerciseCompleted = todayRecord?.exercise || false;
  const waterCompleted = todayRecord?.water || false;
  const weightCompleted = todayRecord?.weight || false;

  // 计算周减重速度
  const weightRecords = checkInRecords
    .filter(record => record.weight)
    .map(record => ({
      date: record.date,
      weight: userData.currentWeight, // 简化处理，实际应该有单独的体重记录
    }));
  const weeklyWeightLoss = calculateWeeklyWeightLoss(weightRecords);

  // 计算预计目标达成时间
  const estimatedGoalDate = calculateEstimatedGoalDate(userData.currentWeight, userData.targetWeight, weeklyWeightLoss || 0.6);

  // 计算剩余减重周期
  const daysRemaining = getDaysDifference(currentDate, estimatedGoalDate);
  const weeksRemaining = Math.ceil(daysRemaining / 7);

  // 检查是否处于平台期
  const plateaus = isPlateaus(weightRecords);

  return (
    <div className="container mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-primary">数据仪表盘</h2>
      
      {/* 核心数据展示 */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic 
              title="当前体重" 
              value={userData.currentWeight} 
              suffix="kg" 
              prefix={<ArrowDownOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="目标体重" 
              value={userData.targetWeight} 
              suffix="kg" 
              prefix={<TargetOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="已减重" 
              value={weightLost} 
              suffix="kg" 
              prefix={<ArrowDownOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="剩余周期" 
              value={weeksRemaining} 
              suffix="周" 
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic 
              title="累计打卡" 
              value={totalCheckInDays} 
              suffix="天" 
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic 
              title="连续打卡" 
              value={consecutiveDays} 
              suffix="天" 
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Statistic 
              title="预计达成时间" 
              value={estimatedGoalDate} 
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* 进度可视化 */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col span={8}>
          <Card title="当日饮食完成率">
            <Progress percent={dietCompleted ? 100 : 0} status={dietCompleted ? 'success' : 'active'} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="当日运动完成率">
            <Progress percent={exerciseCompleted ? 100 : 0} status={exerciseCompleted ? 'success' : 'active'} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title="当日饮水完成率">
            <Progress percent={waterCompleted ? 100 : 0} status={waterCompleted ? 'success' : 'active'} />
          </Card>
        </Col>
      </Row>

      <Card title="体重变化进度" className="mb-6">
        <Progress 
          percent={Math.round((weightLost / (userData.initialWeight - userData.targetWeight)) * 100)} 
          status="active" 
          format={percent => `${percent}%`}
        />
      </Card>

      {/* 核心提醒区 */}
      <Card title="核心提醒" className="mb-6">
        <div className="space-y-4">
          {isMetabolicRefreshDay(currentDate) && (
            <Alert 
              message="今日是代谢刷新日" 
              description="请使用代谢刷新日饮食模板，适当增加热量摄入" 
              type="info" 
              showIcon 
            />
          )}
          
          {plateaus && (
            <Alert 
              message="平台期预警" 
              description="连续2周体重无明显变化，建议调整饮食和运动计划" 
              type="warning" 
              showIcon 
            />
          )}
          
          {weeklyWeightLoss > 0.8 && (
            <Alert 
              message="减重速度过快" 
              description="每周减重超过0.8kg，可能影响健康，建议适当增加热量摄入" 
              type="warning" 
              showIcon 
            />
          )}
          
          {weeklyWeightLoss < 0.4 && weeklyWeightLoss > 0 && (
            <Alert 
              message="减重速度过慢" 
              description="每周减重不足0.4kg，建议调整饮食和运动计划" 
              type="info" 
              showIcon 
            />
          )}
          
          <div className="text-gray-600">
            <h4 className="font-medium mb-2">当日待办：</h4>
            <ul className="list-disc pl-5 space-y-1">
              {!dietCompleted && <li>完成饮食打卡</li>}
              {!exerciseCompleted && <li>完成运动打卡</li>}
              {!waterCompleted && <li>完成饮水打卡</li>}
              {!weightCompleted && <li>记录今日体重</li>}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;