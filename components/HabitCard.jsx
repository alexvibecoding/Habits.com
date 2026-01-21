// HabitCard Component with Progress Tracking
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const HabitCard = ({ 
  habit, 
  completed = false,
  progress = 0, // Current progress value
  streak = 0, 
  onToggle, 
  onPress,
  onLongPress,
  showEdit = false,
  onEdit 
}) => {
  const { colors } = useTheme();
  const habitColor = habit.color || colors.primary;

  // Calculate progress percentage
  const progressPercentage = habit.goal > 0 ? (progress / habit.goal) * 100 : 0;
  const hasProgress = progress > 0 && progress < habit.goal;
  const remaining = Math.max(0, habit.goal - progress);

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]} 
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <TouchableOpacity 
        style={[
          styles.checkbox, 
          { borderColor: colors.borderLight },
          completed && { backgroundColor: habitColor, borderColor: habitColor },
          hasProgress && { borderColor: habitColor, borderWidth: 2 }
        ]}
        onPress={onToggle}
      >
        {completed ? (
          <Ionicons name="checkmark" size={18} color={colors.background} />
        ) : hasProgress ? (
          <View style={[styles.progressIndicator, { backgroundColor: habitColor }]} />
        ) : null}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[
          styles.name, 
          { color: colors.textPrimary },
          completed && { textDecorationLine: 'line-through', color: colors.textSecondary }
        ]}>
          {habit.name}
        </Text>
        
        {/* Show progress or goal */}
        {hasProgress ? (
          <View style={styles.progressRow}>
            <Text style={[styles.progressText, { color: habitColor }]}>
              {remaining.toFixed(remaining % 1 === 0 ? 0 : 1)} {habit.unit} left
            </Text>
            <View style={[styles.progressBar, { backgroundColor: colors.surfaceLighter }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${Math.min(progressPercentage, 100)}%`, backgroundColor: habitColor }
                ]} 
              />
            </View>
          </View>
        ) : (
          <Text style={[styles.goal, { color: colors.textSecondary }]}>
            {completed ? '✓ ' : ''}{habit.goal} {habit.unit}
          </Text>
        )}
      </View>

      <View style={styles.right}>
        {streak > 0 && (
          <View style={[styles.streakContainer, { backgroundColor: colors.surfaceLighter }]}>
            <Text style={styles.streakIcon}>🔥</Text>
            <Text style={[styles.streakText, { color: colors.streak }]}>{streak}</Text>
          </View>
        )}
        
        {showEdit && (
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Ionicons name="pencil" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  progressIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  goal: {
    fontSize: 13,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  streakIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '700',
  },
  editButton: {
    padding: 8,
  },
});

export default HabitCard;
