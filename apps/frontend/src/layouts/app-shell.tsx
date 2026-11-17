import type { ComponentType, ReactNode } from 'react';
import {
  ArrowLeft,
  Books,
  ChartLineUp,
  Gear,
  House,
  MapTrifold,
  Plant,
  SquaresFour,
  UserCircle,
  UsersThree,
} from 'phosphor-react-native';
import type { IconWeight } from 'phosphor-react-native';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { AppText, IconButton, Row, ScreenContainer, Stack } from '../design-system/components';
import { colors, radius, sizes, spacing } from '../design-system/tokens';
import authGarden from '../../assets/images/auth-garden.png';
import brandMark from '../../assets/images/brand-mark.png';

type NavigationItem = {
  key: string;
  label: string;
  icon: ComponentType<{ size?: number; color?: string; weight?: IconWeight }>;
};
const childItems: NavigationItem[] = [
  { key: 'today', label: 'Hôm nay', icon: House },
  { key: 'path', label: 'Hành trình', icon: MapTrifold },
  { key: 'library', label: 'Thư viện', icon: Books },
  { key: 'profile', label: 'Hồ sơ', icon: UserCircle },
];
const parentItems: NavigationItem[] = [
  { key: 'overview', label: 'Tổng quan', icon: SquaresFour },
  { key: 'children', label: 'Hồ sơ trẻ', icon: UsersThree },
  { key: 'reports', label: 'Báo cáo', icon: ChartLineUp },
  { key: 'settings', label: 'Cài đặt', icon: Gear },
];
export function Header({
  title,
  description,
  onBack,
}: {
  title: string;
  description?: string;
  onBack?: () => void;
}) {
  return (
    <View style={styles.header}>
      <Row gap={spacing[3]}>
        {onBack && <IconButton icon={ArrowLeft} accessibilityLabel="Quay lại" onPress={onBack} />}
        {!onBack ? (
          <View style={styles.brandMark} accessible accessibilityLabel="Logo Mầm Tri Thức">
            <Plant size={sizes.iconLg} color={colors.primary} weight="duotone" />
          </View>
        ) : null}
        <View style={styles.headerCopy}>
          <AppText variant="heading1" accessibilityRole="header">
            {title}
          </AppText>
          {description ? (
            <AppText variant="caption" color={colors.textSecondary}>
              {description}
            </AppText>
          ) : null}
        </View>
      </Row>
    </View>
  );
}
export function PageNavigation({
  items,
  activeKey,
  onSelect,
}: {
  items: NavigationItem[];
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  return (
    <View style={isDesktop ? styles.sidebar : styles.bottomNavigation}>
      {items.map(({ key, label, icon: IconComponent }) => {
        const isActive = key === activeKey;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(key)}
            style={[
              styles.navigationItem,
              isDesktop && styles.sidebarNavigationItem,
              isActive && styles.activeNavigationItem,
            ]}
          >
            <IconComponent
              size={sizes.iconMd}
              color={isActive ? colors.primary : colors.textSecondary}
              weight={isActive ? 'fill' : 'regular'}
            />
            <AppText variant="caption" color={isActive ? colors.primary : colors.textSecondary}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
export function BottomNavigation(props: {
  items: NavigationItem[];
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  return <PageNavigation {...props} />;
}
function Shell({
  title,
  description,
  items,
  activeKey,
  onSelect,
  children,
}: {
  title: string;
  description?: string;
  items: NavigationItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  children: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  return (
    <ScreenContainer>
      <View style={isDesktop ? styles.desktopShell : styles.mobileShell}>
        {isDesktop && <PageNavigation items={items} activeKey={activeKey} onSelect={onSelect} />}
        <View style={styles.shellMain}>
          <Header title={title} description={description} />
          <ScrollView
            contentContainerStyle={styles.shellScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.shellContent,
                width >= 700 && styles.shellContentTablet,
                isDesktop && styles.shellContentDesktop,
              ]}
            >
              <Stack>{children}</Stack>
            </View>
          </ScrollView>
          {!isDesktop && (
            <BottomNavigation items={items} activeKey={activeKey} onSelect={onSelect} />
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
export function AuthLayout({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const isLargeAuth = width >= 700;
  const largePanelHeight = Math.min(Math.max(height * 0.76, 520), 760, height - spacing[12]);

  const brand = (
    <View style={styles.authBrand} accessible accessibilityLabel="Mầm Tri Thức">
      <View style={styles.authMark}>
        <Image
          accessibilityLabel="Biểu tượng Mầm Tri Thức"
          source={brandMark}
          style={styles.authMarkImage}
        />
      </View>
      <AppText variant="heading1" color={colors.primaryPressed}>
        Mầm Tri Thức
      </AppText>
    </View>
  );

  const largeBrand = (
    <View style={styles.authLargeBrand} accessible accessibilityLabel="Mầm Tri Thức">
      <Image
        accessibilityLabel="Biểu tượng Mầm Tri Thức"
        source={brandMark}
        style={styles.authLargeMarkImage}
      />
      <AppText variant="display" color={colors.primaryPressed} style={styles.authLargeBrandName}>
        Mầm Tri Thức
      </AppText>
    </View>
  );

  return (
    <ScreenContainer>
      <View style={styles.authBackdrop}>
        {isLargeAuth ? (
          <View style={styles.authLargeStage}>
            <View style={[styles.authLargePanelGroup, { height: largePanelHeight }]}>
              <ImageBackground
                accessible={false}
                imageStyle={styles.authLargeVisualImage}
                resizeMode="cover"
                source={authGarden}
                style={styles.authLargeVisualCard}
              >
                <View style={styles.authLargeVisualOverlay}>{largeBrand}</View>
              </ImageBackground>
              <View style={styles.authLargeFormCard}>
                <ScrollView
                  contentContainerStyle={styles.authFormScrollContent}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  style={styles.authLargeScroll}
                >
                  <View style={[styles.authFormContent, styles.authLargeFormContent]}>
                    {children}
                  </View>
                </ScrollView>
              </View>
            </View>
          </View>
        ) : (
          <ImageBackground
            accessible={false}
            imageStyle={styles.authBackgroundImage}
            resizeMode="cover"
            source={authGarden}
            style={styles.authScreen}
          >
            <View style={styles.authScreenInner}>
              <View style={styles.authHero}>{brand}</View>
              <View style={styles.authForm}>
                <ScrollView
                  contentContainerStyle={styles.authFormScrollContent}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.authFormContent}>{children}</View>
                </ScrollView>
              </View>
            </View>
          </ImageBackground>
        )}
      </View>
    </ScreenContainer>
  );
}
export function ChildLayout({
  children,
  activeKey = 'today',
  onSelect = () => undefined,
}: {
  children: ReactNode;
  activeKey?: string;
  onSelect?: (key: string) => void;
}) {
  return (
    <Shell
      title="Chào buổi sáng, Bé An"
      description="Mình cùng học một chút nhé."
      items={childItems}
      activeKey={activeKey}
      onSelect={onSelect}
    >
      {children}
    </Shell>
  );
}
export function ParentLayout({
  children,
  activeKey = 'overview',
  onSelect = () => undefined,
}: {
  children: ReactNode;
  activeKey?: string;
  onSelect?: (key: string) => void;
}) {
  return (
    <Shell
      title="Tổng quan của Bé An"
      description="Hoạt động gần đây"
      items={parentItems}
      activeKey={activeKey}
      onSelect={onSelect}
    >
      {children}
    </Shell>
  );
}
const styles = StyleSheet.create({
  desktopShell: { flex: 1, flexDirection: 'row' },
  mobileShell: { flex: 1, width: '100%', overflow: 'hidden' },
  shellMain: { flex: 1, width: '100%', position: 'relative', overflow: 'hidden' },
  shellScrollContent: {
    paddingBottom: sizes.bottomNavMobile + sizes.mobileNavInset * 2,
  },
  shellContent: {
    width: '100%',
    maxWidth: sizes.desktopContent,
    alignSelf: 'center',
    paddingHorizontal: sizes.mobileGutter,
    paddingTop: spacing[4],
  },
  shellContentTablet: { paddingHorizontal: spacing[8] },
  shellContentDesktop: { paddingHorizontal: spacing[12] },
  header: {
    paddingHorizontal: sizes.mobileNavInset,
    paddingTop: 18,
    paddingBottom: spacing[3],
    backgroundColor: colors.background,
  },
  brandMark: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
  },
  headerCopy: { flex: 1, gap: spacing[1] },
  sidebar: {
    width: 248,
    padding: spacing[4],
    gap: spacing[2],
    borderRightWidth: 1,
    borderRightColor: colors.border,
    backgroundColor: colors.surfaceGreen,
  },
  bottomNavigation: {
    position: 'absolute',
    left: sizes.mobileNavInset,
    right: sizes.mobileNavInset,
    bottom: sizes.mobileNavInset,
    height: sizes.bottomNavMobile,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: spacing[2],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    shadowColor: colors.textPrimary,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  navigationItem: {
    minWidth: sizes.touchMin,
    minHeight: sizes.touchMin,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1],
    borderRadius: radius.full,
  },
  sidebarNavigationItem: {
    flex: 0,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: spacing[3],
  },
  activeNavigationItem: { backgroundColor: 'transparent' },
  authBackdrop: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surfaceNeutral,
  },
  authScreen: { width: '100%', flex: 1, backgroundColor: colors.surfaceGreen },
  authScreenInner: { flex: 1 },
  authLargeStage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[6],
    backgroundColor: colors.surfaceNeutral,
  },
  authLargePanelGroup: {
    width: '100%',
    maxWidth: 1100,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: spacing[6],
  },
  authLargeVisualCard: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: radius.xxl,
    backgroundColor: colors.surfaceGreen,
    shadowColor: colors.textPrimary,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  authLargeVisualImage: { borderRadius: radius.xxl },
  authLargeVisualOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
    backgroundColor: 'rgba(240, 248, 241, 0.08)',
  },
  authLargeFormCard: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: radius.xxl,
    backgroundColor: colors.background,
    shadowColor: colors.textPrimary,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  authLargeBrand: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
  },
  authLargeMarkImage: { width: 112, height: 112, resizeMode: 'contain' },
  authLargeBrandName: {
    textAlign: 'center',
    textShadowColor: 'rgba(255, 255, 255, 0.92)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  authLargeScroll: { flexShrink: 1 },
  authLargeFormContent: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  authHero: {
    height: sizes.authHeroHeight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  authBackgroundImage: { opacity: 0.96 },
  authBrand: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[3],
  },
  authMark: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.background,
    shadowColor: colors.textPrimary,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  authMarkImage: { width: 58, height: 58, resizeMode: 'contain' },
  authForm: {
    width: '100%',
    maxWidth: sizes.authFormMax,
    flex: 1,
    alignSelf: 'center',
    marginTop: -50,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  authFormScrollContent: { flexGrow: 1 },
  authFormContent: {
    width: 'auto',
    maxWidth: sizes.authFormMax,
    alignSelf: 'stretch',
    gap: 14,
    paddingHorizontal: sizes.mobileGutter,
    paddingTop: spacing[6],
    paddingBottom: spacing[10],
  },
});
