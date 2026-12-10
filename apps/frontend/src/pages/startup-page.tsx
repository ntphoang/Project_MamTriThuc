import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { tokens } from '../design-system/tokens';
import { useApiHealth } from '../features/startup/use-api-health';

export default function StartupPage() {
  const { status, retry } = useApiHealth();
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.title}>
            Mầm Tri Thức
          </Text>
          <Text style={styles.subtitle}>
            Cùng con học từng bước nhỏ mỗi ngày.
          </Text>
          <Text style={styles.description}>
            Ứng dụng đang được xây dựng. Các bài học sẽ xuất hiện sau khi nội
            dung được duyệt.
          </Text>
          <View accessibilityLiveRegion="polite">
            {status === 'loading' ? (
              <ActivityIndicator
                accessibilityLabel="Đang kết nối"
                color={tokens.colors.primary}
              />
            ) : (
              <Text style={styles.description}>
                {status === 'ready'
                  ? 'Đã kết nối với máy chủ.'
                  : 'Chưa kết nối được máy chủ. Cậu hãy thử lại.'}
              </Text>
            )}
          </View>
          {status === 'error' && (
            <Pressable
              accessibilityRole="button"
              onPress={retry}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Thử lại</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.background },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 560,
    padding: tokens.spacing.lg,
    gap: tokens.spacing.lg,
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radius.lg,
    borderWidth: 1,
    borderColor: tokens.colors.border,
  },
  title: { fontSize: 32, fontWeight: '700', color: tokens.colors.text },
  subtitle: { fontSize: 20, lineHeight: 30, color: tokens.colors.primary },
  description: { fontSize: 16, lineHeight: 26, color: tokens.colors.muted },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.primary,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing.md,
  },
  buttonText: { fontSize: 16, fontWeight: '600', color: tokens.colors.surface },
});
