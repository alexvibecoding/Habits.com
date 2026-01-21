// LeagueNode Component - For the zigzag journey path
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import themeColors from '../constants/Colors';

const LeagueNode = ({ 
  level, 
  points,
  isCompleted = false,
  isCurrent = false,
  isLocked = false,
  isPremiumLocked = false,
  position = 'left', // 'left', 'center', 'right'
  isLeagueStart = false,
  leagueIcon,
  leagueName,
}) => {
  const getPositionStyle = () => {
    switch (position) {
      case 'left':
        return { alignSelf: 'flex-start', marginLeft: 30 };
      case 'right':
        return { alignSelf: 'flex-end', marginRight: 30 };
      default:
        return { alignSelf: 'center' };
    }
  };

  return (
    <View style={[styles.container, getPositionStyle()]}>
      {/* League start badge */}
      {isLeagueStart && (
        <View style={styles.leagueBadge}>
          <Text style={styles.leagueIcon}>{leagueIcon}</Text>
          <Text style={styles.leagueName}>{leagueName}</Text>
        </View>
      )}
      
      {/* Node */}
      <View style={[
        styles.node,
        isCompleted && styles.nodeCompleted,
        isCurrent && styles.nodeCurrent,
        isLocked && styles.nodeLocked,
        isPremiumLocked && styles.nodePremiumLocked,
      ]}>
        {isPremiumLocked ? (
          <Ionicons name="lock-closed" size={20} color={themeColors.textMuted} />
        ) : isCompleted ? (
          <Ionicons name="checkmark" size={24} color={themeColors.background} />
        ) : (
          <Text style={[
            styles.levelText,
            isCurrent && styles.levelTextCurrent,
            isLocked && styles.levelTextLocked,
          ]}>
            {level}
          </Text>
        )}
      </View>

      {/* Points label */}
      <Text style={[
        styles.pointsText,
        isCompleted && styles.pointsCompleted,
        isLocked && styles.pointsLocked,
      ]}>
        {points}P
      </Text>

      {/* Current indicator */}
      {isCurrent && (
        <View style={styles.currentIndicator}>
          <Text style={styles.currentText}>YOU</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 8,
  },
  leagueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: themeColors.border,
  },
  leagueIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  leagueName: {
    fontSize: 14,
    fontWeight: '600',
    color: themeColors.textPrimary,
  },
  node: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: themeColors.surface,
    borderWidth: 2,
    borderColor: themeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCompleted: {
    backgroundColor: themeColors.success,
    borderColor: themeColors.success,
  },
  nodeCurrent: {
    backgroundColor: themeColors.primary,
    borderColor: themeColors.primaryLight,
    borderWidth: 3,
  },
  nodeLocked: {
    backgroundColor: themeColors.surfaceLight,
    borderColor: themeColors.border,
  },
  nodePremiumLocked: {
    backgroundColor: themeColors.surfaceLight,
    borderColor: themeColors.border,
    borderStyle: 'dashed',
  },
  levelText: {
    fontSize: 20,
    fontWeight: '700',
    color: themeColors.textPrimary,
  },
  levelTextCurrent: {
    color: themeColors.background,
  },
  levelTextLocked: {
    color: themeColors.textMuted,
  },
  pointsText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: themeColors.textSecondary,
  },
  pointsCompleted: {
    color: themeColors.success,
  },
  pointsLocked: {
    color: themeColors.textMuted,
  },
  currentIndicator: {
    marginTop: 6,
    backgroundColor: themeColors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  currentText: {
    fontSize: 10,
    fontWeight: '700',
    color: themeColors.background,
  },
});

export default LeagueNode;
