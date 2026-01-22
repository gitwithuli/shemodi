import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, listings, users, categories, locations } from '@/lib/db';
import { eq, desc, and, gte, lte, ilike, sql, or } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { rateLimit, RATE_LIMITS, getClientIp, rateLimitResponse } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const createListingSchema = z.object({
  categoryId: z.number(),
  locationId: z.number(),
  titleKa: z.string().min(1).max(255),
  titleTr: z.string().optional(),
  titleRu: z.string().optional(),
  titleAz: z.string().optional(),
  titleEn: z.string().optional(),
  titleHy: z.string().optional(),
  descriptionKa: z.string().optional(),
  descriptionTr: z.string().optional(),
  descriptionRu: z.string().optional(),
  descriptionAz: z.string().optional(),
  descriptionEn: z.string().optional(),
  descriptionHy: z.string().optional(),
  price: z.number().positive(),
  currency: z.enum(['GEL', 'TRY', 'AZN', 'AMD', 'USD', 'EUR']).default('GEL'),
  images: z.array(z.string()).default([]),
  metadata: z.record(z.unknown()).optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  year: z.number().optional(),
  mileage: z.number().optional(),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
  propertyType: z.string().optional(),
  rooms: z.number().optional(),
  areaSqm: z.number().optional(),
  floor: z.number().optional(),
  totalFloors: z.number().optional(),
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const offset = (page - 1) * limit;

    const categorySlug = searchParams.get('category');
    const locationSlug = searchParams.get('location');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const query = searchParams.get('q');
    const sortBy = searchParams.get('sort') || 'newest';

    const db = getDb();

    const conditions = [eq(listings.status, 'active')];

    if (categorySlug) {
      const [category] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, categorySlug))
        .limit(1);
      if (category) {
        conditions.push(eq(listings.categoryId, category.id));
      }
    }

    if (locationSlug) {
      const [location] = await db
        .select({ id: locations.id })
        .from(locations)
        .where(eq(locations.slug, locationSlug))
        .limit(1);
      if (location) {
        conditions.push(eq(listings.locationId, location.id));
      }
    }

    if (minPrice) {
      conditions.push(gte(listings.price, parseInt(minPrice)));
    }

    if (maxPrice) {
      conditions.push(lte(listings.price, parseInt(maxPrice)));
    }

    if (query) {
      conditions.push(
        or(
          ilike(listings.titleKa, `%${query}%`),
          ilike(listings.titleTr, `%${query}%`),
          ilike(listings.titleRu, `%${query}%`),
          ilike(listings.titleEn, `%${query}%`),
          ilike(listings.make, `%${query}%`),
          ilike(listings.model, `%${query}%`)
        )!
      );
    }

    const orderBy = sortBy === 'price-asc'
      ? listings.price
      : sortBy === 'price-desc'
        ? desc(listings.price)
        : desc(listings.createdAt);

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
        thumbnail: listings.thumbnail,
        images: listings.images,
        make: listings.make,
        model: listings.model,
        year: listings.year,
        mileage: listings.mileage,
        propertyType: listings.propertyType,
        rooms: listings.rooms,
        areaSqm: listings.areaSqm,
        viewsCount: listings.viewsCount,
        favoritesCount: listings.favoritesCount,
        promotedUntil: listings.promotedUntil,
        createdAt: listings.createdAt,
        categorySlug: categories.slug,
        locationSlug: locations.slug,
        locationNameKa: locations.nameKa,
        locationNameEn: locations.nameEn,
        sellerName: users.name,
        sellerImage: users.image,
        sellerVerified: users.verified,
      })
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(locations, eq(listings.locationId, locations.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(listings)
      .where(and(...conditions));

    return NextResponse.json({
      listings: results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ip = getClientIp(request);
    const limit = rateLimit(`listing:${session.user.id}:${ip}`, RATE_LIMITS.listing);
    if (!limit.success) {
      return rateLimitResponse(limit.resetIn);
    }

    const body = await request.json();
    const validation = createListingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    const data = validation.data;
    const slug = `${slugify(data.titleKa)}-${uuidv4().slice(0, 8)}`;

    const db = getDb();
    const [listing] = await db
      .insert(listings)
      .values({
        ...data,
        slug,
        userId: session.user.id,
        thumbnail: data.images[0] || null,
        status: 'active',
      })
      .returning();

    return NextResponse.json(listing, { status: 201 });
  } catch (error) {
    console.error('Error creating listing:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
