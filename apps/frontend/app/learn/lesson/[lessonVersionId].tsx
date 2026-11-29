import { ProtectedRoute } from '../../../src/components/auth-guard';
import LessonPlayerPage from '../../../src/pages/learning/lesson-player-page';

export default function LearnLessonRoute() {
  return (
    <ProtectedRoute>
      <LessonPlayerPage />
    </ProtectedRoute>
  );
}
