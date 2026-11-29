import { ProtectedRoute } from '../../src/components/auth-guard';
import LearningSettingsPage from '../../src/pages/learning/learning-settings-page';

export default function LearningSettingsRoute() {
  return (
    <ProtectedRoute>
      <LearningSettingsPage />
    </ProtectedRoute>
  );
}
