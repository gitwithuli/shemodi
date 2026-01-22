import { NextResponse } from 'next/server';
import { db as getDb, users, listings } from '@/lib/db';
import { eq, count, and } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = params;

    const db = getDb();

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        image: users.image,
        type: users.type,
        verified: users.verified,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const [{ listingsCount }] = await db
      .select({ listingsCount: count() })
      .from(listings)
      .where(and(eq(listings.userId, id), eq(listings.status, 'active')));

    return NextResponse.json({
      ...user,
      listingsCount,
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
