// LeagueNode Component - For the zigzag journey path
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Colors from '../constants/Colors';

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
          <Ionicons name="lock-closed" size={20} color={Colors.textMuted} />
        ) : isCompleted ? (
          <Ionicons name="checkmark" size={24} color={Colors.background} />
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
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  leagueIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  leagueName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  node: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCompleted: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  nodeCurrent: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryLight,
    borderWidth: 3,
  },
  nodeLocked: {
    backgroundColor: Colors.surfaceLight,
    borderColor: Colors.border,
  },
  nodePremiumLocked: {
    backgroundColor: Colors.surfaceLight,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  levelText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  levelTextCurrent: {
    color: Colors.background,
  },
  levelTextLocked: {
    color: Colors.textMuted,
  },
  pointsText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pointsCompleted: {
    color: Colors.success,
  },
  pointsLocked: {
    color: Colors.textMuted,
  },
  currentIndicator: {
    marginTop: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  currentText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.background,
  },
});

export default LeagueNode;