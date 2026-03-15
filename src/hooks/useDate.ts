import { useState, useEffect } from 'react';

// 日期处理钩子
export function useDate() {
  const [currentDate, setCurrentDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  // 检查是否为代谢刷新日（每2周的第14天）
  const isMetabolicRefreshDay = (date: string): boolean => {
    const startDate = new Date('2026-03-15'); // 假设开始日期
    const targetDate = new Date(date);
    const diffTime = Math.abs(targetDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays % 14 === 0;
  };

  // 计算两个日期之间的天数差
  const getDaysDifference = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // 格式化日期为中文格式
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // 获取本周开始和结束日期
  const getWeekRange = (date: string): { start: string; end: string } => {
    const targetDate = new Date(date);
    const day = targetDate.getDay();
    const diff = targetDate.getDate() - day + (day === 0 ? -6 : 1); // 调整到周一
    const start = new Date(targetDate.setDate(diff));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    };
  };

  // 获取本月开始和结束日期
  const getMonthRange = (date: string): { start: string; end: string } => {
    const targetDate = new Date(date);
    const start = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const end = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);
    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    };
  };

  // 更新当前日期
  useEffect(() => {
    const timer = setInterval(() => {
      const newDate = new Date().toISOString().split('T')[0];
      if (newDate !== currentDate) {
        setCurrentDate(newDate);
      }
    }, 60000); // 每分钟检查一次

    return () => clearInterval(timer);
  }, [currentDate]);

  return {
    currentDate,
    isMetabolicRefreshDay,
    getDaysDifference,
    formatDate,
    getWeekRange,
    getMonthRange,
  };
}

export default useDate;