import { Image, StyleSheet, View } from 'react-native';
import { radius } from '../design-system/tokens';
import readingGarden from '../../assets/images/reading-garden.png';
import readingWords from '../../assets/images/reading-words.png';
import readingMainIdea from '../../assets/images/reading-main-idea.png';

const illustrations = {
  'TV-RC-01': {
    source: readingGarden,
    label: 'Bạn nhỏ đọc sách dưới tán cây bên dòng suối',
  },
  'TV-RC-02': {
    source: readingWords,
    label: 'Hai bạn nhỏ cùng xem tranh trong sách',
  },
  'TV-RC-03': {
    source: readingMainIdea,
    label: 'Các bạn nhỏ cùng trồng một mầm cây trong câu chuyện',
  },
} as const;

export function LessonIllustration({ skillCode }: { skillCode: string }) {
  const illustration = illustrations[skillCode as keyof typeof illustrations];
  if (!illustration) return null;

  return (
    <View style={styles.frame}>
      <Image
        source={illustration.source}
        accessibilityLabel={illustration.label}
        style={styles.image}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.lg, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
});
