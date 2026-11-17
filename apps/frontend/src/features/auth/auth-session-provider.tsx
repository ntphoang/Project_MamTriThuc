import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getCurrentSession } from '../../services/auth-service';
import { supabaseClient } from '../../services/supabase-client';

type AuthSessionContextValue = {
  session: Session | null;
  isLoading: boolean;
  hasSessionExpired: boolean;
  clearSessionExpired: () => void;
};

const AuthSessionContext = createContext<AuthSessionContextValue | undefined>(undefined);

export function AuthSessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSessionExpired, setHasSessionExpired] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let hasRestoredSession = false;
    void getCurrentSession().then((currentSession) => {
      if (!isMounted) return;
      setSession(currentSession);
      hasRestoredSession = Boolean(currentSession);
      setIsLoading(false);
    });
    const subscription = supabaseClient?.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      if (event === 'SIGNED_OUT' && hasRestoredSession && !nextSession) setHasSessionExpired(true);
      if (nextSession) {
        hasRestoredSession = true;
        setHasSessionExpired(false);
      }
      setSession(nextSession);
      setIsLoading(false);
    }).data.subscription;
    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      session,
      isLoading,
      hasSessionExpired,
      clearSessionExpired: () => setHasSessionExpired(false),
    }),
    [hasSessionExpired, isLoading, session],
  );
  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSessionContext() {
  const value = useContext(AuthSessionContext);
  if (!value) throw new Error('useAuthSession phải được dùng trong AuthSessionProvider.');
  return value;
}
