import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // True until we know whether somebody is signed in. Prevents the wrong button from flashing.
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    authService.me()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));

    const onSessionEnded = () => setUser(null);
    window.addEventListener('session-ended', onSessionEnded);
    return () => window.removeEventListener('session-ended', onSessionEnded);
  }, []);

  const signIn = useCallback(async (details) => {
    const data = await authService.login(details);
    setUser(data.user);
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, checking, isAdmin: user?.role === 'admin', signIn, signOut }),
    [user, checking, signIn, signOut]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
