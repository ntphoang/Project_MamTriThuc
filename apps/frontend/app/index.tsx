import { Redirect } from 'expo-router';

export default function PlaceholderScreen() {
  return <Redirect href="/auth/login" />;
}
