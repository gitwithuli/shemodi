import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, favorites, listings } from '@/lib/db';
import { eq, and, sql } from 'drizzle-orm';
import { rateLimit, RATE_LIMITS, getClientIp, rateLimitResponse } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: { listingId: string };
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ isFavorited: false });
    }

    const { listingId } = params;
    const db = getDb();

    const [favorite] = await db
      .select({ id: favorites.id })
      .from(favorites)
      .where(
        and(
          eq(favorites.userId, session.user.id),
          eq(favorites.listingId, listingId)
        )
      )
      .limit(1);

    return NextResponse.json({ isFavorited: !!favorite });
  } catch (error) {
    console.error('Error checking favorite:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ip = getClientIp(request);
    const limit = rateLimit(`favorites:${session.user.id}:${ip}`, RATE_LIMITS.api);
    if (!limit.success) {
      return rateLimitResponse(limit.resetIn);
    }

    const { listingId } = params;
    const db = getDb();

    const [listing] = await db
      .select({ id: listings.id })
      .from(listings)
      .where(eq(listings.id, listingId))
      .limit(1);

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    const [existing] = await db
      .select({ id: favorites.id })
      .from(favorites)
      .where(
        and(
          eq(favorites.userId, session.user.id),
          eq(favorites.listingId, listingId)
        )
      )
      .limit(1);

    if (existing) {
      return NextResponse.json({ message: 'Already favorited' });
    }

    await db.insert(favorites).values({
      userId: session.user.id,
      listingId,
    });

    await db
      .update(listings)
      .set({ favoritesCount: sql`${listings.favoritesCount} + 1` })
      .where(eq(listings.id, listingId));

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Error adding favorite:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ip = getClientIp(request);
    const limit = rateLimit(`favorites:${session.user.id}:${ip}`, RATE_LIMITS.api);
    if (!limit.success) {
      return rateLimitResponse(limit.resetIn);
    }

    const { listingId } = params;
    const db = getDb();

    const result = await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, session.user.id),
          eq(favorites.listingId, listingId)
        )
      )
      .returning({ id: favorites.id });

    if (result.length > 0) {
      await db
        .update(listings)
        .set({ favoritesCount: sql`GREATEST(${listings.favoritesCount} - 1, 0)` })
        .where(eq(listings.id, listingId));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing favorite:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
