"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useMutation, useLazyQuery } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { getToken, setToken, removeToken } from "@/lib/auth-token";
import {
  LOGIN_MUTATION,
  REGISTER_MUTATION,
  ME_QUERY,
} from "@/lib/graphql-operations";

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [loginMutation] = useMutation<{ login: { accessToken: string } }>(
    LOGIN_MUTATION
  );
  const [registerMutation] = useMutation<{
    register: { id: string; email: string; name: string };
  }>(REGISTER_MUTATION);
  const [fetchMe] = useLazyQuery<{ me: User }>(ME_QUERY, {
    fetchPolicy: "network-only",
  });

  // Check existing token on mount
  useEffect(() => {
    const token = getToken();
    if (token) {
      fetchMe()
        .then(({ data }) => {
          if (data?.me) {
            setUser(data.me);
          } else {
            removeToken();
          }
        })
        .catch(() => {
          removeToken();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [fetchMe]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await loginMutation({
        variables: { input: { email, password } },
      });
      const token = data?.login?.accessToken;
      if (!token) throw new Error("Login failed");
      setToken(token);
      const { data: meData } = await fetchMe();
      if (meData?.me) setUser(meData.me);
      router.push("/dashboard");
    },
    [loginMutation, fetchMe, router]
  );

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      await registerMutation({
        variables: { input: { email, password, name } },
      });
      // Auto-login after registration
      await login(email, password);
    },
    [registerMutation, login]
  );

  const logout = useCallback(() => {
    removeToken();
    setUser(null);
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
