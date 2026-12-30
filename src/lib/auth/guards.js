import { NextResponse } from 'next/server';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { isAdminEmail } from '@/lib/auth/email';

export { isAdminEmail, sanitizeCallbackUrl } from '@/lib/auth/email';

/**
 * Returns the verified server session user matched against MongoDB, or null.
 */
export async function getSessionUser() {
  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase();
  const userId = session?.user?.id;

  if (!session?.user || !email || !userId) {
    return null;
  }

  await connectDB();
  const dbUser = await User.findById(userId)
    .select('_id email name image preferredLang')
    .lean();

  if (!dbUser || dbUser.email !== email) {
    return null;
  }

  return {
    id: dbUser._id.toString(),
    email: dbUser.email,
    name: dbUser.name || '',
    image: dbUser.image || '',
    preferredLang: dbUser.preferredLang || 'en',
    isAdmin: isAdminEmail(dbUser.email),
  };
}

/**
 * Server Component guard: requires a valid signed-in user.
 */
export async function requirePageUser(callbackUrl = '/dashboard') {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

/**
 * Server Component guard: requires an authenticated user matching ADMIN_EMAIL.
 */
export async function requireAdminPage(callbackUrl = '/admin/themes') {
  const user = await requirePageUser(callbackUrl);
  if (!user.isAdmin) {
    return { allowed: false, user };
  }
  return { allowed: true, user };
}

/**
 * Route Handler guard: requires a valid signed-in user.
 */
export async function requireApiUser() {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }
  return { user, errorResponse: null };
}

/**
 * Route Handler guard: requires an authenticated user matching ADMIN_EMAIL.
 */
export async function requireApiAdmin() {
  const { user, errorResponse } = await requireApiUser();
  if (errorResponse) {
    return { user: null, errorResponse };
  }
  if (!user.isAdmin) {
    return {
      user: null,
      errorResponse: NextResponse.json({ error: 'Admin access required.' }, { status: 403 }),
    };
  }
  return { user, errorResponse: null };
}
