import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, listings, users } from '@/lib/db';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'login_required', message: 'Login to see phone number' },
        { status: 401 }
      );
    }

    const db = getDb();

    const [currentUser] = await db
      .select({
        verified: users.verified,
        kycApprovedAt: users.kycApprovedAt,
      })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    if (!currentUser?.verified || !currentUser?.kycApprovedAt) {
      return NextResponse.json(
        { error: 'verification_required', message: 'Verify your account to see phone numbers' },
        { status: 403 }
      );
    }

    const { id } = params;

    const isSlug = !id.includes('-') || id.length < 36;
    const whereCondition = isSlug
      ? eq(listings.slug, id)
      : eq(listings.id, id);

    const [listing] = await db
      .select({
        userId: listings.userId,
      })
      .from(listings)
      .where(whereCondition)
      .limit(1);

    if (!listing || !listing.userId) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    const [seller] = await db
      .select({
        phone: users.phone,
        name: users.name,
      })
      .from(users)
      .where(eq(users.id, listing.userId))
      .limit(1);

    if (!seller?.phone) {
      return NextResponse.json(
        { error: 'no_phone', message: 'Seller has not provided a phone number' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      phone: seller.phone,
      sellerName: seller.name,
    });
  } catch (error) {
    console.error('Error fetching seller phone:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
