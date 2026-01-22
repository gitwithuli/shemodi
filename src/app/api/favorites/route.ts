import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, favorites, listings, categories, locations, users } from '@/lib/db';
import { eq, desc, sql } from 'drizzle-orm';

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

    const db = getDb();

    const results = await db
      .select({
        id: favorites.id,
        listingId: favorites.listingId,
        createdAt: favorites.createdAt,
        listing: {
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
          createdAt: listings.createdAt,
        },
        categorySlug: categories.slug,
        locationSlug: locations.slug,
        locationNameKa: locations.nameKa,
        locationNameEn: locations.nameEn,
        sellerName: users.name,
        sellerVerified: users.verified,
      })
      .from(favorites)
      .innerJoin(listings, eq(favorites.listingId, listings.id))
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(locations, eq(listings.locationId, locations.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(eq(favorites.userId, session.user.id))
      .orderBy(desc(favorites.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(favorites)
      .where(eq(favorites.userId, session.user.id));

    return NextResponse.json({
      favorites: results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
