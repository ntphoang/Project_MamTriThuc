import { AuthLayout } from '../src/layouts/app-shell';
import { EnvelopeSimple } from 'phosphor-react-native';
import { AppText, Button, PageHeader, TextInput } from '../src/design-system/components';
export default function AuthPreview() {
  return (
    <AuthLayout>
      <PageHeader title="Chào mừng bạn" description="Cùng bắt đầu hành trình với con." />
      <TextInput
        label="Email"
        leadingIcon={EnvelopeSimple}
        placeholder="ten@example.com"
        keyboardType="email-address"
      />
      <Button onPress={() => undefined}>Tiếp tục</Button>
      <AppText variant="caption">Không có dữ liệu hoặc kết nối production trong preview.</AppText>
    </AuthLayout>
  );
}
