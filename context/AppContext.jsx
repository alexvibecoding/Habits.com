// App Context - Supabase implementation
import { createContext, useContext, useEffect, useState } from 'react';
import { Vibration } from 'react-native';
import db from '../lib/database';
import { getTodayString } from '../lib/points';
import { supabase } from '../lib/supabase';
import { getTotalLevel } from '../constants/Leagues';
import { isHabitScheduledOnDate } from '../utils/frequency';

// Points Configuration
export const PointsConfig = {
  completeHabit: 10,
  perfectDay: 50,
  weekStreak: 100,
};

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  // Initialize auth state
  useEffect(() => {
    checkAuth();

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserData(session.user.id);
        } else if (event === 'SIGNED_OUT') {
          clearUserData();
        }
      }
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        await loadUserData(session.user.id);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsLoading(false);
    }
  };

  const loadUserData = async (userId) => {
    try {
      setIsLoading(true);

      // Load user
      let userData = await db.getUser(userId);

      // If user doesn't exist in users table, create them
      if (!userData) {
        console.log('User profile not found, creating...');
        const { data: { user: authUser } } = await supabase.auth.getUser();

        if (authUser) {
          userData = await db.createUser(
            authUser.id,
            authUser.email || '',
            authUser.email?.split('@')[0] || 'User'
          );
          console.log('User profile created:', userData);
        }
      }

      if (!userData) {
        throw new Error('Could not load or create user profile');
      }

      setUser(userData);
      setIsAuthenticated(true);
      setOnboardingComplete(userData?.onboarding_complete || false);

      // Load habits
      const habitsData = await db.getUserHabits(userId);
      setHabits(habitsData);

      // Load logs
      const logsData = await db.getUserHabitLogs(userId);
      const logsMap = {};
      logsData.forEach(log => {
        if (!logsMap[log.date]) {
          logsMap[log.date] = {};
        }
        logsMap[log.date][log.habit_id] = {
          completed: log.completed,
          progress: log.progress || 0,
        };
      });
      setLogs(logsMap);

    } catch (error) {
      console.error('Load user data error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearUserData = () => {
    setUser(null);
    setHabits([]);
    setLogs({});
    setIsAuthenticated(false);
    setOnboardingComplete(false);
    setIsLoading(false);
  };

  // ========== AUTH FUNCTIONS ==========

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  };

  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    
    if (error) throw error;

    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error && error.name !== 'AuthSessionMissingError') {
      throw error;
    }
    clearUserData();
  };

  const completeOnboarding = async (onboardingData) => {
    if (!user) throw new Error('No user found');

    const updatedUser = await db.completeUserOnboarding(user.id, onboardingData);
    setUser(updatedUser);
    setOnboardingComplete(true);
    return updatedUser;
  };

  // ========== USER FUNCTIONS ==========

  const updateUser = async (updates) => {
    if (!user) throw new Error('No user found');

    const updatedUser = await db.updateUser(user.id, updates);
    setUser(updatedUser);
    return updatedUser;
  };

  const updateUserPoints = async (userId, newPoints) => {
    const previousPoints = user?.points || 0;
    const previousLevel = getTotalLevel(previousPoints);
    const updatedUser = await db.updateUserPoints(userId, newPoints);
    setUser(updatedUser);
    const nextLevel = getTotalLevel(updatedUser?.points || newPoints);
    if (nextLevel > previousLevel) {
      Vibration.vibrate([0, 120, 60, 120]);
    }
    return updatedUser;
  };

  const addPoints = async (pointsToAdd) => {
    if (!user) return;
    const newPoints = user.points + pointsToAdd;
    await updateUserPoints(user.id, newPoints);
  };

  const subtractPoints = async (pointsToSubtract) => {
    if (!user) return;
    const newPoints = Math.max(0, user.points - pointsToSubtract);
    await updateUserPoints(user.id, newPoints);
  };

  // ========== HABIT FUNCTIONS ==========

  const addHabit = async (habitData, userId = null) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) throw new Error('No user found');

    const newHabit = await db.createHabit(targetUserId, habitData);
    setHabits(prev => [...prev, newHabit]);
    return newHabit;
  };

  const updateHabit = async (habitId, updates) => {
    const updatedHabit = await db.updateHabit(habitId, updates);
    setHabits(prev => prev.map(h => h.id === habitId ? updatedHabit : h));
    return updatedHabit;
  };

  const deleteHabit = async (habitId) => {
    await db.deleteHabit(habitId);
    setHabits(prev => prev.filter(h => h.id !== habitId));

    // Remove from logs
    const newLogs = { ...logs };
    Object.keys(newLogs).forEach(date => {
      delete newLogs[date][habitId];
    });
    setLogs(newLogs);
  };

  // ========== HABIT LOG FUNCTIONS ==========

  const isHabitCompletedToday = (habitId) => {
    const today = getTodayString();
    return logs[today]?.[habitId]?.completed || false;
  };

  const toggleHabitCompletion = async (habitId) => {
    if (!user) return;

    const today = getTodayString();
    const currentlyCompleted = isHabitCompletedToday(habitId);
    const currentProgress = logs[today]?.[habitId]?.progress || 0;
    const habitGoal = habits.find((h) => h.id === habitId)?.goal || 0;
    const nextProgress = currentlyCompleted ? currentProgress : habitGoal;

    try {
      await db.toggleHabitCompletion(user.id, habitId, today, currentlyCompleted, nextProgress);

      // Update local state
      setLogs(prev => {
        const newLogs = { ...prev };
        if (!newLogs[today]) {
          newLogs[today] = {};
        }

        if (currentlyCompleted) {
          newLogs[today][habitId] = {
            completed: false,
            progress: currentProgress,
          };
          subtractPoints(PointsConfig.completeHabit);
        } else {
          newLogs[today][habitId] = {
            completed: true,
            progress: nextProgress,
          };

          // Award points
          addPoints(PointsConfig.completeHabit);
          Vibration.vibrate(40);
        }

        return newLogs;
      });
    } catch (error) {
      console.error('Error toggling habit:', error);
      throw error;
    }
  };

  const addHabitProgress = async (habitId, progressValue, goalValue) => {
    if (!user) return null;

    const today = getTodayString();
    const currentProgress = logs[today]?.[habitId]?.progress || 0;
    const newProgress = currentProgress + progressValue;
    const isComplete = newProgress >= goalValue;

    try {
      const result = await db.addHabitProgress(user.id, habitId, today, progressValue, goalValue);

      setLogs(prev => ({
        ...prev,
        [today]: {
          ...prev[today],
          [habitId]: {
            progress: newProgress,
            completed: isComplete,
          },
        },
      }));

      // Award points if newly completed
      if (isComplete && !logs[today]?.[habitId]?.completed) {
        await addPoints(PointsConfig.completeHabit);
        Vibration.vibrate(40);
      }

      return {
        wasCompleted: result.wasCompleted,
        newProgress,
        remainingProgress: Math.max(0, goalValue - newProgress)
      };
    } catch (error) {
      console.error('Error adding habit progress:', error);
      return null;
    }
  };

  const getHabitProgress = (habitId, date = null) => {
    const checkDate = date || getTodayString();
    const log = logs[checkDate]?.[habitId];
    return {
      progress: log?.progress || 0,
      completed: log?.completed || false,
    };
  };

  const getHabitStreak = (habitId) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return 0;

    let streak = 0;
    const today = new Date();
    const todayString = getTodayString();

    for (let i = 0; i < 3660; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateString = checkDate.toISOString().split('T')[0];

      if (!isHabitScheduledOnDate(habit, checkDate)) {
        continue;
      }

      const completed = logs[dateString]?.[habitId]?.completed;

      if (completed) {
        streak++;
      } else if (dateString === todayString) {
        continue; // Today not completed yet - check previous scheduled day
      } else {
        break; // Streak broken
      }
    }

    return streak;
  };

  // Context value
  const value = {
    // State
    user,
    habits,
    logs,
    isLoading,
    isAuthenticated,
    onboardingComplete,

    // Auth functions
    signIn,
    signUp,
    signOut,
    completeOnboarding,

    // User functions
    updateUser,
    updateUserPoints,
    addPoints,

    // Habit functions
    addHabit,
    updateHabit,
    deleteHabit,

    // Habit log functions
    isHabitCompletedToday,
    toggleHabitCompletion,
    addHabitProgress,
    getHabitProgress,
    getHabitStreak,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
