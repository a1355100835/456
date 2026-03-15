import { Exercise } from '../types';

// 标准运动数据
export const standardExercises: Exercise[] = [
  // 有氧运动
  {
    id: 'jogging',
    name: '20分钟慢跑',
    type: 'standard',
    duration: 20,
    caloriesBurned: 180,
  },
  {
    id: 'skipping',
    name: '20分钟无绳跳绳',
    type: 'standard',
    duration: 20,
    caloriesBurned: 220,
  },
  
  // 力量训练
  {
    id: 'squats',
    name: '深蹲',
    type: 'standard',
    duration: 5,
    caloriesBurned: 30,
    sets: 2,
    reps: 25,
  },
  {
    id: 'push-ups',
    name: '俯卧撑',
    type: 'standard',
    duration: 5,
    caloriesBurned: 25,
    sets: 2,
    reps: 20,
  },
  {
    id: 'reverse-crunches',
    name: '反向卷腹',
    type: 'standard',
    duration: 5,
    caloriesBurned: 20,
    sets: 2,
    reps: 25,
  },
  {
    id: 'russian-twists',
    name: '简易俄罗斯转体',
    type: 'standard',
    duration: 5,
    caloriesBurned: 15,
    sets: 2,
    reps: 20,
  },
];

export default standardExercises;