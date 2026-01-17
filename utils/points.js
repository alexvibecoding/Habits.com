// Points & Streak Utilities for Habits.com

/**
 * Get today's date as YYYY-MM-DD string
 */
export const getTodayString = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Get a date string for X days ago
 */
export const getDateString = (daysAgo = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
};

/**
 * Calculate current streak for a habit
 * Streak = consecutive days completed ending today (or yesterday if today not done yet)
 * 
 * @param {Object} logs - { 'YYYY-MM-DD': { habitId: true/false } }
 * @param {string} habitId - The habit ID to check
 * @returns {number} Current streak count
 */
export const calculateStreak = (logs, habitId) => {
  if (!logs || !habitId) return 0;

  let streak = 0;
  const today = new Date();
  
  // Start checking from today
  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const dateString = checkDate.toISOString().split('T')[0];
    
    const completed = logs[dateString]?.[habitId];
    
    if (completed) {
      streak++;
    } else if (i === 0) {
      // Today not completed yet - that's okay, continue checking yesterday
      continue;
    } else {
      // Streak broken
      break;
    }
  }
  
  return streak;
};

/**
 * Calculate longest streak ever for a habit
 * 
 * @param {Object} logs - { 'YYYY-MM-DD': { habitId: true/false } }
 * @param {string} habitId - The habit ID to check
 * @returns {number} Longest streak count
 */
export const calculateLongestStreak = (logs, habitId) => {
  if (!logs || !habitId) return 0;

  // Get all dates and sort them
  const dates = Object.keys(logs)
    .filter(date => logs[date]?.[habitId])
    .sort();

  if (dates.length === 0) return 0;

  let longestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < dates.length; i++) {
    const prevDate = new Date(dates[i - 1]);
    const currDate = new Date(dates[i]);
    
    // Check if consecutive days
    const diffTime = currDate.getTime() - prevDate.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  return longestStreak;
};

/**
 * Calculate completion rate for a habit over X days
 * 
 * @param {Object} logs - { 'YYYY-MM-DD': { habitId: true/false } }
 * @param {string} habitId - The habit ID to check
 * @param {number} days - Number of days to look back
 * @returns {number} Completion rate as percentage (0-100)
 */
export const calculateCompletionRate = (logs, habitId, days = 7) => {
  if (!logs || !habitId || days <= 0) return 0;

  let completed = 0;
  let total = 0;
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const dateString = checkDate.toISOString().split('T')[0];

    // Only count days that have passed (not future)
    total++;
    
    if (logs[dateString]?.[habitId]) {
      completed++;
    }
  }

  return total > 0 ? (completed / total) * 100 : 0;
};

/**
 * Get completion data for chart/graph display
 * 
 * @param {Object} logs - { 'YYYY-MM-DD': { habitId: true/false } }
 * @param {string} habitId - The habit ID to check
 * @param {number} days - Number of days to look back
 * @returns {Array} Array of { date, completed, label }
 */
export const getCompletionChartData = (logs, habitId, days = 7) => {
  const data = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const dateString = checkDate.toISOString().split('T')[0];
    
    data.push({
      date: dateString,
      completed: logs[dateString]?.[habitId] ? 1 : 0,
      label: checkDate.toLocaleDateString('en-US', { weekday: 'short' }),
      day: checkDate.getDate(),
    });
  }

  return data;
};

/**
 * Calculate total completions for a habit
 * 
 * @param {Object} logs - { 'YYYY-MM-DD': { habitId: true/false } }
 * @param {string} habitId - The habit ID to check
 * @returns {number} Total number of completions
 */
export const getTotalCompletions = (logs, habitId) => {
  if (!logs || !habitId) return 0;

  return Object.values(logs).reduce((count, dayLogs) => {
    return count + (dayLogs[habitId] ? 1 : 0);
  }, 0);
};

/**
 * Check if all habits are completed for a given date
 * 
 * @param {Object} logs - { 'YYYY-MM-DD': { habitId: true/false } }
 * @param {Array} habits - Array of habit objects
 * @param {string} date - Date string YYYY-MM-DD
 * @returns {boolean} True if all habits completed
 */
export const areAllHabitsCompleted = (logs, habits, date) => {
  if (!logs || !habits || habits.length === 0) return false;
  
  const dayLogs = logs[date] || {};
  return habits.every(habit => dayLogs[habit.id]);
};

/**
 * Get stats summary for a habit
 * 
 * @param {Object} logs - { 'YYYY-MM-DD': { habitId: true/false } }
 * @param {string} habitId - The habit ID
 * @returns {Object} Stats object
 */
export const getHabitStats = (logs, habitId) => {
  return {
    currentStreak: calculateStreak(logs, habitId),
    longestStreak: calculateLongestStreak(logs, habitId),
    totalCompletions: getTotalCompletions(logs, habitId),
    last7Days: calculateCompletionRate(logs, habitId, 7),
    last30Days: calculateCompletionRate(logs, habitId, 30),
  };
};

export default {
  getTodayString,
  getDateString,
  calculateStreak,
  calculateLongestStreak,
  calculateCompletionRate,
  getCompletionChartData,
  getTotalCompletions,
  areAllHabitsCompleted,
  getHabitStats,
};