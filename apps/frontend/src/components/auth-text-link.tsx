import type { ReactNode } from 'react';
import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../design-system/components';
import { colors, radius, sizes, spacing } from '../design-system/tokens';

export function AuthTextLink({
  href,
  children,
  align = 'start',
}: {
  href: Href;
  children: ReactNode;
  align?: 'start' | 'end';
}) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        style={({ pressed }) => [
          styles.link,
          align === 'end' && styles.linkEnd,
          pressed && styles.pressed,
        ]}
      >
        <AppText variant="bodyEmphasis" color={colors.primary}>
          {children}
        </AppText>
      </Pressable>
    </Link>
  );
}

export function AuthFooterLink({
  prompt,
  href,
  label,
}: {
  prompt: string;
  href: Href;
  label: string;
}) {
  return (
    <View style={styles.footer}>
      <AppText variant="caption" color={colors.textSecondary}>
        {prompt}
      </AppText>
      <AuthTextLink href={href}>{label}</AuthTextLink>
    </View>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'flex-start',
    minHeight: sizes.touchMin,
    justifyContent: 'center',
    paddingHorizontal: spacing[2],
    borderRadius: radius.sm,
  },
  linkEnd: { alignSelf: 'flex-end' },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1],
  },
  pressed: { backgroundColor: colors.primarySoft },
});
