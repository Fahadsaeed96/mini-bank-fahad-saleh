import { createContext, useContext, useState, useEffect } from "react";
import { login, register } from "../api/auth";
import authApi from "../api/auth";
import storage from "../api/storage";

interface UserInfo {
  username: string;
  image: string;
  password: string;
}

interface AuthContextType {
  user: any;
  isLoading: boolean;
  error: string | null;
  login: (userInfo: UserInfo) => Promise<any>;
  register: (userInfo: UserInfo) => Promise<any>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  error: null,
  login: async (userInfo: UserInfo) => {},
  register: async (userInfo: UserInfo) => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loginUser = async (userInfo: UserInfo) => {
    try {
      setError(null);
      const response = await login(userInfo);
      await storage.storeToken(response.token);
      const userProfile = await authApi.getMe();
      setUser(userProfile);
      return userProfile;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed";
      setError(errorMessage);
      throw err;
    }
  };

  const registerUser = async (userInfo: UserInfo) => {
    try {
      setError(null);
      const response = await register(userInfo);
      await storage.storeToken(response.token);
      const userProfile = await authApi.getMe();
      setUser(userProfile);
      return userProfile;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Registration failed";
      setError(errorMessage);
      throw err;
    }
  };

  const logoutUser = async () => {
    await storage.deleteToken();
    setUser(null);
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = await storage.getToken();
        if (token) {
          const profile = await authApi.getMe();
          setUser(profile);
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load user";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const value = {
    user,
    isLoading,
    error,
    login: loginUser,
    register: registerUser,
    logout: logoutUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
