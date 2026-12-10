import { EnvelopeIcon } from 'phosphor-react-native/src/icons/Envelope';
import { EyeIcon } from 'phosphor-react-native/src/icons/Eye';
import { EyeSlashIcon } from 'phosphor-react-native/src/icons/EyeSlash';
import { LockKeyIcon } from 'phosphor-react-native/src/icons/LockKey';
import type { Icon } from 'phosphor-react-native';
import { tokens } from './tokens';

export type AppIconName =
  'email' | 'password' | 'showPassword' | 'hidePassword';

const iconComponents: Record<AppIconName, Icon> = {
  email: EnvelopeIcon,
  password: LockKeyIcon,
  showPassword: EyeIcon,
  hidePassword: EyeSlashIcon,
};

type AppIconProps = {
  name: AppIconName;
  size?: number;
  color?: string;
};

export function AppIcon({
  name,
  size = 20,
  color = tokens.colors.muted,
}: AppIconProps) {
  const IconComponent = iconComponents[name];
  return <IconComponent size={size} color={color} weight="regular" />;
}
