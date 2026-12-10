import { useHealthQuery } from '../../services/api';
export function useApiHealth() {
  const { isFetching, isError, refetch } = useHealthQuery();
  const status = isFetching ? 'loading' : isError ? 'error' : 'ready';
  return { status, retry: () => void refetch() };
}
