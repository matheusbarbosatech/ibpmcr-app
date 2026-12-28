import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { AdminScope, isSuperAdminAccount, resolveAdminScope } from './adminPermissions';

export interface PerfilMembro {
  id: string;
  nome_completo: string;
  telefone?: string | null;
  role: 'membro' | 'lider' | 'admin';
  ministerio?: string | null;
  membro_desde?: string | null;
  data_nascimento?: string | null;
  data_casamento?: string | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  perfil: PerfilMembro | null;
  loading: boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isLeaderOrAdmin: boolean;
  adminScope: AdminScope;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (params: {
    email: string;
    password: string;
    nomeCompleto: string;
    telefone: string;
  }) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshPerfil: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  perfil: null,
  loading: true,
  isSuperAdmin: false,
  isAdmin: false,
  isLeaderOrAdmin: false,
  adminScope: 'membro',
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
  refreshPerfil: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<PerfilMembro | null>(null);
  const [loading, setLoading] = useState(true);

  const carregarPerfil = useCallback(async (userId: string, fallbackEmail?: string) => {
    const { data, error } = await supabase
      .from('perfis')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      setPerfil(data as PerfilMembro);
    } else {
      // Fallback caso a tabela perfis ainda não tenha sido migrada
      setPerfil({
        id: userId,
        nome_completo: fallbackEmail ? fallbackEmail.split('@')[0] : 'Membro IBPMCR',
        role: 'membro',
        ministerio: 'Congregação',
      });
    }
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!active) return;
      setSession(s);
      if (s?.user) {
        carregarPerfil(s.user.id, s.user.email).finally(() => {
          if (active) setLoading(false);
        });
      } else {
        setPerfil(null);
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        carregarPerfil(nextSession.user.id, nextSession.user.email);
      } else {
        setPerfil(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [carregarPerfil]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    return { error: error ? error.message : null };
  };

  const signUp = async ({
    email,
    password,
    nomeCompleto,
    telefone,
  }: {
    email: string;
    password: string;
    nomeCompleto: string;
    telefone: string;
  }) => {
    const { error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          nome_completo: nomeCompleto.trim(),
          telefone: telefone.trim(),
        },
      },
    });
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setPerfil(null);
  };

  const refreshPerfil = async () => {
    if (session?.user) {
      await carregarPerfil(session.user.id, session.user.email);
    }
  };

  const user = session?.user ?? null;
  const isSuperAdmin = useMemo(() => isSuperAdminAccount(perfil, user?.email), [perfil, user?.email]);
  const adminScope = useMemo(() => resolveAdminScope(perfil, user?.email), [perfil, user?.email]);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        perfil,
        loading,
        isSuperAdmin,
        isAdmin: perfil?.role === 'admin',
        isLeaderOrAdmin: perfil?.role === 'admin' || perfil?.role === 'lider' || isSuperAdmin,
        adminScope,
        signIn,
        signUp,
        signOut,
        refreshPerfil,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
