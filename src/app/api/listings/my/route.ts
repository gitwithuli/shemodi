import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, listings, categories, locations } from '@/lib/db';
import { eq, desc, and, sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const offset = (page - 1) * limit;
    const status = searchParams.get('status');

    const db = getDb();

    const conditions = [eq(listings.userId, session.user.id)];
    if (status) {
      conditions.push(eq(listings.status, status as 'active' | 'pending' | 'sold' | 'hidden'));
    }

    const results = await db
      .select({
        id: listings.id,
        slug: listings.slug,
        titleKa: listings.titleKa,
        titleTr: listings.titleTr,
        titleRu: listings.titleRu,
        titleAz: listings.titleAz,
        titleEn: listings.titleEn,
        titleHy: listings.titleHy,
        price: listings.price,
        currency: listings.currency,
        status: listings.status,
        thumbnail: listings.thumbnail,
        images: listings.images,
        make: listings.make,
        model: listings.model,
        year: listings.year,
        viewsCount: listings.viewsCount,
        favoritesCount: listings.favoritesCount,
        promotedUntil: listings.promotedUntil,
        createdAt: listings.createdAt,
        categorySlug: categories.slug,
        categoryNameKa: categories.nameKa,
        categoryNameEn: categories.nameEn,
        locationSlug: locations.slug,
        locationNameKa: locations.nameKa,
        locationNameEn: locations.nameEn,
      })
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(locations, eq(listings.locationId, locations.id))
      .where(and(...conditions))
      .orderBy(desc(listings.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(listings)
      .where(and(...conditions));

    const [stats] = await db
      .select({
        active: sql<number>`count(*) filter (where status = 'active')::int`,
        pending: sql<number>`count(*) filter (where status = 'pending')::int`,
        sold: sql<number>`count(*) filter (where status = 'sold')::int`,
        hidden: sql<number>`count(*) filter (where status = 'hidden')::int`,
      })
      .from(listings)
      .where(eq(listings.userId, session.user.id));

    return NextResponse.json({
      listings: results,
      stats,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching user listings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
