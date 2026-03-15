import { Food, DietRecord, WeightRecord } from '../types';
import foods from '../data/foods';

// 计算相关钩子
export function useCalculations() {
  // 计算饮食记录的总热量和宏量营养素
  const calculateDietNutrition = (foodsConsumed: Array<{ foodId: string; weight: number }>) => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalFat = 0;
    let totalCarbs = 0;
    let vegetableWeight = 0;

    foodsConsumed.forEach(({ foodId, weight }) => {
      const food = foods.find(f => f.id === foodId);
      if (food) {
        const ratio = weight / 100;
        totalCalories += food.calories * ratio;
        totalProtein += food.protein * ratio;
        totalFat += food.fat * ratio;
        totalCarbs += food.carbs * ratio;
        
        if (food.category === 'vegetable') {
          vegetableWeight += weight;
        }
      }
    });

    return {
      totalCalories: Math.round(totalCalories),
      totalProtein: Math.round(totalProtein * 10) / 10,
      totalFat: Math.round(totalFat * 10) / 10,
      totalCarbs: Math.round(totalCarbs * 10) / 10,
      vegetableWeight,
    };
  };

  // 计算抗氧化评分
  const calculateAntioxidantScore = (foodsConsumed: Array<{ foodId: string; weight: number }>) => {
    let score = 0;
    
    foodsConsumed.forEach(({ foodId, weight }) => {
      const food = foods.find(f => f.id === foodId);
      if (food) {
        // 根据食材类型和重量计算抗氧化分数
        let foodScore = 0;
        switch (food.category) {
          case 'vegetable':
            foodScore = weight * 0.3; // 蔬菜抗氧化分数最高
            break;
          case 'raw':
            foodScore = weight * 0.25; // 生食食材（蓝莓、核桃仁）次之
            break;
          case 'protein':
            foodScore = weight * 0.1; // 蛋白质食材较低
            break;
          case 'carbs':
            foodScore = weight * 0.05; // 碳水化合物食材最低
            break;
        }
        score += foodScore;
      }
    });

    // 将分数转换为0-100的范围
    const normalizedScore = Math.min(Math.round(score / 3), 100);
    return normalizedScore;
  };

  // 计算每日所需最低热量
  const calculateMinimumCalories = (gender: 'male' | 'female') => {
    return gender === 'male' ? 1300 : 1200;
  };

  // 计算每日蛋白质需求
  const calculateProteinRequirement = (weight: number) => {
    return weight * 2.2; // 2.2g/kg体重
  };

  // 计算每日脂肪需求
  const calculateFatRequirement = (weight: number) => {
    return weight * 0.8; // 0.8g/kg体重
  };

  // 计算体重变化趋势
  const calculateWeightTrend = (weightRecords: WeightRecord[]) => {
    if (weightRecords.length < 2) return 0;
    
    // 按日期排序
    const sortedRecords = [...weightRecords].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    const firstWeight = sortedRecords[0].weight;
    const lastWeight = sortedRecords[sortedRecords.length - 1].weight;
    return lastWeight - firstWeight;
  };

  // 计算周减重速度
  const calculateWeeklyWeightLoss = (weightRecords: WeightRecord[]) => {
    if (weightRecords.length < 7) return 0;
    
    // 按日期排序
    const sortedRecords = [...weightRecords].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    const weekAgoIndex = Math.max(0, sortedRecords.length - 7);
    const weekAgoWeight = sortedRecords[weekAgoIndex].weight;
    const currentWeight = sortedRecords[sortedRecords.length - 1].weight;
    
    return weekAgoWeight - currentWeight;
  };

  // 计算预计达成目标时间
  const calculateEstimatedGoalDate = (currentWeight: number, targetWeight: number, weeklyLossRate: number) => {
    if (weeklyLossRate <= 0) return '无法预估';
    
    const weightToLose = currentWeight - targetWeight;
    const weeksNeeded = Math.ceil(weightToLose / weeklyLossRate);
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + weeksNeeded * 7);
    
    return targetDate.toISOString().split('T')[0];
  };

  // 检查是否处于平台期
  const isPlateaus = (weightRecords: WeightRecord[]) => {
    if (weightRecords.length < 14) return false;
    
    // 按日期排序
    const sortedRecords = [...weightRecords].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    // 取最近14天的体重
    const recentRecords = sortedRecords.slice(-14);
    const weights = recentRecords.map(record => record.weight);
    const maxWeight = Math.max(...weights);
    const minWeight = Math.min(...weights);
    
    // 如果14天内体重变化小于0.5kg，认为处于平台期
    return maxWeight - minWeight < 0.5;
  };

  return {
    calculateDietNutrition,
    calculateAntioxidantScore,
    calculateMinimumCalories,
    calculateProteinRequirement,
    calculateFatRequirement,
    calculateWeightTrend,
    calculateWeeklyWeightLoss,
    calculateEstimatedGoalDate,
    isPlateaus,
  };
}

export default useCalculations;