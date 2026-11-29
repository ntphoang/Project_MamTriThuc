import { useState } from 'react';
import { router } from 'expo-router';
import { Button, InlineMessage, Stack } from '../design-system/components';
import { logoutParent } from '../services/auth-service';
import { clearLearningSession } from '../services/learning-session-storage';

export function SignOutButton() {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignOut() {
    setError('');
    setIsSubmitting(true);

    try {
      await logoutParent();
      await clearLearningSession();
      router.replace('/auth/login');
    } catch (signOutError) {
      setError((signOutError as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Stack gap={8}>
      {error ? <InlineMessage tone="error">{error}</InlineMessage> : null}
      <Button variant="tertiary" loading={isSubmitting} onPress={handleSignOut}>
        Đăng xuất
      </Button>
    </Stack>
  );
}
