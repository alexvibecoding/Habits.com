// WeeklyProgress Component - Shows weekly habit completion with circular progress
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';

const WeeklyProgress = ({ habits, logs, onDatePress }) => {
  const { colors } = useTheme();

  // Get array of last 7 days
  const getLast7Days = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      days.push(date);
    }
    
    return days;
  };

  // Calculate completion rate for a specific date
  const getCompletionRate = (date) => {
    const dateString = date.toISOString().split('T')[0];
    const dayLogs = logs[dateString] || {};
    
    if (habits.length === 0) return 0;
    
    const completedCount = habits.filter(habit => dayLogs[habit.id]?.completed).length;
    return completedCount / habits.length;
  };

  // Check if date is today
  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  // Format day of week (M, T, W, etc.)
  const formatDayOfWeek = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
  };

  // Format date number
  const formatDate = (date) => {
    return date.getDate();
  };

  const days = getLast7Days();
  const circleSize = 44;
  const strokeWidth = 2.5;
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.daysRow}>
        {days.map((date, index) => {
          const completionRate = getCompletionRate(date);
          const isTodayDate = isToday(date);
          const strokeDashoffset = circumference * (1 - completionRate);

          return (
            <TouchableOpacity
              key={index}
              style={styles.dayContainer}
              onPress={() => onDatePress && onDatePress(date)}
              activeOpacity={0.7}
            >
              {/* Day of week label */}
              <Text style={[
                styles.dayLabel,
                { color: colors.textSecondary },
                isTodayDate && { color: colors.primary, fontWeight: '700' }
              ]}>
                {formatDayOfWeek(date)}
              </Text>

              {/* Circular progress with date */}
              <View style={styles.circleContainer}>
                <Svg width={circleSize} height={circleSize}>
                  {/* Background circle */}
                  <Circle
                    cx={circleSize / 2}
                    cy={circleSize / 2}
                    r={radius}
                    stroke={colors.border}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                  />
                  
                  {/* Progress circle */}
                  {completionRate > 0 && (
                    <Circle
                      cx={circleSize / 2}
                      cy={circleSize / 2}
                      r={radius}
                      stroke={completionRate === 1 ? colors.success : colors.primary}
                      strokeWidth={strokeWidth}
                      fill="transparent"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      rotation="-90"
                      origin={`${circleSize / 2}, ${circleSize / 2}`}
                    />
                  )}
                </Svg>

                {/* Date number in center */}
                <View style={styles.dateNumber}>
                  <Text style={[
                    styles.dateText,
                    { color: colors.textPrimary },
                    isTodayDate && { color: colors.primary, fontWeight: '700' }
                  ]}>
                    {formatDate(date)}
                  </Text>
                </View>
              </View>

              {/* Today indicator dot */}
              {isTodayDate && (
                <View style={[styles.todayDot, { backgroundColor: colors.primary }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayContainer: {
    alignItems: 'center',
    flex: 1,
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  circleContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNumber: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 5,
  },
});

export default WeeklyProgress;
