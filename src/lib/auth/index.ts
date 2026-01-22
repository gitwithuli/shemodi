import NextAuth, { NextAuthResult } from 'next-auth';
import Google from 'next-auth/providers/google';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { accounts, sessions, users, verificationTokens } from '@/lib/db/schema';

let authInstance: NextAuthResult | null = null;

function initAuth(): NextAuthResult {
  if (authInstance) return authInstance;

  // Dynamic import to avoid build-time evaluation
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { db } = require('@/lib/db');

  authInstance = NextAuth({
    adapter: DrizzleAdapter(db(), {
      usersTable: users,
      accountsTable: accounts,
      sessionsTable: sessions,
      verificationTokensTable: verificationTokens,
    }),
    providers: [
      Google({
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      }),
    ],
    pages: {
      signIn: '/login',
      error: '/login',
    },
    callbacks: {
      session({ session, user }) {
        if (session.user) {
          session.user.id = user.id;
        }
        return session;
      },
    },
    session: {
      strategy: 'database',
    },
    trustHost: true,
  });

  return authInstance;
}

export const handlers = {
  GET: (request: Parameters<NextAuthResult['handlers']['GET']>[0]) => initAuth().handlers.GET(request),
  POST: (request: Parameters<NextAuthResult['handlers']['POST']>[0]) => initAuth().handlers.POST(request),
};

export function signIn(...args: Parameters<NextAuthResult['signIn']>) {
  return initAuth().signIn(...args);
}

export function signOut(...args: Parameters<NextAuthResult['signOut']>) {
  return initAuth().signOut(...args);
}

export function auth() {
  return initAuth().auth();
}

export type { Session } from 'next-auth';
