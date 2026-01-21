// Database Functions - Fixed Version with Better Error Handling
import { supabase } from './supabase';

// ========== USER FUNCTIONS ==========

export const createUser = async (userId, email, name) => {
  const { data, error } = await supabase
    .from('users')
    .insert({
      id: userId,
      email,
      name,
      points: 0,
      avatar_type: 'icon',
      avatar_value: '😊',
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getUser = async (userId) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();  // ← CHANGED: Returns null instead of throwing error
  
  if (error) throw error;
  return data;  // Returns null if not found
};

export const updateUser = async (userId, updates) => {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updateUserPoints = async (userId, points) => {
  const { data, error } = await supabase
    .from('users')
    .update({ points })
    .eq('id', userId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const completeUserOnboarding = async (userId, onboardingData) => {
  const { data, error } = await supabase
    .from('users')
    .update({
      name: onboardingData.name,
      onboarding_complete: true,
      goal: onboardingData.goal,
      experience: onboardingData.experience,
      daily_time: onboardingData.dailyTime,
      reminder_time: onboardingData.reminderTime,
    })
    .eq('id', userId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

// ========== HABIT FUNCTIONS ==========

export const createHabit = async (userId, habitData) => {
  const { data, error } = await supabase
    .from('habits')
    .insert({
      user_id: userId,
      name: habitData.name,
      icon: habitData.icon,
      unit: habitData.unit,
      goal: habitData.goal,
      color: habitData.color,
      frequency: habitData.frequency || 'daily',
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const getUserHabits = async (userId) => {
  const { data, error } = await supabase
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

export const updateHabit = async (habitId, updates) => {
  const { data, error } = await supabase
    .from('habits')
    .update(updates)
    .eq('id', habitId)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const deleteHabit = async (habitId) => {
  // First delete all logs for this habit
  await supabase
    .from('habit_logs')
    .delete()
    .eq('habit_id', habitId);
  
  // Then delete the habit
  const { error } = await supabase
    .from('habits')
    .delete()
    .eq('id', habitId);
  
  if (error) throw error;
};

// ========== HABIT LOG FUNCTIONS ==========

export const getUserHabitLogs = async (userId) => {
  const { data, error } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('user_id', userId);
  
  if (error) throw error;
  return data || [];
};

export const toggleHabitCompletion = async (userId, habitId, date, currentlyCompleted, progressValue = 0) => {
  if (currentlyCompleted) {
    // Mark as not completed but keep progress
    const { error } = await supabase
      .from('habit_logs')
      .update({
        completed: false,
        progress: progressValue,
      })
      .eq('user_id', userId)
      .eq('habit_id', habitId)
      .eq('date', date);
    
    if (error) throw error;
    return null;
  } else {
    // Upsert the log (preserve progress)
    const { data, error } = await supabase
      .from('habit_logs')
      .upsert({
        user_id: userId,
        habit_id: habitId,
        date: date,
        completed: true,
        progress: progressValue,
      }, {
        onConflict: 'user_id,habit_id,date',
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
};

export const updateHabitProgress = async (userId, habitId, date, progressValue) => {
  const { data, error } = await supabase
    .from('habit_logs')
    .upsert({
      user_id: userId,
      habit_id: habitId,
      date: date,
      progress: progressValue,
      completed: false,
    }, {
      onConflict: 'user_id,habit_id,date',
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const addHabitProgress = async (userId, habitId, date, progressToAdd, goalValue) => {
  // Get existing progress
  const { data: existing } = await supabase
    .from('habit_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('habit_id', habitId)
    .eq('date', date)
    .maybeSingle();  // ← CHANGED: Use maybeSingle

  const currentProgress = existing?.progress || 0;
  const newProgress = currentProgress + progressToAdd;
  const isComplete = newProgress >= goalValue;

  // Update or insert
  const { data, error } = await supabase
    .from('habit_logs')
    .upsert({
      user_id: userId,
      habit_id: habitId,
      date: date,
      progress: newProgress,
      completed: isComplete,
    }, {
      onConflict: 'user_id,habit_id,date',
    })
    .select()
    .single();
  
  if (error) throw error;
  return { data, wasCompleted: isComplete && !existing?.completed, newProgress };
};

export const getHabitProgress = async (userId, habitId, date) => {
  const { data, error } = await supabase
    .from('habit_logs')
    .select('progress, completed')
    .eq('user_id', userId)
    .eq('habit_id', habitId)
    .eq('date', date)
    .maybeSingle();  // ← CHANGED: Use maybeSingle
  
  if (error && error.code !== 'PGRST116') throw error;
  return data?.progress || 0;
};

// ========== DEFAULT EXPORT ==========

export default {
  // User functions
  createUser,
  getUser,
  updateUser,
  updateUserPoints,
  completeUserOnboarding,
  
  // Habit functions
  createHabit,
  getUserHabits,
  updateHabit,
  deleteHabit,
  
  // Habit log functions
  getUserHabitLogs,
  toggleHabitCompletion,
  updateHabitProgress,
  addHabitProgress,
  getHabitProgress,
};
