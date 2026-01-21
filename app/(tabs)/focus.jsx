// Focus Timer Screen - Compact No-Scroll Version
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useNavigation } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Vibration,
} from 'react-native';
import Timer from '../../components/Timer';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export default function FocusScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { habits, user, updateUserPoints, addHabitProgress, getHabitProgress } = useApp();
  const [selectedHabit, setSelectedHabit] = useState(null);
  const timerDuration = 25;
  const restDuration = 5;
  const [showHabitSelector, setShowHabitSelector] = useState(false);
  const [isRestMode, setIsRestMode] = useState(false);
  const [isTimerLocked, setIsTimerLocked] = useState(false);
  const [hideExtras, setHideExtras] = useState(false);
  const lockUiAnim = useRef(new Animated.Value(0)).current;

  // General habit option
  const generalHabit = useMemo(() => ({
    id: 'general',
    name: 'General',
    icon: '⚡',
    color: colors.primary,
  }), [colors.primary]);

  // Combine general with user habits
  const allHabits = [generalHabit, ...habits];

  useEffect(() => {
    if (!selectedHabit) {
      setSelectedHabit(generalHabit);
    }
  }, [generalHabit, selectedHabit]);

  useEffect(() => {
    if (isTimerLocked) {
      setShowHabitSelector(false);
      Animated.timing(lockUiAnim, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && isTimerLocked) {
          setHideExtras(true);
        }
      });
    } else {
      setHideExtras(false);
      Animated.timing(lockUiAnim, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [isTimerLocked, lockUiAnim]);

  useEffect(() => {
    const tabBarStyle = isTimerLocked
      ? { display: 'none' }
      : {
          backgroundColor: colors.tabBar,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: 8,
          paddingBottom: 8,
          height: 70,
        };

    navigation.setOptions({ tabBarStyle });
  }, [colors, isTimerLocked, navigation]);

  const handleTimerComplete = async (minutes, isRest) => {
    if (isRest) {
      // Rest completed - switch back to work mode
      setIsRestMode(false);
      return;
    }

    Vibration.vibrate([0, 500, 200, 500]);
    try {
      const permissions = await Notifications.getPermissionsAsync();
      if (permissions.status === 'granted') {
        await Notifications.presentNotificationAsync({
          title: 'Focus complete',
          body: 'Time is up. Great work!',
          sound: true,
        });
      }
    } catch (_error) {
      console.error('Timer notification error:', _error);
    }

    // Work session completed
    const pointsToAward = Math.floor(minutes / 25) * 5;
    if (pointsToAward > 0 && user) {
      await updateUserPoints(user.id, user.points + pointsToAward);
    }

    if (selectedHabit && selectedHabit.id !== 'general') {
      Alert.alert(
        'Complete Habit?',
        `Mark "${selectedHabit.name}" as completed?`,
        [
          { text: 'Not yet', style: 'cancel' },
          {
            text: 'Yes',
            onPress: async () => {
              const progressToAdd = convertToHabitUnit(minutes, selectedHabit.unit, false);
              if (progressToAdd <= 0) return;
              const result = await addHabitProgress(
                selectedHabit.id,
                progressToAdd,
                selectedHabit.goal
              );

              if (result?.wasCompleted) {
                Alert.alert(
                  '🎉 Habit Completed!',
                  `Great job! You've completed "${selectedHabit.name}" for today!`,
                  [{ text: 'Awesome!', style: 'default' }]
                );
              } else if (result) {
                Alert.alert(
                  '✅ Progress Updated',
                  `${selectedHabit.name}: ${result.newProgress}/${selectedHabit.goal} ${selectedHabit.unit}`,
                  [{ text: 'Keep Going!', style: 'default' }]
                );
              }
            },
          },
        ]
      );
    }

    // Automatically switch to rest mode
    setIsRestMode(true);
  };

  // Convert timer minutes to habit's unit
  const convertToHabitUnit = (minutes, unit, isPartial = false) => {
    switch (unit) {
      case 'hour': {
        const hours = minutes / 60;
        return isPartial ? Math.floor(hours) : Math.round(hours);
      }
      case 'min':
        return isPartial ? Math.floor(minutes) : Math.round(minutes);
      default:
        return 1;
    }
  };

  const getHabitDurationMinutes = () => {
    if (!selectedHabit || selectedHabit.id === 'general') return timerDuration;
    const { progress } = getHabitProgress(selectedHabit.id);
    const remainingGoal = Math.max(0, Number(selectedHabit.goal) - (Number(progress) || 0));
    if (selectedHabit.unit === 'min') {
      return Math.max(1, remainingGoal || Number(selectedHabit.goal) || timerDuration);
    }
    if (selectedHabit.unit === 'hour') {
      const remainingMinutes = remainingGoal * 60;
      const fallbackMinutes = (Number(selectedHabit.goal) || 1) * 60;
      return Math.max(1, remainingMinutes || fallbackMinutes);
    }
    return timerDuration;
  };

  const currentDuration = isRestMode ? restDuration : getHabitDurationMinutes();
  const currentTitle = isRestMode ? 'Rest Time' : (selectedHabit?.name || 'Focus Session');
  const extrasOpacity = lockUiAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const extrasTranslateY = lockUiAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 12],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {!hideExtras && (
        <Animated.View
          style={{ opacity: extrasOpacity, transform: [{ translateY: extrasTranslateY }] }}
          pointerEvents={isTimerLocked ? 'none' : 'auto'}
        >
          {/* Compact Header */}
          <View style={styles.header}>
            <View style={[styles.logo, { backgroundColor: colors.primary }]}>
              <Ionicons name="timer" size={18} color={colors.background} />
            </View>
            <Text style={[styles.appName, { color: colors.textPrimary }]}>Focus</Text>
          </View>

          {/* Mode Switcher - Compact */}
          <View style={styles.modeSwitcher}>
            <TouchableOpacity
              style={[
                styles.modeButton,
                { backgroundColor: colors.surface, borderColor: colors.border },
                !isRestMode && { backgroundColor: colors.primary, borderColor: colors.primary }
              ]}
              onPress={() => setIsRestMode(false)}
            >
              <Ionicons 
                name="fitness" 
                size={18} 
                color={!isRestMode ? colors.background : colors.textSecondary} 
              />
              <Text style={[
                styles.modeText,
                { color: colors.textSecondary },
                !isRestMode && { color: colors.background, fontWeight: '600' }
              ]}>
                Focus
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modeButton,
                { backgroundColor: colors.surface, borderColor: colors.border },
                isRestMode && { backgroundColor: colors.success, borderColor: colors.success }
              ]}
              onPress={() => setIsRestMode(true)}
            >
              <Ionicons 
                name="cafe" 
                size={18} 
                color={isRestMode ? colors.background : colors.textSecondary} 
              />
              <Text style={[
                styles.modeText,
                { color: colors.textSecondary },
                isRestMode && { color: colors.background, fontWeight: '600' }
              ]}>
                Rest
              </Text>
            </TouchableOpacity>
          </View>

          {/* Habit Selector - Only for Focus mode - More Compact */}
          {!isRestMode && (
            <TouchableOpacity
              style={[styles.habitSelector, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setShowHabitSelector(true)}
            >
              <Text style={styles.habitIcon}>{selectedHabit?.icon}</Text>
              <Text style={[styles.habitText, { color: colors.textPrimary }]}>
                {selectedHabit?.name}
              </Text>
              <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </Animated.View>
      )}

      {/* Timer Component - Slightly smaller */}
      <View style={styles.timerWrapper}>
        <Timer
          key={`${isRestMode ? 'rest' : 'focus'}-${currentDuration}`}
          initialMinutes={currentDuration}
          onComplete={(mins) => handleTimerComplete(mins, isRestMode)}
          onStop={(mins) => {
            if (isRestMode) return;
            if (!selectedHabit || selectedHabit.id === 'general') return;
            if (mins <= 0) return;
            const progressToAdd = convertToHabitUnit(mins, selectedHabit.unit, true);
            if (progressToAdd <= 0) return;
            addHabitProgress(selectedHabit.id, progressToAdd, selectedHabit.goal);
          }}
          habitName={currentTitle}
          allowEdit={true}
          isRestMode={isRestMode}
          compact={true}
          onLockChange={setIsTimerLocked}
        />
      </View>

      {/* Quick Tips - Very Compact */}
      {!hideExtras && (
        <Animated.View
          style={{ opacity: extrasOpacity, transform: [{ translateY: extrasTranslateY }] }}
          pointerEvents={isTimerLocked ? 'none' : 'auto'}
        >
          <View style={[styles.tipsRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.tip}>
              <Ionicons name="hand-left" size={16} color={colors.warning} />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>Tap time to edit</Text>
            </View>
            <View style={styles.tip}>
              <Ionicons name="trophy" size={16} color={colors.primary} />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>5pts / 25min</Text>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Habit Selector Modal */}
      <Modal
        visible={showHabitSelector}
        transparent
        animationType="slide"
        onRequestClose={() => setShowHabitSelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Select Habit</Text>
              <TouchableOpacity onPress={() => setShowHabitSelector(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalList}>
              {allHabits.map((habit) => (
                <TouchableOpacity
                  key={habit.id}
                  style={[
                    styles.modalItem,
                    { borderBottomColor: colors.border },
                    selectedHabit?.id === habit.id && { backgroundColor: colors.surfaceLight }
                  ]}
                  onPress={() => {
                    setSelectedHabit(habit);
                    setShowHabitSelector(false);
                  }}
                >
                  <Text style={styles.modalItemIcon}>{habit.icon}</Text>
                  <Text style={[styles.modalItemText, { color: colors.textPrimary }]}>
                    {habit.name}
                  </Text>
                  {selectedHabit?.id === habit.id && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
    paddingBottom: 12,
    gap: 8,
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 16,
    fontWeight: '700',
  },
  modeSwitcher: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  modeText: {
    fontSize: 14,
  },
  habitSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 20,
    marginBottom: 8,
    gap: 8,
  },
  habitIcon: {
    fontSize: 20,
  },
  habitText: {
    fontSize: 15,
    fontWeight: '500',
  },
  timerWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tipsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    borderWidth: 1,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tipText: {
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalList: {
    maxHeight: 400,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalItemIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  modalItemText: {
    flex: 1,
    fontSize: 16,
  },
});
