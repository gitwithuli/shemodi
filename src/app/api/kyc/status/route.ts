import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, kycVerifications, users } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();

    const [user] = await db
      .select({
        verified: users.verified,
        kycApprovedAt: users.kycApprovedAt,
      })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    if (user?.verified && user?.kycApprovedAt) {
      return NextResponse.json({
        status: 'approved',
        verified: true,
        verifiedAt: user.kycApprovedAt,
      });
    }

    const [latestKyc] = await db
      .select({
        id: kycVerifications.id,
        status: kycVerifications.status,
        createdAt: kycVerifications.createdAt,
        verifiedAt: kycVerifications.verifiedAt,
        rejectionReason: kycVerifications.rejectionReason,
      })
      .from(kycVerifications)
      .where(eq(kycVerifications.userId, session.user.id))
      .orderBy(desc(kycVerifications.createdAt))
      .limit(1);

    if (!latestKyc) {
      return NextResponse.json({
        status: 'not_started',
        verified: false,
      });
    }

    return NextResponse.json({
      status: latestKyc.status,
      verified: latestKyc.status === 'approved',
      verifiedAt: latestKyc.verifiedAt,
      rejectionReason: latestKyc.rejectionReason,
      createdAt: latestKyc.createdAt,
    });
  } catch (error) {
    console.error('Error fetching KYC status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
