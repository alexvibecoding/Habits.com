// Focus Timer Screen - Compact No-Scroll Version
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Timer from '../../components/Timer';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export default function FocusScreen() {
  const { colors } = useTheme();
  const { habits, user, updateUserPoints, addHabitProgress } = useApp();
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [timerDuration, setTimerDuration] = useState(25);
  const [restDuration, setRestDuration] = useState(5);
  const [showHabitSelector, setShowHabitSelector] = useState(false);
  const [isRestMode, setIsRestMode] = useState(false);

  // General habit option
  const generalHabit = {
    id: 'general',
    name: 'General',
    icon: '⚡',
    color: colors.primary,
  };

  // Combine general with user habits
  const allHabits = [generalHabit, ...habits];

  useEffect(() => {
    if (!selectedHabit) {
      setSelectedHabit(generalHabit);
    }
  }, []);

  const handleTimerComplete = async (minutes, isRest) => {
    if (isRest) {
      // Rest completed - switch back to work mode
      setIsRestMode(false);
      return;
    }

    // Work session completed
    const pointsToAward = Math.floor(minutes / 25) * 5;
    if (pointsToAward > 0 && user) {
      await updateUserPoints(user.id, user.points + pointsToAward);
    }

    // Add progress to the selected habit (if not General)
    if (selectedHabit && selectedHabit.id !== 'general') {
      const progressToAdd = convertToHabitUnit(minutes, selectedHabit.unit);
      const result = await addHabitProgress(
        selectedHabit.id, 
        progressToAdd, 
        selectedHabit.goal
      );

      // Show completion message if habit was just completed
      if (result?.wasCompleted) {
        Alert.alert(
          '🎉 Habit Completed!',
          `Great job! You've completed "${selectedHabit.name}" for today!`,
          [{ text: 'Awesome!', style: 'default' }]
        );
      } else if (result) {
        // Show progress update
        Alert.alert(
          '✅ Progress Updated',
          `${selectedHabit.name}: ${result.newProgress}/${selectedHabit.goal} ${selectedHabit.unit}`,
          [{ text: 'Keep Going!', style: 'default' }]
        );
      }
    }

    // Automatically switch to rest mode
    setIsRestMode(true);
  };

  // Convert timer minutes to habit's unit
  const convertToHabitUnit = (minutes, unit) => {
    switch (unit) {
      case 'hour':
        return minutes / 60; // Convert minutes to hours
      case 'min':
        return minutes; // Already in minutes
      default:
        return 1; // For other units, just count as 1
    }
  };

  const currentDuration = isRestMode ? restDuration : timerDuration;
  const currentTitle = isRestMode ? 'Rest Time' : (selectedHabit?.name || 'Focus Session');

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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

      {/* Timer Component - Slightly smaller */}
      <View style={styles.timerWrapper}>
        <Timer
          key={`${isRestMode ? 'rest' : 'focus'}-${currentDuration}`}
          initialMinutes={currentDuration}
          onComplete={(mins) => handleTimerComplete(mins, isRestMode)}
          habitName={currentTitle}
          allowEdit={true}
          isRestMode={isRestMode}
          compact={true}
        />
      </View>

      {/* Quick Tips - Very Compact */}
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