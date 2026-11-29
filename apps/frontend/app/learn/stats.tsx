import { ProtectedRoute } from '../../src/components/auth-guard';
import LearningStatsPage from '../../src/pages/learning/learning-stats-page';

export default function LearningStatsRoute() {
  return (
    <ProtectedRoute>
      <LearningStatsPage />
    </ProtectedRoute>
  );
}
