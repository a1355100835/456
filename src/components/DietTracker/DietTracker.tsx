import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Checkbox, Table, Alert, Tabs, Tag, InputNumber, Modal } from 'antd';
import { PlusOutlined, MinusOutlined, CheckOutlined, WarningOutlined } from '@ant-design/icons';
import useLocalStorage from '../../hooks/useLocalStorage';
import useDate from '../../hooks/useDate';
import useCalculations from '../../hooks/useCalculations';
import { Food, DietRecord, CheckInRecord } from '../../types';
import foods from '../../data/foods';
import dietTemplates from '../../data/templates';

const { TabPane } = Tabs;

const DietTracker: React.FC = () => {
  const [userData] = useLocalStorage('userData', {
    height: 170,
    initialWeight: 79,
    currentWeight: 79,
    targetWeight: 60,
    gender: 'male',
    startDate: '2026-03-15',
  });

  const [dietRecords, setDietRecords] = useLocalStorage<DietRecord[]>('dietRecords', []);
  const [checkInRecords, setCheckInRecords] = useLocalStorage<CheckInRecord[]>('checkInRecords', []);
  const [selectedFoods, setSelectedFoods] = useState<Array<{ foodId: string; weight: number }>>([]);
  const [activeTab, setActiveTab] = useState('custom');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [showDetails, setShowDetails] = useState<boolean>(false);

  const { currentDate, isMetabolicRefreshDay } = useDate();
  const { 
    calculateDietNutrition, 
    calculateAntioxidantScore, 
    calculateMinimumCalories, 
    calculateProteinRequirement, 
    calculateFatRequirement 
  } = useCalculations();

  // 检查当日是否已打卡
  const todayRecord = dietRecords.find(record => record.date === currentDate);
  const todayCheckIn = checkInRecords.find(record => record.date === currentDate);
  const isCheckedIn = todayCheckIn?.diet || false;

  // 初始化当日数据
  useEffect(() => {
    if (todayRecord) {
      setSelectedFoods(todayRecord.foods);
    } else {
      setSelectedFoods([]);
    }
  }, [currentDate, todayRecord]);

  // 计算营养数据
  const nutrition = calculateDietNutrition(selectedFoods);
  const antioxidantScore = calculateAntioxidantScore(selectedFoods);
  const minimumCalories = calculateMinimumCalories(userData.gender);
  const proteinRequirement = calculateProteinRequirement(userData.currentWeight);
  const fatRequirement = calculateFatRequirement(userData.currentWeight);

  // 处理食材选择
  const handleFoodToggle = (food: Food) => {
    const existingIndex = selectedFoods.findIndex(item => item.foodId === food.id);
    if (existingIndex >= 0) {
      setSelectedFoods(selectedFoods.filter(item => item.foodId !== food.id));
    } else {
      setSelectedFoods([...selectedFoods, { foodId: food.id, weight: 100 }]);
    }
  };

  // 处理食材重量变化
  const handleWeightChange = (foodId: string, weight: number) => {
    setSelectedFoods(selectedFoods.map(item => 
      item.foodId === foodId ? { ...item, weight: Math.max(10, weight) } : item
    ));
  };

  // 应用饮食模板
  const handleApplyTemplate = (templateId: string) => {
    const template = dietTemplates.find(t => t.id === templateId);
    if (template) {
      setSelectedFoods(template.foods);
      setSelectedTemplate(templateId);
      setActiveTab('custom');
    }
  };

  // 提交饮食打卡
  const handleSubmit = () => {
    const newDietRecord: DietRecord = {
      date: currentDate,
      foods: selectedFoods,
      totalCalories: nutrition.totalCalories,
      totalProtein: nutrition.totalProtein,
      totalFat: nutrition.totalFat,
      totalCarbs: nutrition.totalCarbs,
      antioxidantScore,
      isMetabolicRefreshDay: isMetabolicRefreshDay(currentDate),
    };

    // 更新饮食记录
    const updatedDietRecords = dietRecords.filter(record => record.date !== currentDate);
    updatedDietRecords.push(newDietRecord);
    setDietRecords(updatedDietRecords);

    // 更新打卡记录
    const updatedCheckInRecords = checkInRecords.filter(record => record.date !== currentDate);
    updatedCheckInRecords.push({
      date: currentDate,
      diet: true,
      exercise: todayCheckIn?.exercise || false,
      water: todayCheckIn?.water || false,
      weight: todayCheckIn?.weight || false,
    });
    setCheckInRecords(updatedCheckInRecords);

    Modal.success({ title: '打卡成功！' });
  };

  // 分类食材
  const proteinFoods = foods.filter(food => food.category === 'protein');
  const carbsFoods = foods.filter(food => food.category === 'carbs');
  const vegetableFoods = foods.filter(food => food.category === 'vegetable');
  const rawFoods = foods.filter(food => food.category === 'raw');

  // 验证饮食是否合规
  const isCaloriesValid = nutrition.totalCalories >= minimumCalories;
  const isProteinValid = nutrition.totalProtein >= proteinRequirement;
  const isFatValid = nutrition.totalFat >= fatRequirement;
  const isVegetableValid = nutrition.vegetableWeight >= 600;
  const isDietValid = isCaloriesValid && isProteinValid && isFatValid && isVegetableValid;

  return (
    <div className="container mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-primary">饮食打卡</h2>

      {/* 饮食模板选择 */}
      <Card title="饮食模板" className="mb-6">
        <Row gutter={[16, 16]}>
          {dietTemplates.map(template => (
            <Col span={8} key={template.id}>
              <Card 
                bordered={selectedTemplate === template.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleApplyTemplate(template.id)}
              >
                <h3 className="font-medium mb-2">{template.name}</h3>
                <p className="text-gray-600 mb-2">热量：{template.calories}大卡</p>
                <Button type="primary" size="small" block>
                  应用模板
                </Button>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 自定义饮食打卡 */}
      <Card title="自定义饮食" className="mb-6">
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="优质蛋白" key="protein">
            <Row gutter={[16, 16]}>
              {proteinFoods.map(food => (
                <Col span={8} key={food.id}>
                  <Card 
                    bordered={selectedFoods.some(item => item.foodId === food.id)}
                    className="hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <Checkbox 
                        checked={selectedFoods.some(item => item.foodId === food.id)}
                        onChange={() => handleFoodToggle(food)}
                      >
                        {food.name}
                      </Checkbox>
                      <Tag color="blue">{food.antioxidant}</Tag>
                    </div>
                    <p className="text-gray-600 text-sm mb-1">热量：{food.calories}kcal/100g</p>
                    <p className="text-gray-600 text-sm mb-1">蛋白质：{food.protein}g/100g</p>
                    <p className="text-gray-600 text-sm mb-3">烹饪：{food.cooking}</p>
                    {selectedFoods.some(item => item.foodId === food.id) && (
                      <div className="flex items-center">
                        <Button 
                          icon={<MinusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight - 10);
                          }}
                        />
                        <InputNumber 
                          min={10} 
                          step={10} 
                          value={selectedFoods.find(item => item.foodId === food.id)?.weight}
                          onChange={(value) => value && handleWeightChange(food.id, value)}
                          className="mx-2 w-20"
                        />
                        <Button 
                          icon={<PlusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight + 10);
                          }}
                        />
                        <span className="ml-2 text-sm">g</span>
                      </div>
                    )}
                  </Card>
                </Col>
              ))}
            </Row>
          </TabPane>
          
          <TabPane tab="低升糖复合碳水" key="carbs">
            <Row gutter={[16, 16]}>
              {carbsFoods.map(food => (
                <Col span={8} key={food.id}>
                  <Card 
                    bordered={selectedFoods.some(item => item.foodId === food.id)}
                    className="hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <Checkbox 
                        checked={selectedFoods.some(item => item.foodId === food.id)}
                        onChange={() => handleFoodToggle(food)}
                      >
                        {food.name}
                      </Checkbox>
                      <Tag color="green">{food.antioxidant}</Tag>
                    </div>
                    <p className="text-gray-600 text-sm mb-1">热量：{food.calories}kcal/100g</p>
                    <p className="text-gray-600 text-sm mb-1">碳水：{food.carbs}g/100g</p>
                    <p className="text-gray-600 text-sm mb-3">烹饪：{food.cooking}</p>
                    {selectedFoods.some(item => item.foodId === food.id) && (
                      <div className="flex items-center">
                        <Button 
                          icon={<MinusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight - 10);
                          }}
                        />
                        <InputNumber 
                          min={10} 
                          step={10} 
                          value={selectedFoods.find(item => item.foodId === food.id)?.weight}
                          onChange={(value) => value && handleWeightChange(food.id, value)}
                          className="mx-2 w-20"
                        />
                        <Button 
                          icon={<PlusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight + 10);
                          }}
                        />
                        <span className="ml-2 text-sm">g</span>
                      </div>
                    )}
                  </Card>
                </Col>
              ))}
            </Row>
          </TabPane>
          
          <TabPane tab="高抗氧化蔬菜" key="vegetable">
            <Row gutter={[16, 16]}>
              {vegetableFoods.map(food => (
                <Col span={8} key={food.id}>
                  <Card 
                    bordered={selectedFoods.some(item => item.foodId === food.id)}
                    className="hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <Checkbox 
                        checked={selectedFoods.some(item => item.foodId === food.id)}
                        onChange={() => handleFoodToggle(food)}
                      >
                        {food.name}
                      </Checkbox>
                      <Tag color="red">{food.antioxidant}</Tag>
                    </div>
                    <p className="text-gray-600 text-sm mb-1">热量：{food.calories}kcal/100g</p>
                    <p className="text-gray-600 text-sm mb-1">纤维：丰富</p>
                    <p className="text-gray-600 text-sm mb-3">烹饪：{food.cooking}</p>
                    {selectedFoods.some(item => item.foodId === food.id) && (
                      <div className="flex items-center">
                        <Button 
                          icon={<MinusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight - 50);
                          }}
                        />
                        <InputNumber 
                          min={50} 
                          step={50} 
                          value={selectedFoods.find(item => item.foodId === food.id)?.weight}
                          onChange={(value) => value && handleWeightChange(food.id, value)}
                          className="mx-2 w-20"
                        />
                        <Button 
                          icon={<PlusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight + 50);
                          }}
                        />
                        <span className="ml-2 text-sm">g</span>
                      </div>
                    )}
                  </Card>
                </Col>
              ))}
            </Row>
          </TabPane>
          
          <TabPane tab="固定生食食材" key="raw">
            <Row gutter={[16, 16]}>
              {rawFoods.map(food => (
                <Col span={8} key={food.id}>
                  <Card 
                    bordered={selectedFoods.some(item => item.foodId === food.id)}
                    className="hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <Checkbox 
                        checked={selectedFoods.some(item => item.foodId === food.id)}
                        onChange={() => handleFoodToggle(food)}
                      >
                        {food.name}
                      </Checkbox>
                      <Tag color="purple">{food.antioxidant}</Tag>
                    </div>
                    <p className="text-gray-600 text-sm mb-1">热量：{food.calories}kcal/100g</p>
                    <p className="text-gray-600 text-sm mb-3">烹饪：{food.cooking}</p>
                    {selectedFoods.some(item => item.foodId === food.id) && (
                      <div className="flex items-center">
                        <Button 
                          icon={<MinusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight - 10);
                          }}
                        />
                        <InputNumber 
                          min={10} 
                          step={10} 
                          value={selectedFoods.find(item => item.foodId === food.id)?.weight}
                          onChange={(value) => value && handleWeightChange(food.id, value)}
                          className="mx-2 w-20"
                        />
                        <Button 
                          icon={<PlusOutlined />} 
                          size="small"
                          onClick={() => {
                            const item = selectedFoods.find(i => i.foodId === food.id);
                            if (item) handleWeightChange(food.id, item.weight + 10);
                          }}
                        />
                        <span className="ml-2 text-sm">g</span>
                      </div>
                    )}
                  </Card>
                </Col>
              ))}
            </Row>
          </TabPane>
        </Tabs>
      </Card>

      {/* 营养分析 */}
      <Card title="营养分析" className="mb-6">
        <Row gutter={[16, 16]}>
          <Col span={6}>
            <div className="text-center">
              <p className="text-gray-600 mb-1">总热量</p>
              <p className="text-xl font-bold">{nutrition.totalCalories} kcal</p>
              <p className={`text-sm ${isCaloriesValid ? 'text-green-500' : 'text-red-500'}`}>
                {isCaloriesValid ? '✓ 达标' : `✗ 需${minimumCalories}kcal`}
              </p>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <p className="text-gray-600 mb-1">蛋白质</p>
              <p className="text-xl font-bold">{nutrition.totalProtein} g</p>
              <p className={`text-sm ${isProteinValid ? 'text-green-500' : 'text-red-500'}`}>
                {isProteinValid ? '✓ 达标' : `✗ 需${proteinRequirement.toFixed(1)}g`}
              </p>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <p className="text-gray-600 mb-1">脂肪</p>
              <p className="text-xl font-bold">{nutrition.totalFat} g</p>
              <p className={`text-sm ${isFatValid ? 'text-green-500' : 'text-red-500'}`}>
                {isFatValid ? '✓ 达标' : `✗ 需${fatRequirement.toFixed(1)}g`}
              </p>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <p className="text-gray-600 mb-1">蔬菜</p>
              <p className="text-xl font-bold">{nutrition.vegetableWeight} g</p>
              <p className={`text-sm ${isVegetableValid ? 'text-green-500' : 'text-red-500'}`}>
                {isVegetableValid ? '✓ 达标' : '✗ 需600g'}
              </p>
            </div>
          </Col>
        </Row>
        
        <div className="mt-4">
          <p className="text-gray-600 mb-2">抗氧化评分</p>
          <div className="flex items-center">
            <div className="w-full bg-gray-200 rounded-full h-4 mr-4">
              <div 
                className="bg-primary h-4 rounded-full" 
                style={{ width: `${antioxidantScore}%` }}
              ></div>
            </div>
            <span className="font-medium">{antioxidantScore}/100</span>
          </div>
          {antioxidantScore < 60 && (
            <p className="text-sm text-yellow-500 mt-2">
              建议增加高抗氧化蔬菜的摄入，如菠菜、西兰花等
            </p>
          )}
        </div>
      </Card>

      {/* 饮食合规性检查 */}
      {!isDietValid && (
        <Alert 
          message="饮食不合规" 
          description="请调整食材摄入，确保满足营养安全红线" 
          type="warning" 
          showIcon 
          className="mb-6"
        />
      )}

      {/* 打卡按钮 */}
      <div className="text-center">
        <Button 
          type="primary" 
          size="large" 
          icon={<CheckOutlined />}
          onClick={handleSubmit}
          disabled={!isDietValid || isCheckedIn}
          className="px-8"
        >
          {isCheckedIn ? '已打卡' : '提交打卡'}
        </Button>
      </div>
    </div>
  );
};

export default DietTracker;