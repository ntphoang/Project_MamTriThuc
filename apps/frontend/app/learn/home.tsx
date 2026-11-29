import { ProtectedRoute } from '../../src/components/auth-guard';
import LearningHomePage from '../../src/pages/learning/learning-home-page';

export default function LearningHomeRoute() {
  return (
    <ProtectedRoute>
      <LearningHomePage />
    </ProtectedRoute>
  );
}
