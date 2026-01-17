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

  const points = user?.points || 0;
  const league = getLeagueByPoints(points);
  const level = getLevelInLeague(points);
  const progress = getProgressToNextLevel(points);

  const todayHabits = habits.filter(h => !isHabitCompletedToday(h.id));
  const completedHabits = habits.filter(h => isHabitCompletedToday(h.id));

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
    // Optional: Navigate to a specific date view or show details
    console.log('Date pressed:', date);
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

        <View style={styles.logoContainer}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="checkmark" size={18} color={colors.background} />
          </View>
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

        {/* Today Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Today</Text>
            <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>{todayHabits.length} remaining</Text>
          </View>

          {todayHabits.length === 0 && completedHabits.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="add-circle-outline" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No habits yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>Tap the + button to create one</Text>
            </View>
          )}

          {todayHabits.length === 0 && completedHabits.length > 0 && (
            <View style={[styles.allDone, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={styles.allDoneEmoji}>🎉</Text>
              <Text style={[styles.allDoneText, { color: colors.success }]}>All done for today!</Text>
            </View>
          )}

          {todayHabits.map((habit) => {
            const { progress } = getHabitProgress(habit.id);
            return (
              <HabitCard
                key={habit.id}
                habit={habit}
                completed={false}
                progress={progress}
                streak={getHabitStreak(habit.id)}
                onToggle={() => handleToggle(habit.id)}
                onPress={() => handleHabitPress(habit.id)}
              />
            );
          })}
        </View>

        {/* Completed Section */}
        {completedHabits.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Completed</Text>
              <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>{completedHabits.length} done</Text>
            </View>

            {completedHabits.map((habit) => {
              const { progress } = getHabitProgress(habit.id);
              return (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  completed={true}
                  progress={progress}
                  streak={getHabitStreak(habit.id)}
                  onToggle={() => handleToggle(habit.id)}
                  onPress={() => handleHabitPress(habit.id)}
                />
              );
            })}
          </View>
        )}

        {/* Points Card */}
        <TouchableOpacity 
          style={[styles.pointsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => router.push('/leagues')}
        >
          <View style={styles.pointsLeft}>
            <Text style={[styles.pointsLabel, { color: colors.textSecondary }]}>Total Points</Text>
            <Text style={[styles.pointsValue, { color: colors.primary }]}>{points}</Text>
          </View>
          <View style={styles.pointsRight}>
            <Text style={[styles.leagueBadge, { color: colors.textPrimary }]}>{league.icon} {league.name}</Text>
            <Text style={[styles.levelBadge, { color: colors.textSecondary }]}>Level {level}</Text>
          </View>
        </TouchableOpacity>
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
  logoContainer: {
    padding: 4,
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  sectionCount: {
    fontSize: 14,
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
  allDone: {
    alignItems: 'center',
    paddingVertical: 30,
    borderRadius: 16,
    borderWidth: 1,
  },
  allDoneEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  allDoneText: {
    fontSize: 18,
    fontWeight: '600',
  },
  pointsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginHorizontal: 20,
  },
  pointsLeft: {},
  pointsLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  pointsValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  pointsRight: {
    alignItems: 'flex-end',
  },
  leagueBadge: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  levelBadge: {
    fontSize: 13,
  },
});