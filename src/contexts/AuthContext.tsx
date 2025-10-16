import { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import type { AuthContextType, AuthProviderProps, User } from '../models/models';
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const checkAuth = () => {
      const authenticated = authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      if (authenticated) {
        const userData = authService.getUser();
        setUser(userData);
      }
      setLoading(false);
    };
    checkAuth();
  }, []);
  const login = async (username: string, password: string) => {
    try {
      const data = await authService.login(username, password);
      setUser(data.user);
      setIsAuthenticated(true);
      return { success: true, data };
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Erro ao fazer login';
      return { 
        success: false, 
        error: errorMessage
      };
    }
  };
  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };
  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
  };
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
export default AuthContext;
