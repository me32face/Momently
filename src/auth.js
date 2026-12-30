import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { isAdminEmail } from '@/lib/auth/email';

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: 'select_account',
        },
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== 'google' || !user?.email || !account?.providerAccountId) {
        return false;
      }

      try {
        await connectDB();
        const normalizedEmail = user.email.trim().toLowerCase();

        const dbUser = await User.findOneAndUpdate(
          { email: normalizedEmail },
          {
            $set: {
              name: (user.name || '').trim().slice(0, 120),
              image: user.image || '',
              googleId: account.providerAccountId,
            },
            $setOnInsert: {
              email: normalizedEmail,
              preferredLang: 'en',
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        user.id = dbUser._id.toString();
        return true;
      } catch (error) {
        console.error('Auth signIn DB error:', error?.message || 'Unknown error');
        return false;
      }
    },

    async jwt({ token, user }) {
      if (user?.id) {
        token.userId = user.id;
      }
      if (user?.email) {
        token.email = user.email.trim().toLowerCase();
      }
      return token;
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.userId || null;
        session.user.email = token.email || session.user.email || '';
        session.user.isAdmin = isAdminEmail(session.user.email);
      }
      return session;
    },
  },
});
