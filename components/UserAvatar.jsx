// UserAvatar Component - Displays user's custom avatar
import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const UserAvatar = ({ 
  user, 
  size = 36, 
  showBorder = false,
  borderWidth = 2,
  style,
}) => {
  const { colors } = useTheme();

  const avatarType = user?.avatar_type || 'icon';
  const avatarValue = user?.avatar_value || '😊';

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...(showBorder && {
      borderWidth: borderWidth,
      borderColor: colors.border,
    }),
  };

  const renderContent = () => {
    if (avatarType === 'image' && avatarValue) {
      return (
        <Image 
          source={{ uri: avatarValue }} 
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
          }}
        />
      );
    } else if (avatarType === 'icon' && avatarValue) {
      return (
        <Text style={{ fontSize: size * 0.5 }}>
          {avatarValue}
        </Text>
      );
    } else {
      // Fallback to person icon
      return (
        <Ionicons 
          name="person" 
          size={size * 0.5} 
          color={colors.textSecondary} 
        />
      );
    }
  };

  return (
    <View style={[containerStyle, style]}>
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  // Styles are defined inline above
});

export default UserAvatar;