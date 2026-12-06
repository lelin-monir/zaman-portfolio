import { createContext, useContext } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { login as apiLogin, logout as apiLogout, me, type AdminUser } from './api';

type AuthCtx = {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['me'], queryFn: me, retry: false, staleTime: 60_000 });
  const loginMut = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => apiLogin({ email, password }),
    onSuccess: (res) => qc.setQueryData(['me'], res),
  });
  const logoutMut = useMutation({
    mutationFn: apiLogout,
    onSuccess: () => qc.setQueryData(['me'], null),
  });

  const value: AuthCtx = {
    user: q.data?.data.user ?? null,
    loading: q.isLoading,
    login: async (email, password) => { await loginMut.mutateAsync({ email, password }); },
    logout: async () => { await logoutMut.mutateAsync(); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used within AuthProvider');
  return v;
}
