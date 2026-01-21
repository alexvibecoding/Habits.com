// Menu Screen - All Features Unlocked with Custom Avatar
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import UserAvatar from '../../components/UserAvatar';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';

export default function MenuScreen() {
  const router = useRouter();
  const { user, signOut, isAuthenticated, habits } = useApp();
  const { colors, themePreference, themeOptions, toggleDarkMode, isDark } = useTheme();

  // Get current theme label
  const currentThemeOption = themeOptions.find(t => t.id === themePreference);
  const currentThemeLabel = currentThemeOption?.label || 'System';
  const currentThemeIcon = currentThemeOption?.icon || '📱';

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              router.replace('/');
            } catch (_error) {
              console.error('Sign out error:', _error);
              Alert.alert('Error', 'Failed to sign out');
            }
          }
        },
      ]
    );
  };

  const handleSignIn = () => {
    router.push('/signin');
  };

  const MenuItem = ({ icon, label, onPress, showArrow = true, badge, rightText }) => (
    <TouchableOpacity 
      style={[styles.menuItem, { borderBottomColor: colors.border }]} 
      onPress={onPress}
    >
      <View style={styles.menuItemLeft}>
        <View style={[styles.menuIcon, { backgroundColor: colors.surfaceLighter }]}>
          <Ionicons name={icon} size={22} color={colors.textPrimary} />
        </View>
        <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>{label}</Text>
      </View>
      <View style={styles.menuItemRight}>
        {badge && (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.background }]}>{badge}</Text>
          </View>
        )}
        {rightText && (
          <Text style={[styles.rightText, { color: colors.textSecondary }]}>{rightText}</Text>
        )}
        {showArrow && (
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Menu</Text>
        {/* Quick dark mode toggle */}
        <TouchableOpacity 
          style={[styles.darkModeToggle, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={toggleDarkMode}
        >
          <Ionicons 
            name={isDark ? 'sunny' : 'moon'} 
            size={20} 
            color={colors.textPrimary} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* User Profile Banner for logged in users */}
        {isAuthenticated && user ? (
          <TouchableOpacity 
            style={[styles.profileBanner, { backgroundColor: colors.surface, borderColor: colors.border }]} 
            onPress={() => router.push('/profile')}
          >
            <View style={styles.profileBannerLeft}>
              <UserAvatar user={user} size={56} showBorder={true} borderWidth={2} />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.profileName, { color: colors.textPrimary }]}>{user.name}</Text>
                <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{user.email}</Text>
                {user.bio && (
                  <Text style={[styles.profileBio, { color: colors.textMuted }]} numberOfLines={1}>
                    {user.bio}
                  </Text>
                )}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
          </TouchableOpacity>
        ) : (
          /* Sign In Prompt for logged out users */
          <TouchableOpacity 
            style={[styles.signInBanner, { backgroundColor: colors.surface, borderColor: colors.primary }]} 
            onPress={handleSignIn}
          >
            <View style={styles.signInBannerLeft}>
              <Ionicons name="person-circle-outline" size={40} color={colors.primary} />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.signInBannerTitle, { color: colors.textPrimary }]}>Sign in to sync</Text>
                <Text style={[styles.signInBannerSubtitle, { color: colors.textSecondary }]}>Save your progress to the cloud</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
          </TouchableOpacity>
        )}

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Account</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MenuItem 
              icon="person-outline" 
              label="Profile" 
              onPress={() => router.push('/profile')}
            />
            <MenuItem 
              icon="trophy-outline" 
              label="Leagues" 
              onPress={() => router.push('/leagues')}
            />
            <MenuItem 
              icon="stats-chart-outline" 
              label="All Habits" 
              onPress={() => router.push('/stats')}
              badge={`${habits?.length || 0}`}
            />
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Settings</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MenuItem 
              icon="notifications-outline" 
              label="Notifications" 
              onPress={() => router.push('/notifications')}
            />
            <MenuItem 
              icon="color-palette-outline" 
              label="Themes" 
              onPress={() => router.push('/themes')}
              rightText={`${currentThemeIcon} ${currentThemeLabel}`}
            />
            <MenuItem 
              icon="cloud-outline" 
              label="Backup & Sync" 
              onPress={() => {}}
            />
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Support</Text>
          <View style={[styles.sectionContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MenuItem 
              icon="help-circle-outline" 
              label="Help & FAQ" 
              onPress={() => {}}
            />
            <MenuItem 
              icon="chatbubble-outline" 
              label="Contact Us" 
              onPress={() => {}}
            />
            <MenuItem 
              icon="star-outline" 
              label="Rate the App" 
              onPress={() => {}}
            />
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <View style={[styles.sectionContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {isAuthenticated && user ? (
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={22} color={colors.error} />
                <Text style={[styles.logoutText, { color: colors.error }]}>Sign Out</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.signInButton} onPress={handleSignIn}>
                <Ionicons name="log-in-outline" size={22} color={colors.primary} />
                <Text style={[styles.signInText, { color: colors.primary }]}>Sign In / Sign Up</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Version */}
        <Text style={[styles.version, { color: colors.textMuted }]}>Habits.com v1.0.0</Text>
        <Text style={[styles.tagline, { color: colors.textMuted }]}>Made with Love to make u unstoppable</Text>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  darkModeToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  profileBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 13,
    marginBottom: 2,
  },
  profileBio: {
    fontSize: 12,
    marginTop: 2,
  },
  signInBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  signInBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signInBannerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  signInBannerSubtitle: {
    fontSize: 13,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionContent: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuLabel: {
    fontSize: 16,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  rightText: {
    fontSize: 14,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  logoutText: {
    fontSize: 16,
    marginLeft: 8,
  },
  signInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  signInText: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
  version: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: 20,
  },
  tagline: {
    textAlign: 'center',
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
    marginBottom: 30,
  },
});
