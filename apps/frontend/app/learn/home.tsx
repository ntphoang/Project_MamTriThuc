import { ProtectedRoute } from '../../src/components/auth-guard';
import ParentLearningCatalogPage from '../../src/pages/learning/parent-learning-catalog-page';

export default function LearningHomeRoute() {
  return (
    <ProtectedRoute>
      <ParentLearningCatalogPage activeKey="home" />
    </ProtectedRoute>
  );
}
