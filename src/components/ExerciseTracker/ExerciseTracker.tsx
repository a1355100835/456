import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Checkbox, Input, InputNumber, Alert, Modal, Table } from 'antd';
import { PlusOutlined, CheckOutlined, StopOutlined } from '@ant-design/icons';
import useLocalStorage from '../../hooks/useLocalStorage';
import useDate from '../../hooks/useDate';
import { Exercise, ExerciseRecord, CheckInRecord } from '../../types';
import standardExercises from '../../data/exercise';

const { TextArea } = Input;

const ExerciseTracker: React.FC = () => {
  const [exerciseRecords, setExerciseRecords] = useLocalStorage<ExerciseRecord[]>('exerciseRecords', []);
  const [checkInRecords, setCheckInRecords] = useLocalStorage<CheckInRecord[]>('checkInRecords', []);
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);
  const [customExercise, setCustomExercise] = useState({
    name: '',
    duration: 30,
    caloriesBurned: 100,
  });
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);

  const { currentDate } = useDate();

  // 检查当日是否已打卡
  const todayRecord = exerciseRecords.find(record => record.date === currentDate);
  const todayCheckIn = checkInRecords.find(record => record.date === currentDate);
  const isCheckedIn = todayCheckIn?.exercise || false;

  // 初始化当日数据
  useEffect(() => {
    if (todayRecord) {
      setSelectedExercises(todayRecord.exercises);
    } else {
      setSelectedExercises([]);
    }
  }, [currentDate, todayRecord]);

  // 计算总运动时间和消耗热量
  const totalDuration = selectedExercises.reduce((sum, exercise) => sum + exercise.duration, 0);
  const totalCaloriesBurned = selectedExercises.reduce((sum, exercise) => sum + exercise.caloriesBurned, 0);

  // 处理标准运动选择
  const handleStandardExerciseToggle = (exercise: Exercise) => {
    const existingIndex = selectedExercises.findIndex(item => item.id === exercise.id);
    if (existingIndex >= 0) {
      setSelectedExercises(selectedExercises.filter(item => item.id !== exercise.id));
    } else {
      setSelectedExercises([...selectedExercises, exercise]);
    }
  };

  // 处理自定义运动添加
  const handleAddCustomExercise = () => {
    if (customExercise.name.trim()) {
      const newExercise: Exercise = {
        id: `custom-${Date.now()}`,
        name: customExercise.name,
        type: 'custom',
        duration: customExercise.duration,
        caloriesBurned: customExercise.caloriesBurned,
      };
      setSelectedExercises([...selectedExercises, newExercise]);
      setShowCustomModal(false);
      setCustomExercise({
        name: '',
        duration: 30,
        caloriesBurned: 100,
      });
    }
  };

  // 处理自定义运动删除
  const handleRemoveExercise = (exerciseId: string) => {
    setSelectedExercises(selectedExercises.filter(item => item.id !== exerciseId));
  };

  // 提交运动打卡
  const handleSubmit = () => {
    const newExerciseRecord: ExerciseRecord = {
      date: currentDate,
      exercises: selectedExercises,
      totalDuration,
      totalCaloriesBurned,
    };

    // 更新运动记录
    const updatedExerciseRecords = exerciseRecords.filter(record => record.date !== currentDate);
    updatedExerciseRecords.push(newExerciseRecord);
    setExerciseRecords(updatedExerciseRecords);

    // 更新打卡记录
    const updatedCheckInRecords = checkInRecords.filter(record => record.date !== currentDate);
    updatedCheckInRecords.push({
      date: currentDate,
      diet: todayCheckIn?.diet || false,
      exercise: true,
      water: todayCheckIn?.water || false,
      weight: todayCheckIn?.weight || false,
    });
    setCheckInRecords(updatedCheckInRecords);

    Modal.success({ title: '打卡成功！' });
  };

  // 表格列定义
  const columns = [
    {
      title: '运动名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '时长（分钟）',
      dataIndex: 'duration',
      key: 'duration',
    },
    {
      title: '消耗热量（kcal）',
      dataIndex: 'caloriesBurned',
      key: 'caloriesBurned',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Exercise) => (
        <Button 
          danger 
          size="small" 
          icon={<StopOutlined />}
          onClick={() => handleRemoveExercise(record.id)}
        >
          删除
        </Button>
      ),
    },
  ];

  return (
    <div className="container mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-primary">运动打卡</h2>

      {/* 标准运动模板 */}
      <Card title="标准运动模板" className="mb-6">
        <p className="text-gray-600 mb-4">
          每日标准运动：20分钟慢跑/无绳跳绳二选一 + 2组力量训练
        </p>
        <Row gutter={[16, 16]}>
          {/* 有氧运动 */}
          <Col span={12}>
            <Card title="有氧运动（二选一）" className="mb-4">
              {standardExercises.filter(ex => ex.id === 'jogging' || ex.id === 'skipping').map(exercise => (
                <div key={exercise.id} className="mb-3">
                  <Checkbox 
                    checked={selectedExercises.some(item => item.id === exercise.id)}
                    onChange={() => handleStandardExerciseToggle(exercise)}
                  >
                    {exercise.name}
                  </Checkbox>
                  <p className="text-gray-600 text-sm ml-6">
                    预计消耗：{exercise.caloriesBurned} kcal
                  </p>
                </div>
              ))}
            </Card>
          </Col>

          {/* 力量训练 */}
          <Col span={12}>
            <Card title="力量训练（全部完成）" className="mb-4">
              {standardExercises.filter(ex => ex.id !== 'jogging' && ex.id !== 'skipping').map(exercise => (
                <div key={exercise.id} className="mb-3">
                  <Checkbox 
                    checked={selectedExercises.some(item => item.id === exercise.id)}
                    onChange={() => handleStandardExerciseToggle(exercise)}
                  >
                    {exercise.name}
                  </Checkbox>
                  <p className="text-gray-600 text-sm ml-6">
                    {exercise.sets}组 × {exercise.reps}次，预计消耗：{exercise.caloriesBurned} kcal
                  </p>
                </div>
              ))}
            </Card>
          </Col>
        </Row>
      </Card>

      {/* 自定义运动 */}
      <Card title="自定义运动" className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <p className="text-gray-600">添加其他运动</p>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setShowCustomModal(true)}
          >
            添加运动
          </Button>
        </div>

        {/* 已选运动列表 */}
        <Table 
          dataSource={selectedExercises} 
          columns={columns} 
          rowKey="id"
          pagination={false}
          className="mb-4"
        />

        {/* 运动统计 */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <div className="text-center">
                <p className="text-gray-600 mb-1">总运动时长</p>
                <p className="text-xl font-bold">{totalDuration} 分钟</p>
              </div>
            </Col>
            <Col span={12}>
              <div className="text-center">
                <p className="text-gray-600 mb-1">总消耗热量</p>
                <p className="text-xl font-bold">{totalCaloriesBurned} kcal</p>
              </div>
            </Col>
          </Row>
        </div>
      </Card>

      {/* 打卡按钮 */}
      <div className="text-center">
        <Button 
          type="primary" 
          size="large" 
          icon={<CheckOutlined />}
          onClick={handleSubmit}
          disabled={selectedExercises.length === 0 || isCheckedIn}
          className="px-8"
        >
          {isCheckedIn ? '已打卡' : '提交打卡'}
        </Button>
      </div>

      {/* 自定义运动弹窗 */}
      <Modal
        title="添加自定义运动"
        open={showCustomModal}
        onOk={handleAddCustomExercise}
        onCancel={() => setShowCustomModal(false)}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">运动名称</label>
            <Input 
              value={customExercise.name}
              onChange={(e) => setCustomExercise({ ...customExercise, name: e.target.value })}
              placeholder="例如：游泳、骑自行车等"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">运动时长（分钟）</label>
            <InputNumber 
              min={5} 
              max={180} 
              step={5}
              value={customExercise.duration}
              onChange={(value) => value && setCustomExercise({ ...customExercise, duration: value })}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">预计消耗热量（kcal）</label>
            <InputNumber 
              min={10} 
              max={1000} 
              step={10}
              value={customExercise.caloriesBurned}
              onChange={(value) => value && setCustomExercise({ ...customExercise, caloriesBurned: value })}
              className="w-full"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ExerciseTracker;