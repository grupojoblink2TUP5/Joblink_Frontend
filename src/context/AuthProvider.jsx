import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { getUserById } from '../services/userServices';
import { getTokenUser } from '../utils/jwt';
import { normalizeRole } from '../utils/enums';

const TOKEN_KEY = 'token';
const USER_KEY = 'joblink_user';

const readStoredUser = () => {
  try {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const saveUser = useCallback((profile) => {
    const normalized = {
      ...profile,
      role: normalizeRole(profile?.role),
    };
    localStorage.setItem(USER_KEY, JSON.stringify(normalized));
    setUser(normalized);
    return normalized;
  }, []);

  const refreshUser = useCallback(
    async (jwt) => {
      const currentToken = jwt || localStorage.getItem(TOKEN_KEY);

      if (!currentToken) {
        setUser(null);
        return null;
      }

      const claims = getTokenUser(currentToken);

      if (!claims?.id) {
        logout();
        return null;
      }

      const profile = await getUserById(claims.id);

      return saveUser({
        ...profile,
        role: normalizeRole(profile?.role ?? claims.role),
        email: profile?.email || claims.email,
      });
    },
    [logout, saveUser]
  );

  const login = useCallback(
    async (jwt) => {
      localStorage.setItem(TOKEN_KEY, jwt);
      setToken(jwt);
      return refreshUser(jwt);
    },
    [refreshUser]
  );

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);

      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }

      const claims = getTokenUser(storedToken);

      if (!claims?.id) {
        logout();
        if (active) setLoading(false);
        return;
      }

      try {
        await refreshUser(storedToken);
      } catch {
        // Si falla la red conservamos la sesión local; un 401 ya limpia el token.
      } finally {
        if (active) setLoading(false);
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, [logout, refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };

    window.addEventListener('joblink:unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener('joblink:unauthorized', handleUnauthorized);
  }, []);

  const role = normalizeRole(user?.role);

  const value = useMemo(
    () => ({
      user: user ? { ...user, role } : null,
      token,
      loading,
      login,
      logout,
      refreshUser,
      isAdmin: role === 'Admin',
      isRecruiter: role === 'Recruiter',
      isCandidate: role === 'Candidate',
      isStaff: role === 'Admin' || role === 'Recruiter',
    }),
    [user, role, token, loading, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
