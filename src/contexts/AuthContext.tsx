'use client';

import { SessionProvider, useSession, signIn, signOut } from 'next-auth/react';
import { ReactNode, createContext, useContext } from 'react';
import type { Session } from 'next-auth';

interface AuthContextValue {
  session: Session | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  signIn: typeof signIn;
  signOut: typeof signOut;
  isAuthenticated: boolean;
  isLoading: boolean;
  user: Session['user'] | null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function AuthContextProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  const value: AuthContextValue = {
    session,
    status,
    signIn,
    signOut,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    user: session?.user ?? null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
  session?: Session | null;
}

export function AuthProvider({ children, session }: AuthProviderProps) {
  return (
    <SessionProvider session={session}>
      <AuthContextProvider>{children}</AuthContextProvider>
    </SessionProvider>
  );
}
