// Editable Profile Screen with Avatar Customization
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ProgressBar from '../components/ProgressBar';
import { getLeagueByPoints, getLevelInLeague, getTotalLevel } from '../constants/Leagues';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';

const AVATAR_ICONS = ['😊', '😎', '🤓', '😇', '🥳', '🤩', '😍', '🥰', '😋', '😜', '🤗', '🤠', '🥷', '👨‍💻', '👩‍💻', '🧑‍🎨', '🧑‍🚀', '🦸', '🦹', '🧙'];

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, habits, logs, updateUser } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  
  // Editable fields
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editBio, setEditBio] = useState(user?.bio || '');
  
  // Avatar state
  const [avatarType, setAvatarType] = useState(user?.avatar_type || 'icon'); // 'icon' or 'image'
  const [avatarValue, setAvatarValue] = useState(user?.avatar_value || '😊');

  const points = user?.points || 0;
  const league = getLeagueByPoints(points);
  const level = getLevelInLeague(points);
  const totalLevel = getTotalLevel(points);

  // Calculate stats
  const totalCompletions = Object.values(logs).reduce((sum, dayLogs) => {
    return sum + Object.values(dayLogs).filter(Boolean).length;
  }, 0);

  const joinDate = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      })
    : 'Today';

  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes
      handleSave();
    } else {
      // Enter edit mode
      setEditName(user?.name || '');
      setEditEmail(user?.email || '');
      setEditBio(user?.bio || '');
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    try {
      await updateUser({
        name: editName.trim(),
        email: editEmail.trim(),
        bio: editBio.trim(),
        avatar_type: avatarType,
        avatar_value: avatarValue,
      });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    setEditName(user?.name || '');
    setEditEmail(user?.email || '');
    setEditBio(user?.bio || '');
    setAvatarType(user?.avatar_type || 'icon');
    setAvatarValue(user?.avatar_value || '😊');
    setIsEditing(false);
  };

  const handleImagePick = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant permission to access photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets[0]) {
        setAvatarType('image');
        setAvatarValue(result.assets[0].uri);
        setShowAvatarPicker(false);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleIconSelect = (icon) => {
    setAvatarType('icon');
    setAvatarValue(icon);
    setShowAvatarPicker(false);
  };

  const renderAvatar = () => {
    if (avatarType === 'image' && avatarValue) {
      return (
        <Image 
          source={{ uri: avatarValue }} 
          style={styles.avatarImage}
        />
      );
    } else if (avatarType === 'icon' && avatarValue) {
      return <Text style={styles.avatarIcon}>{avatarValue}</Text>;
    } else {
      return <Ionicons name="person" size={40} color={colors.textSecondary} />;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profile</Text>
        <TouchableOpacity onPress={handleEditToggle}>
          {isEditing ? (
            <Ionicons name="checkmark" size={24} color={colors.success} />
          ) : (
            <Ionicons name="pencil" size={22} color={colors.textSecondary} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <TouchableOpacity
            style={[styles.avatar, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => isEditing && setShowAvatarPicker(true)}
            disabled={!isEditing}
          >
            {renderAvatar()}
            {isEditing && (
              <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
                <Ionicons name="camera" size={16} color={colors.background} />
              </View>
            )}
          </TouchableOpacity>

          {isEditing ? (
            <View style={styles.editFields}>
              <TextInput
                style={[styles.nameInput, { 
                  color: colors.textPrimary, 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }]}
                value={editName}
                onChangeText={setEditName}
                placeholder="Your name"
                placeholderTextColor={colors.textMuted}
              />
              <TextInput
                style={[styles.emailInput, { 
                  color: colors.textSecondary, 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }]}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="Email"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
              />
              <TextInput
                style={[styles.bioInput, { 
                  color: colors.textSecondary, 
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }]}
                value={editBio}
                onChangeText={setEditBio}
                placeholder="Bio (optional)"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={2}
              />
              <TouchableOpacity 
                style={[styles.cancelButton, { backgroundColor: colors.surfaceLight }]}
                onPress={handleCancel}
              >
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>{user?.name || 'User'}</Text>
              <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email || ''}</Text>
              {user?.bio && (
                <Text style={[styles.userBio, { color: colors.textSecondary }]}>{user.bio}</Text>
              )}
              <Text style={[styles.joinDate, { color: colors.textMuted }]}>Joined {joinDate}</Text>
            </>
          )}
        </View>

        {/* League Progress */}
        <View style={[styles.leagueCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.leagueHeader}>
            <Text style={styles.leagueIcon}>{league.icon}</Text>
            <View style={styles.leagueInfo}>
              <Text style={[styles.leagueName, { color: colors.textPrimary }]}>{league.name} {level}</Text>
              <Text style={[styles.leaguePoints, { color: colors.textSecondary }]}>{points} points</Text>
            </View>
          </View>
          <ProgressBar 
            progress={(points % 100) / 100} 
            height={6}
            color={league.color}
          />
          <Text style={[styles.nextLevel, { color: colors.textMuted }]}>
            {100 - (points % 100)} points to next level
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Stats</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{habits.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Habits</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{totalCompletions}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Completions</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{totalLevel}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Level</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{points}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Points</Text>
            </View>
          </View>
        </View>

        {/* Current Habits */}
        <View style={styles.habitsSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Your Habits</Text>
          <View style={[styles.habitsList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {habits.map((habit) => (
              <View key={habit.id} style={[styles.habitItem, { borderBottomColor: colors.border }]}>
                <Text style={styles.habitIcon}>{habit.icon}</Text>
                <Text style={[styles.habitName, { color: colors.textPrimary }]}>{habit.name}</Text>
                <Text style={[styles.habitGoal, { color: colors.textSecondary }]}>{habit.goal} {habit.unit}</Text>
              </View>
            ))}
            {habits.length === 0 && (
              <Text style={[styles.noHabits, { color: colors.textMuted }]}>No habits yet</Text>
            )}
          </View>
        </View>

        {/* Awards */}
        <View style={styles.awardsSection}>
          <View style={styles.awardsHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Awards</Text>
            <TouchableOpacity>
              <Text style={[styles.viewAll, { color: colors.primary }]}>View All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.awardsList}
          >
            <View style={[styles.awardCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={styles.awardIcon}>🌱</Text>
              <Text style={[styles.awardName, { color: colors.textSecondary }]}>First Step</Text>
            </View>
            {totalCompletions >= 7 && (
              <View style={[styles.awardCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={styles.awardIcon}>🔥</Text>
                <Text style={[styles.awardName, { color: colors.textSecondary }]}>Week Warrior</Text>
              </View>
            )}
            {habits.length >= 3 && (
              <View style={[styles.awardCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={styles.awardIcon}>🎯</Text>
                <Text style={[styles.awardName, { color: colors.textSecondary }]}>Habit Builder</Text>
              </View>
            )}
            <View style={[styles.awardCard, styles.awardLocked, { backgroundColor: colors.surfaceLight, borderColor: colors.border }]}>
              <Ionicons name="lock-closed" size={24} color={colors.textMuted} />
              <Text style={[styles.awardNameLocked, { color: colors.textMuted }]}>???</Text>
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      {/* Avatar Picker Modal */}
      <Modal
        visible={showAvatarPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAvatarPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.avatarPickerModal, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Choose Avatar</Text>
              <TouchableOpacity onPress={() => setShowAvatarPicker(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Upload Photo Button */}
            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: colors.primary }]}
              onPress={handleImagePick}
            >
              <Ionicons name="image" size={24} color={colors.background} />
              <Text style={[styles.uploadText, { color: colors.background }]}>
                Upload Photo from Gallery
              </Text>
            </TouchableOpacity>

            {/* Icon Grid */}
            <Text style={[styles.orText, { color: colors.textMuted }]}>OR CHOOSE AN ICON</Text>
            <ScrollView style={styles.iconGrid} showsVerticalScrollIndicator={false}>
              <View style={styles.iconGridContent}>
                {AVATAR_ICONS.map((icon, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.iconOption,
                      { backgroundColor: colors.surfaceLight, borderColor: colors.border },
                      avatarType === 'icon' && avatarValue === icon && { 
                        borderColor: colors.primary, 
                        borderWidth: 2 
                      }
                    ]}
                    onPress={() => handleIconSelect(icon)}
                  >
                    <Text style={styles.iconOptionText}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 3,
    position: 'relative',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  avatarIcon: {
    fontSize: 50,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    marginBottom: 4,
  },
  userBio: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
    marginTop: 8,
    paddingHorizontal: 20,
  },
  joinDate: {
    fontSize: 13,
  },
  editFields: {
    width: '100%',
    gap: 12,
  },
  nameInput: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  emailInput: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  bioInput: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 60,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignSelf: 'center',
    marginTop: 8,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '500',
  },
  leagueCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
  },
  leagueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  leagueIcon: {
    fontSize: 36,
    marginRight: 14,
  },
  leagueInfo: {},
  leagueName: {
    fontSize: 18,
    fontWeight: '700',
  },
  leaguePoints: {
    fontSize: 14,
  },
  nextLevel: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
  },
  habitsSection: {
    marginBottom: 24,
  },
  habitsList: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  habitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  habitIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  habitName: {
    flex: 1,
    fontSize: 16,
  },
  habitGoal: {
    fontSize: 14,
  },
  noHabits: {
    textAlign: 'center',
    padding: 20,
  },
  awardsSection: {
    marginBottom: 30,
  },
  awardsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  viewAll: {
    fontSize: 14,
  },
  awardsList: {
    paddingRight: 20,
  },
  awardCard: {
    width: 90,
    height: 100,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  awardLocked: {},
  awardIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  awardName: {
    fontSize: 11,
    textAlign: 'center',
  },
  awardNameLocked: {
    fontSize: 11,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  avatarPickerModal: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: '80%',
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
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 12,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
  },
  orText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    marginVertical: 20,
  },
  iconGrid: {
    paddingHorizontal: 20,
  },
  iconGridContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 20,
  },
  iconOption: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconOptionText: {
    fontSize: 32,
  },
});