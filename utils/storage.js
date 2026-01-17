// Storage utility using AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER: '@habits_user',
  HABITS: '@habits_list',
  LOGS: '@habits_logs',
  ONBOARDING: '@habits_onboarding',
  SETTINGS: '@habits_settings',
};

// User data
export const saveUser = async (userData) => {
  try {
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(userData));
    return true;
  } catch (error) {
    console.error('Error saving user:', error);
    return false;
  }
};

export const getUser = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.USER);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
};

// Habits
export const saveHabits = async (habits) => {
  try {
    await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
    return true;
  } catch (error) {
    console.error('Error saving habits:', error);
    return false;
  }
};

export const getHabits = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.HABITS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting habits:', error);
    return [];
  }
};

// Habit logs (daily completions)
export const saveLogs = async (logs) => {
  try {
    await AsyncStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
    return true;
  } catch (error) {
    console.error('Error saving logs:', error);
    return false;
  }
};

export const getLogs = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.LOGS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error getting logs:', error);
    return {};
  }
};

// Onboarding status
export const setOnboardingComplete = async (data) => {
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDING, JSON.stringify({ completed: true, ...data }));
    return true;
  } catch (error) {
    console.error('Error saving onboarding:', error);
    return false;
  }
};

export const getOnboardingStatus = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.ONBOARDING);
    return data ? JSON.parse(data) : { completed: false };
  } catch (error) {
    console.error('Error getting onboarding:', error);
    return { completed: false };
  }
};

// Settings
export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
};

export const getSettings = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? JSON.parse(data) : { theme: 'dark', notifications: true };
  } catch (error) {
    console.error('Error getting settings:', error);
    return { theme: 'dark', notifications: true };
  }
};

// Clear all data (for testing/logout)
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

export default {
  saveUser,
  getUser,
  saveHabits,
  getHabits,
  saveLogs,
  getLogs,
  setOnboardingComplete,
  getOnboardingStatus,
  saveSettings,
  getSettings,
  clearAllData,
};