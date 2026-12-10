import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useDispatch } from 'react-redux';
import { api } from '../../services/api';
import * as auth from '../../services/auth-api';
import type { LoginValues, RegistrationValues } from './auth-schema';

type Status = 'restoring' | 'anonymous' | 'authenticated';
interface AuthContextValue {
  status: Status;
  accessToken?: string;
  signIn: (values: LoginValues) => Promise<void>;
  signUp: (values: RegistrationValues) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('restoring');
  const [accessToken, setAccessToken] = useState<string>();
  const generation = useRef(0);
  const dispatch = useDispatch();
  useEffect(() => {
    const current = ++generation.current;
    void auth
      .restoreSession()
      .then((result) => {
        if (generation.current === current) {
          setAccessToken(result.accessToken);
          setStatus('authenticated');
        }
      })
      .catch(() => {
        if (generation.current === current) setStatus('anonymous');
      });
    return () => {
      generation.current++;
    };
  }, []);
  useEffect(() => {
    if (status !== 'authenticated') return;
    const current = generation.current;
    const timer = setTimeout(() => {
      void auth
        .restoreSession()
        .then((result) => {
          if (generation.current === current)
            setAccessToken(result.accessToken);
        })
        .catch(() => {
          if (generation.current === current) {
            generation.current++;
            setAccessToken(undefined);
            setStatus('anonymous');
            dispatch(api.util.resetApiState());
          }
        });
    }, 14 * 60000);
    return () => clearTimeout(timer);
  }, [accessToken, status, dispatch]);
  async function signIn(values: LoginValues) {
    const current = ++generation.current;
    const result = await auth.login(values);
    if (generation.current !== current) return;
    dispatch(api.util.resetApiState());
    setAccessToken(result.accessToken);
    setStatus('authenticated');
  }
  async function signUp(values: RegistrationValues) {
    await auth.register(values);
  }
  async function signOut() {
    const token = accessToken;
    if (!token) return;
    const current = ++generation.current;
    try {
      await auth.logout(token);
    } catch (error) {
      if (generation.current === current) generation.current--;
      throw error;
    }
    if (generation.current === current) {
      setAccessToken(undefined);
      setStatus('anonymous');
      dispatch(api.util.resetApiState());
    }
  }
  return (
    <AuthContext.Provider
      value={{
        status,
        accessToken,
        signIn,
        signUp,
        verifyEmail: auth.verifyEmail,
        resendVerification: auth.resendVerification,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider is required');
  return context;
}
