// Stats Screen - View and Edit All Habits
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';

export default function StatsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { habits, getHabitStreak } = useApp();

  const handleEditHabit = (habitId) => {
    router.push(`/habit/${habitId}`);
  };

  const handleHabitPress = (habitId) => {
    router.push(`/habit/${habitId}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Stats - All Habits</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/newhabit')}>
          <Ionicons name="add-circle" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Habits Count */}
        <View style={styles.countSection}>
          <Text style={[styles.countText, { color: colors.textSecondary }]}>
            {habits.length} {habits.length === 1 ? 'Habit' : 'Habits'}
          </Text>
        </View>

        {/* Habits List */}
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="add-circle-outline" size={64} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No habits yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Tap the + button to create your first habit
            </Text>
          </View>
        ) : (
          <View style={styles.habitsList}>
            {habits.map((habit) => {
              const streak = getHabitStreak(habit.id);
              return (
                <TouchableOpacity
                  key={habit.id}
                  style={[styles.habitCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => handleHabitPress(habit.id)}
                  activeOpacity={0.7}
                >
                  {/* Left Section */}
                  <View style={styles.habitLeft}>
                    <View style={[styles.habitIconContainer, { backgroundColor: habit.color || colors.primary }]}>
                      <Text style={styles.habitIcon}>{habit.icon}</Text>
                    </View>
                    <View style={styles.habitInfo}>
                      <Text style={[styles.habitName, { color: colors.textPrimary }]}>{habit.name}</Text>
                      <Text style={[styles.habitGoal, { color: colors.textSecondary }]}>
                        {habit.goal} {habit.unit}
                      </Text>
                    </View>
                  </View>

                  {/* Right Section */}
                  <View style={styles.habitRight}>
                    <TouchableOpacity
                      style={[styles.editButton, { backgroundColor: colors.surfaceLighter }]}
                      onPress={() => handleEditHabit(habit.id)}
                    >
                      <Ionicons name="pencil" size={18} color={colors.textPrimary} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  countSection: {
    paddingVertical: 16,
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  habitsList: {
    paddingBottom: 30,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  habitLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  habitIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  habitIcon: {
    fontSize: 24,
  },
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  habitGoal: {
    fontSize: 13,
  },
  habitRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});