// Themes Screen - Theme Selection (All Unlocked)
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import themeColors from '../constants/Colors';
import { useTheme } from '../context/ThemeContext';

export default function ThemesScreen() {
  const router = useRouter();
  const { colors, themePreference, setTheme, themeOptions } = useTheme();
  const [previewTheme, setPreviewTheme] = useState(null);

  const handleSelectTheme = (themeId) => {
    setTheme(themeId);
  };

  const handlePreview = (themeId) => {
    setPreviewTheme(previewTheme === themeId ? null : themeId);
  };

  // Get preview colors
  const getPreviewColors = (themeId) => {
    if (themeId === 'system') {
      return themeColors.dark; // Show dark as preview for system
    }
    return themeColors[themeId] || themeColors.dark;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Themes</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current Theme Preview */}
        <View style={[styles.currentPreview, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>Current Theme</Text>
          <View style={styles.previewColors}>
            <View style={[styles.colorDot, { backgroundColor: colors.background, borderColor: colors.border }]} />
            <View style={[styles.colorDot, { backgroundColor: colors.surface }]} />
            <View style={[styles.colorDot, { backgroundColor: colors.primary }]} />
            <View style={[styles.colorDot, { backgroundColor: colors.success }]} />
            <View style={[styles.colorDot, { backgroundColor: colors.textPrimary }]} />
          </View>
        </View>

        {/* Theme Options */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>SELECT THEME</Text>
        
        {themeOptions.map((option) => {
          const isSelected = themePreference === option.id;
          const preview = getPreviewColors(option.id);
          const isExpanded = previewTheme === option.id;

          return (
            <View key={option.id}>
              <TouchableOpacity
                style={[
                  styles.themeOption,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  isSelected && { borderColor: colors.primary, borderWidth: 2 },
                ]}
                onPress={() => handleSelectTheme(option.id)}
                onLongPress={() => handlePreview(option.id)}
              >
                <View style={styles.optionLeft}>
                  <Text style={styles.optionIcon}>{option.icon}</Text>
                  <View style={styles.optionInfo}>
                    <Text style={[styles.optionName, { color: colors.textPrimary }]}>
                      {option.label}
                    </Text>
                    <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>
                      {option.description}
                    </Text>
                  </View>
                </View>

                <View style={styles.optionRight}>
                  {/* Mini color preview */}
                  <View style={styles.miniPreview}>
                    <View style={[styles.miniColor, { backgroundColor: preview.background }]} />
                    <View style={[styles.miniColor, { backgroundColor: preview.primary }]} />
                    <View style={[styles.miniColor, { backgroundColor: preview.success }]} />
                  </View>

                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  ) : (
                    <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                  )}
                </View>
              </TouchableOpacity>

              {/* Expanded Preview */}
              {isExpanded && (
                <View style={[styles.expandedPreview, { backgroundColor: preview.background }]}>
                  <View style={[styles.previewCard, { backgroundColor: preview.surface, borderColor: preview.border }]}>
                    <Text style={[styles.previewTitle, { color: preview.textPrimary }]}>
                      Preview: {option.label}
                    </Text>
                    <Text style={[styles.previewText, { color: preview.textSecondary }]}>
                      This is how your app will look
                    </Text>
                    <View style={styles.previewButtons}>
                      <View style={[styles.previewButton, { backgroundColor: preview.primary }]}>
                        <Text style={{ color: preview.background, fontWeight: '600' }}>Primary</Text>
                      </View>
                      <View style={[styles.previewButton, { backgroundColor: preview.success }]}>
                        <Text style={{ color: preview.background, fontWeight: '600' }}>Success</Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        {/* Tips */}
        <View style={[styles.tips, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.tipsTitle, { color: colors.textPrimary }]}>💡 Tips</Text>
          <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
            • Long press any theme to preview it
          </Text>
          <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
            • &quot;System&quot; follows your device&apos;s dark/light setting
          </Text>
          <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
            • Dark themes save battery on OLED screens
          </Text>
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
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  currentPreview: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  previewLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
  },
  previewColors: {
    flexDirection: 'row',
    gap: 12,
  },
  colorDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionDescription: {
    fontSize: 13,
    marginTop: 2,
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  miniPreview: {
    flexDirection: 'row',
    gap: 4,
  },
  miniColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  expandedPreview: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    marginTop: -5,
  },
  previewCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  previewText: {
    fontSize: 14,
    marginBottom: 12,
  },
  previewButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  previewButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  tips: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
    borderWidth: 1,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
  },
  tipsText: {
    fontSize: 14,
    marginBottom: 6,
  },
});
