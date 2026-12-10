import type { ErrorBoundaryProps } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function ErrorPage({ retry }: ErrorBoundaryProps) {
  return (
    <View className="flex-1 items-center justify-center bg-background p-6">
      <Text accessibilityRole="header" className="text-2xl font-bold text-text">
        Đã có lỗi xảy ra
      </Text>
      <Text className="my-4 text-base text-muted">
        Cậu thử mở lại màn hình này nhé.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => void retry()}
        className="min-h-12 justify-center rounded-2xl bg-primary px-6 py-3"
      >
        <Text className="font-semibold text-surface">Thử lại</Text>
      </Pressable>
    </View>
  );
}
