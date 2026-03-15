// 用户数据类型
export interface UserData {
  height: number; // 身高（cm）
  initialWeight: number; // 初始体重（kg）
  currentWeight: number; // 当前体重（kg）
  targetWeight: number; // 目标体重（kg）
  gender: 'male' | 'female'; // 性别
  startDate: string; // 开始日期
}

// 食材类型
export interface Food {
  id: string;
  name: string;
  category: 'protein' | 'carbs' | 'vegetable' | 'raw'; // 分类：优质蛋白、低升糖复合碳水、高抗氧化蔬菜、固定生食
  calories: number; // 生重热量（kcal/100g）
  protein: number; // 蛋白质（g/100g）
  fat: number; // 脂肪（g/100g）
  carbs: number; // 碳水化合物（g/100g）
  antioxidant: string; // 抗氧化核心成分
  cooking: string; // 烹饪要求
  isRaw?: boolean; // 是否可生食
}

// 饮食记录类型
export interface DietRecord {
  date: string;
  foods: Array<{
    foodId: string;
    weight: number; // 食用重量（g）
  }>;
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  antioxidantScore: number;
  isMetabolicRefreshDay: boolean;
}

// 运动类型
export interface Exercise {
  id: string;
  name: string;
  type: 'standard' | 'custom'; // 标准运动或自定义运动
  duration: number; // 时长（分钟）
  caloriesBurned: number; // 消耗热量（kcal）
  sets?: number; // 组数（仅力量训练）
  reps?: number; // 次数（仅力量训练）
}

// 运动记录类型
export interface ExerciseRecord {
  date: string;
  exercises: Exercise[];
  totalDuration: number;
  totalCaloriesBurned: number;
}

// 体重记录类型
export interface WeightRecord {
  date: string;
  weight: number;
}

// 饮水记录类型
export interface WaterRecord {
  date: string;
  amount: number; // 饮水量（ml）
  times: Array<{
    time: string;
    amount: number;
  }>;
}

// 打卡记录类型
export interface CheckInRecord {
  date: string;
  diet: boolean;
  exercise: boolean;
  water: boolean;
  weight: boolean;
}

// 饮食模板类型
export interface DietTemplate {
  id: string;
  name: string;
  calories: number;
  foods: Array<{
    foodId: string;
    weight: number;
  }>;
}

// 应用设置类型
export interface Settings {
  waterGoal: number; // 每日饮水目标（ml）
  reminders: {
    diet: boolean;
    exercise: boolean;
    water: boolean;
    weight: boolean;
  };
}