// Editable Profile Screen with Avatar Customization
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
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
import awards from '../constants/Awards';
import { Config } from '../constants/Config';
import { getLeagueByPoints, getLevelInLeague, getTotalLevel } from '../constants/Leagues';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';

const AVATAR_ICONS = ['😊', '😎', '🤓', '😇', '🥳', '🤩', '😍', '🥰', '😋', '😜', '🤗', '🤠', '🥷', '👨‍💻', '👩‍💻', '🧑‍🎨', '🧑‍🚀', '🦸', '🦹', '🧙'];

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, habits, logs, updateUser, deleteHabit } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showAwardsModal, setShowAwardsModal] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  
  // Editable fields
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [avatarType, setAvatarType] = useState(user?.avatar_type || 'icon');
  const [avatarValue, setAvatarValue] = useState(user?.avatar_value || '😊');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedHabits, setSelectedHabits] = useState(new Set());
  
  const points = user?.points || 0;
  const league = getLeagueByPoints(points);
  const level = getLevelInLeague(points);
  const totalLevel = getTotalLevel(points);

  // Calculate stats
  const totalCompletions = Object.values(logs).reduce((sum, dayLogs) => {
    return sum + Object.values(dayLogs).filter((log) => log?.completed).length;
  }, 0);
  const isAwardUnlocked = (award) => {
    const { type, value } = award.criteria || {};
    if (!type) return false;
    if (type === 'league_level') {
      const leagueId = award.criteria?.leagueId || 0;
      const levelTarget = award.criteria?.level || 1;
      const currentLeagueId = league?.id || 0;
      const currentLevel = level || 1;
      if (currentLeagueId > leagueId) return true;
      if (currentLeagueId < leagueId) return false;
      return currentLevel >= levelTarget;
    }
    return false;
  };

  const toggleHabitSelection = (habitId) => {
    setSelectedHabits((prev) => {
      const next = new Set(prev);
      if (next.has(habitId)) {
        next.delete(habitId);
      } else {
        next.add(habitId);
      }
      return next;
    });
  };

  const enterSelectionMode = (habitId) => {
    setSelectionMode(true);
    setSelectedHabits(new Set([habitId]));
  };

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedHabits(new Set());
  };

  const handleSelectAllHabits = () => {
    if (selectedHabits.size === habits.length) {
      setSelectedHabits(new Set());
    } else {
      setSelectedHabits(new Set(habits.map((habit) => habit.id)));
    }
  };

  const handleDeleteSelected = () => {
    if (selectedHabits.size === 0) {
      Alert.alert('Select habits', 'Choose at least one habit to delete.');
      return;
    }

    Alert.alert(
      'Delete Habits',
      `Delete ${selectedHabits.size} habit${selectedHabits.size === 1 ? '' : 's'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const ids = Array.from(selectedHabits);
            for (const id of ids) {
              await deleteHabit(id);
            }
            exitSelectionMode();
          },
        },
      ]
    );
  };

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
      setAvatarType(user?.avatar_type || 'icon');
      setAvatarValue(user?.avatar_value || '😊');
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    try {
      await updateUser({
        name: editName.trim(),
        email: editEmail.trim(),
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
    setAvatarType(user?.avatar_type || 'icon');
    setAvatarValue(user?.avatar_value || '😊');
    setIsEditing(false);
  };

  const handleImagePick = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted' && status !== 'limited') {
        Alert.alert('Permission needed', 'Please grant permission to access photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploadingAvatar(true);
        const asset = result.assets[0];
        const publicUrl = await uploadAvatar({
          uri: asset.uri,
          mimeType: asset.mimeType || 'image/jpeg',
          fileName: asset.fileName || null,
        });
        setAvatarType('image');
        setAvatarValue(publicUrl);
        setShowAvatarPicker(false);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleCameraPick = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted' && status !== 'limited') {
        Alert.alert('Permission needed', 'Please grant permission to access camera');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploadingAvatar(true);
        const asset = result.assets[0];
        const publicUrl = await uploadAvatar({
          uri: asset.uri,
          mimeType: asset.mimeType || 'image/jpeg',
          fileName: asset.fileName || null,
        });
        setAvatarType('image');
        setAvatarValue(publicUrl);
        setShowAvatarPicker(false);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const uploadAvatar = async ({ uri, mimeType, fileName }) => {
    if (!user?.id) throw new Error('No user available');

    const nameSource = fileName || uri;
    const extension = nameSource.split('.').pop()?.split('?')[0];
    const safeExtension = extension && extension.length <= 5 ? extension : 'jpg';
    const filePath = `${user.id}/avatar-${Date.now()}.${safeExtension}`;

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) throw new Error('No auth session found');

    const uploadUrl = `${Config.SUPABASE_URL}/storage/v1/object/avatars/${filePath}`;
    const uploadType = FileSystem.FileSystemUploadType?.BINARY_CONTENT
      || FileSystem.UploadType?.BINARY_CONTENT;

    if (uploadType) {
      const result = await FileSystem.uploadAsync(uploadUrl, uri, {
        httpMethod: 'POST',
        uploadType,
        headers: {
          apikey: Config.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': mimeType || 'image/jpeg',
          'x-upsert': 'true',
        },
      });

      if (result.status < 200 || result.status >= 300) {
        throw new Error(`Upload failed with status ${result.status}`);
      }
    } else {
      const formData = new FormData();
      formData.append('file', {
        uri,
        name: `avatar-${Date.now()}.${safeExtension}`,
        type: mimeType || 'image/jpeg',
      });

      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          apikey: Config.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
          'x-upsert': 'true',
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return data?.publicUrl || '';
  };

  const handleIconSelect = (icon) => {
    setAvatarType('icon');
    setAvatarValue(icon);
    setShowAvatarPicker(false);
  };

  const getAvatarDisplay = () => {
    if (isEditing) {
      return { type: avatarType, value: avatarValue };
    }
    return { type: user?.avatar_type, value: user?.avatar_value };
  };

  const renderAvatar = () => {
    const avatar = getAvatarDisplay();
    if (avatar.type === 'image' && avatar.value) {
      return (
        <Image 
          source={{ uri: avatar.value }} 
          style={styles.avatarImage}
        />
      );
    } else if (avatar.type === 'icon' && avatar.value) {
      return <Text style={styles.avatarIcon}>{avatar.value}</Text>;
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
          {isUploadingAvatar && (
            <Text style={[styles.uploadingText, { color: colors.textMuted }]}>Uploading...</Text>
          )}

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
          <View style={styles.habitsHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Your Habits</Text>
            {selectionMode ? (
              <View style={styles.habitsActions}>
                <TouchableOpacity style={styles.selectAllAction} onPress={handleSelectAllHabits}>
                  <View style={[
                    styles.selectAllCircle,
                    { borderColor: colors.primary },
                    selectedHabits.size === habits.length && { backgroundColor: colors.primary },
                  ]}>
                    {selectedHabits.size === habits.length && (
                      <Ionicons name="checkmark" size={12} color={colors.background} />
                    )}
                  </View>
                  <Text style={[styles.actionText, { color: colors.primary }]}>All</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDeleteSelected}>
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </TouchableOpacity>
                <TouchableOpacity onPress={exitSelectionMode}>
                  <Ionicons name="close" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
          <View style={[styles.habitsList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {habits.map((habit) => (
              <TouchableOpacity
                key={habit.id}
                style={[styles.habitItem, { borderBottomColor: colors.border }]}
                onPress={() => {
                  if (selectionMode) {
                    toggleHabitSelection(habit.id);
                  } else {
                    router.push(`/habit/${habit.id}`);
                  }
                }}
                onLongPress={() => enterSelectionMode(habit.id)}
                activeOpacity={0.7}
              >
                <View style={styles.habitLeft}>
                  {selectionMode && (
                    <View style={[
                      styles.selectCircle,
                      { borderColor: colors.border },
                      selectedHabits.has(habit.id) && { backgroundColor: colors.primary, borderColor: colors.primary },
                    ]}>
                      {selectedHabits.has(habit.id) && (
                        <Ionicons name="checkmark" size={14} color={colors.background} />
                      )}
                    </View>
                  )}
                  <Text style={styles.habitIcon}>{habit.icon}</Text>
                  <Text style={[styles.habitName, { color: colors.textPrimary }]}>{habit.name}</Text>
                </View>
                <Text style={[styles.habitGoal, { color: colors.textSecondary }]}>{habit.goal} {habit.unit}</Text>
                {!selectionMode && (
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={styles.habitChevron} />
                )}
              </TouchableOpacity>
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
            <TouchableOpacity onPress={() => setShowAwardsModal(true)}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>View All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.awardsList}
          >
            {awards.map((award) => {
              const unlocked = isAwardUnlocked(award);
              return (
                <View
                  key={award.id}
                  style={[
                    styles.awardCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    !unlocked && styles.awardLockedCard,
                  ]}
                >
                  <Text style={styles.awardIcon}>{award.icon}</Text>
                  <Text style={[styles.awardName, { color: colors.textSecondary }]}>{award.name}</Text>
                  {!unlocked && (
                    <View style={styles.awardLockOverlay}>
                      <Ionicons name="lock-closed" size={22} color={colors.textMuted} />
                    </View>
                  )}
                </View>
              );
            })}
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

            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: colors.primary }]}
              onPress={handleImagePick}
            >
              <Ionicons name="image" size={24} color={colors.background} />
              <Text style={[styles.uploadText, { color: colors.background }]}>
                Upload Photo from Gallery
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: colors.surfaceLight }]}
              onPress={handleCameraPick}
            >
              <Ionicons name="camera" size={24} color={colors.textPrimary} />
              <Text style={[styles.uploadText, { color: colors.textPrimary }]}>
                Take a Photo
              </Text>
            </TouchableOpacity>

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

      <Modal
        visible={showAwardsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAwardsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.awardsModal, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>All Awards</Text>
              <TouchableOpacity onPress={() => setShowAwardsModal(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {awards.map((award) => {
                const unlocked = isAwardUnlocked(award);
                return (
                  <View
                    key={award.id}
                    style={[
                      styles.awardRow,
                      { borderBottomColor: colors.border },
                      !unlocked && styles.awardLockedRow,
                    ]}
                  >
                    <View style={styles.awardRowLeft}>
                      <Text style={styles.awardRowIcon}>{award.icon}</Text>
                      <View>
                        <Text style={[styles.awardRowName, { color: colors.textPrimary }]}>{award.name}</Text>
                        <Text style={[styles.awardRowDesc, { color: colors.textSecondary }]}>{award.description}</Text>
                      </View>
                    </View>
                    {!unlocked && (
                      <Ionicons name="lock-closed" size={18} color={colors.textMuted} />
                    )}
                  </View>
                );
              })}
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
  uploadingText: {
    fontSize: 12,
    marginBottom: 8,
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
  habitsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  habitsActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  selectAllAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selectAllCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  habitLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  habitIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  habitName: {
    fontSize: 16,
  },
  habitGoal: {
    fontSize: 14,
  },
  habitChevron: {
    marginLeft: 8,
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
  awardLockedCard: {
    opacity: 0.45,
  },
  awardLockOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 10,
    padding: 4,
  },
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
  awardsModal: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  awardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  awardRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  awardRowIcon: {
    fontSize: 26,
    marginRight: 12,
  },
  awardRowName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  awardRowDesc: {
    fontSize: 12,
  },
  awardLockedRow: {
    opacity: 0.5,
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
