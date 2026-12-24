import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { tokenStorage } from "../api/client";
import { fetchMe, login, logout } from "../api/auth";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => tokenStorage.get() !== null);

  // On first load: if a token is saved, ask the API who we are
  useEffect(() => {
    if (!tokenStorage.get()) return;

    fetchMe()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setIsLoading(false));
  }, []);

  async function signIn(email: string, password: string) {
    const { user, token } = await login({ email, password });
    tokenStorage.set(token);
    setUser(user);
  }

  async function signOut() {
    try {
      await logout();
    } catch {
      // even if the API call fails, we still log out locally
    }
    tokenStorage.clear();
    setUser(null);
    queryClient.clear(); // forget cached data of the previous user
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
