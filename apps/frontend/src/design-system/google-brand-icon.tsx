import { Image } from 'react-native';
import googleBrandIcon from '../../assets/icons/google-brand.png';

export function GoogleBrandIcon({ size = 20 }: { size?: number }) {
  return <Image source={googleBrandIcon} style={{ width: size, height: size }} />;
}
