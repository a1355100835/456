import { DietTemplate } from '../types';

// 饮食模板数据
export const dietTemplates: DietTemplate[] = [
  // 1350大卡慢跑版
  {
    id: 'jogging-1350',
    name: '1350大卡慢跑版',
    calories: 1350,
    foods: [
      { foodId: 'chicken-breast', weight: 150 },
      { foodId: 'oats', weight: 50 },
      { foodId: 'spinach', weight: 200 },
      { foodId: 'broccoli', weight: 200 },
      { foodId: 'blueberries', weight: 100 },
      { foodId: 'walnuts', weight: 20 },
    ],
  },
  // 1450大卡跳绳版
  {
    id: 'skipping-1450',
    name: '1450大卡跳绳版',
    calories: 1450,
    foods: [
      { foodId: 'chicken-breast', weight: 180 },
      { foodId: 'quinoa', weight: 60 },
      { foodId: 'kale', weight: 200 },
      { foodId: 'bell-pepper', weight: 200 },
      { foodId: 'blueberries', weight: 120 },
      { foodId: 'walnuts', weight: 25 },
    ],
  },
  // 代谢刷新日版
  {
    id: 'metabolic-refresh',
    name: '代谢刷新日版',
    calories: 1600,
    foods: [
      { foodId: 'fish', weight: 200 },
      { foodId: 'sweet-potato', weight: 150 },
      { foodId: 'tomato', weight: 200 },
      { foodId: 'carrot', weight: 200 },
      { foodId: 'blueberries', weight: 150 },
      { foodId: 'walnuts', weight: 30 },
    ],
  },
];

export default dietTemplates;