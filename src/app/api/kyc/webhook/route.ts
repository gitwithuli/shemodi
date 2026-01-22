import { NextRequest, NextResponse } from 'next/server';
import { db as getDb, kycVerifications, users } from '@/lib/db';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

function verifyWebhookSignature(payload: string, signature: string): boolean {
  const secretKey = process.env.SUMSUB_WEBHOOK_SECRET;
  if (!secretKey) return true;

  const expectedSignature = crypto
    .createHmac('sha256', secretKey)
    .update(payload)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

interface SumsubWebhookPayload {
  type: string;
  applicantId: string;
  externalUserId: string;
  reviewResult?: {
    reviewAnswer: 'GREEN' | 'RED';
    rejectLabels?: string[];
    reviewRejectType?: string;
  };
  reviewStatus?: string;
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const signature = request.headers.get('x-payload-digest') || '';

    if (process.env.SUMSUB_WEBHOOK_SECRET && !verifyWebhookSignature(payload, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const data: SumsubWebhookPayload = JSON.parse(payload);
    const db = getDb();

    const [verification] = await db
      .select()
      .from(kycVerifications)
      .where(eq(kycVerifications.applicantId, data.applicantId))
      .limit(1);

    if (!verification) {
      return NextResponse.json({ error: 'Verification not found' }, { status: 404 });
    }

    if (data.type === 'applicantReviewed') {
      const isApproved = data.reviewResult?.reviewAnswer === 'GREEN';

      await db
        .update(kycVerifications)
        .set({
          status: isApproved ? 'approved' : 'rejected',
          verifiedAt: isApproved ? new Date() : null,
          rejectionReason: data.reviewResult?.rejectLabels?.join(', ') || null,
          rawResponse: data,
          updatedAt: new Date(),
        })
        .where(eq(kycVerifications.id, verification.id));

      if (isApproved) {
        await db
          .update(users)
          .set({
            verified: true,
            kycApprovedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, verification.userId));
      }
    } else if (data.type === 'applicantPending') {
      await db
        .update(kycVerifications)
        .set({
          status: 'in_progress',
          rawResponse: data,
          updatedAt: new Date(),
        })
        .where(eq(kycVerifications.id, verification.id));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing KYC webhook:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
