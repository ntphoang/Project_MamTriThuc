import { ProtectedRoute } from '../../src/components/auth-guard';
import ParentLearningCatalogPage from '../../src/pages/learning/parent-learning-catalog-page';

export default function LearnRoute() {
  return (
    <ProtectedRoute>
      <ParentLearningCatalogPage activeKey="lessons" />
    </ProtectedRoute>
  );
}
