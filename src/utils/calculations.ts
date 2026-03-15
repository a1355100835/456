// 计算工具函数

// 计算BMI
export const calculateBMI = (height: number, weight: number): number => {
  const heightInMeters = height / 100;
  return Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10;
};

// 计算体脂率（简易公式）
export const calculateBodyFatPercentage = (gender: 'male' | 'female', weight: number, height: number): number => {
  const bmi = calculateBMI(height, weight);
  if (gender === 'male') {
    return Math.round((1.20 * bmi + 0.23 * 25 - 16.2) * 10) / 10; // 假设年龄25岁
  } else {
    return Math.round((1.20 * bmi + 0.23 * 25 - 5.4) * 10) / 10; // 假设年龄25岁
  }
};

// 计算基础代谢率（BMR）- Harris-Benedict公式
export const calculateBMR = (gender: 'male' | 'female', weight: number, height: number, age: number = 25): number => {
  if (gender === 'male') {
    return Math.round(88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age));
  } else {
    return Math.round(447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age));
  }
};

// 计算每日总消耗热量（TDEE）
export const calculateTDEE = (bmr: number, activityLevel: number = 1.2): number => {
  // activityLevel: 1.2= sedentary, 1.375= lightly active, 1.55= moderately active, 1.725= very active, 1.9= extra active
  return Math.round(bmr * activityLevel);
};

// 计算安全热量缺口
export const calculateSafeCalorieDeficit = (tdee: number): number => {
  const maxDeficit = 750;
  const minCalories = 1300; // 男性最低
  const targetCalories = tdee - maxDeficit;
  return Math.max(targetCalories, minCalories);
};

// 格式化数字，保留一位小数
export const formatNumber = (num: number): string => {
  return num.toFixed(1);
};

// 格式化日期为YYYY-MM-DD
export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// 获取当前日期
export const getCurrentDate = (): string => {
  return formatDate(new Date());
};