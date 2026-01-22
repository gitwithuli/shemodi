import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, listings, users, categories, locations } from '@/lib/db';
import { eq, and, sql } from 'drizzle-orm';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: { id: string };
}

const updateListingSchema = z.object({
  titleKa: z.string().min(1).max(255).optional(),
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
  price: z.number().positive().optional(),
  currency: z.enum(['GEL', 'TRY', 'AZN', 'AMD', 'USD', 'EUR']).optional(),
  status: z.enum(['active', 'pending', 'sold', 'hidden']).optional(),
  images: z.array(z.string()).optional(),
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

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = params;
    const db = getDb();

    const isSlug = !id.includes('-') || id.length < 36;
    const whereCondition = isSlug
      ? eq(listings.slug, id)
      : eq(listings.id, id);

    const [listing] = await db
      .select({
        id: listings.id,
        slug: listings.slug,
        titleKa: listings.titleKa,
        titleTr: listings.titleTr,
        titleRu: listings.titleRu,
        titleAz: listings.titleAz,
        titleEn: listings.titleEn,
        titleHy: listings.titleHy,
        descriptionKa: listings.descriptionKa,
        descriptionTr: listings.descriptionTr,
        descriptionRu: listings.descriptionRu,
        descriptionAz: listings.descriptionAz,
        descriptionEn: listings.descriptionEn,
        descriptionHy: listings.descriptionHy,
        price: listings.price,
        currency: listings.currency,
        status: listings.status,
        images: listings.images,
        thumbnail: listings.thumbnail,
        metadata: listings.metadata,
        make: listings.make,
        model: listings.model,
        year: listings.year,
        mileage: listings.mileage,
        fuelType: listings.fuelType,
        transmission: listings.transmission,
        propertyType: listings.propertyType,
        rooms: listings.rooms,
        areaSqm: listings.areaSqm,
        floor: listings.floor,
        totalFloors: listings.totalFloors,
        viewsCount: listings.viewsCount,
        favoritesCount: listings.favoritesCount,
        promotedUntil: listings.promotedUntil,
        createdAt: listings.createdAt,
        updatedAt: listings.updatedAt,
        userId: listings.userId,
        categoryId: listings.categoryId,
        locationId: listings.locationId,
        categorySlug: categories.slug,
        categoryNameKa: categories.nameKa,
        categoryNameEn: categories.nameEn,
        locationSlug: locations.slug,
        locationNameKa: locations.nameKa,
        locationNameEn: locations.nameEn,
        locationKind: locations.kind,
        sellerName: users.name,
        sellerImage: users.image,
        sellerVerified: users.verified,
        sellerType: users.type,
      })
      .from(listings)
      .leftJoin(categories, eq(listings.categoryId, categories.id))
      .leftJoin(locations, eq(listings.locationId, locations.id))
      .leftJoin(users, eq(listings.userId, users.id))
      .where(whereCondition)
      .limit(1);

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    await db
      .update(listings)
      .set({ viewsCount: sql`${listings.viewsCount} + 1` })
      .where(eq(listings.id, listing.id));

    return NextResponse.json(listing);
  } catch (error) {
    console.error('Error fetching listing:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const validation = updateListingSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    const db = getDb();

    const [existing] = await db
      .select({ userId: listings.userId })
      .from(listings)
      .where(eq(listings.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    if (existing.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const data = validation.data;
    const [updated] = await db
      .update(listings)
      .set({
        ...data,
        thumbnail: data.images?.[0] || undefined,
        updatedAt: new Date(),
      })
      .where(and(eq(listings.id, id), eq(listings.userId, session.user.id)))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating listing:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const db = getDb();

    const [existing] = await db
      .select({ userId: listings.userId })
      .from(listings)
      .where(eq(listings.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    if (existing.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await db
      .delete(listings)
      .where(and(eq(listings.id, id), eq(listings.userId, session.user.id)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting listing:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
