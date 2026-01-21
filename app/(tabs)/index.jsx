// Home Screen with Theme Support + Weekly Progress + Custom Avatar
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import HabitCard from '../../components/HabitCard';
import ProgressBar from '../../components/ProgressBar';
import UserAvatar from '../../components/UserAvatar';
import WeeklyProgress from '../../components/WeeklyProgress';
import { getLeagueByPoints, getLevelInLeague, getProgressToNextLevel } from '../../constants/Leagues';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { isHabitScheduledOnDate } from '../../utils/frequency';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { 
    user, 
    habits, 
    logs,
    toggleHabitCompletion, 
    isHabitCompletedToday,
    getHabitStreak,
    getHabitProgress,
  } = useApp();
  const [refreshing, setRefreshing] = React.useState(false);

  const isHabitScheduledToday = (habit) => isHabitScheduledOnDate(habit, new Date());

  const points = user?.points || 0;
  const league = getLeagueByPoints(points);
  const level = getLevelInLeague(points);
  const progress = getProgressToNextLevel(points);

  const scheduledHabits = habits.filter(isHabitScheduledToday);
  const todayHabits = scheduledHabits.filter(h => !isHabitCompletedToday(h.id));
  const completedHabits = scheduledHabits.filter(h => isHabitCompletedToday(h.id));
  const orderedHabits = [...todayHabits, ...completedHabits];

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const handleToggle = async (habitId) => {
    await toggleHabitCompletion(habitId);
  };

  const handleHabitPress = (habitId) => {
    router.push(`/habit/${habitId}`);
  };

  const handleDatePress = (date) => {
    router.push('/history');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => router.push('/profile')}
        >
          <UserAvatar user={user} size={36} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.leagueButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => router.push('/leagues')}
        >
          <Text style={styles.leagueIcon}>{league.icon}</Text>
          <View style={styles.leagueInfo}>
            <Text style={[styles.leagueName, { color: colors.textPrimary }]}>{league.name} {level}</Text>
            <View style={styles.leagueProgress}>
              <ProgressBar progress={progress} height={4} color={league.color} />
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.pointsPill}>
          <Text style={[styles.pointsPillLabel, { color: colors.textSecondary }]}>Points</Text>
          <Text style={[styles.pointsPillValue, { color: colors.textPrimary }]}>{points}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Weekly Progress Component */}
        <WeeklyProgress 
          habits={habits}
          logs={logs}
          onDatePress={handleDatePress}
        />

        {/* Habits List */}
        <View style={styles.section}>
          {habits.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="add-circle-outline" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No habits yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>Tap the + button to create one</Text>
            </View>
          )}

          {habits.length > 0 && scheduledHabits.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No habits scheduled today</Text>
              <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>Enjoy the break or add a new one</Text>
            </View>
          )}

          {orderedHabits.map((habit) => {
            const { progress } = getHabitProgress(habit.id);
            const completed = isHabitCompletedToday(habit.id);
            return (
              <HabitCard
                key={habit.id}
                habit={habit}
                completed={completed}
                progress={progress}
                streak={getHabitStreak(habit.id)}
                onToggle={() => handleToggle(habit.id)}
                onPress={() => handleToggle(habit.id)}
                onLongPress={() => handleHabitPress(habit.id)}
              />
            );
          })}
        </View>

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
  profileButton: {
    padding: 4,
  },
  leagueButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  leagueIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  leagueInfo: {
    flex: 1,
  },
  leagueName: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  leagueProgress: {
    width: '100%',
  },
  pointsPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointsPillLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  pointsPillValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 30,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 4,
  },
});
