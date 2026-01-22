import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, kycVerifications, users } from '@/lib/db';
import { eq, desc } from 'drizzle-orm';
import crypto from 'crypto';
import { rateLimit, RATE_LIMITS, getClientIp, rateLimitResponse } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

function generateSumsubSignature(ts: number, httpMethod: string, path: string, body: string) {
  const secretKey = process.env.SUMSUB_SECRET_KEY || '';
  const data = ts + httpMethod + path + body;
  return crypto.createHmac('sha256', secretKey).update(data).digest('hex');
}

async function createSumsubApplicant(userId: string, email: string) {
  const appToken = process.env.SUMSUB_APP_TOKEN;
  const secretKey = process.env.SUMSUB_SECRET_KEY;

  if (!appToken || !secretKey) {
    return { applicantId: `mock-${userId}`, accessToken: `mock-token-${Date.now()}` };
  }

  const ts = Math.floor(Date.now() / 1000);
  const path = '/resources/applicants?levelName=basic-kyc-level';
  const body = JSON.stringify({ externalUserId: userId, email });

  const signature = generateSumsubSignature(ts, 'POST', path, body);

  const response = await fetch(`https://api.sumsub.com${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-App-Token': appToken,
      'X-App-Access-Ts': ts.toString(),
      'X-App-Access-Sig': signature,
    },
    body,
  });

  if (!response.ok) {
    throw new Error('Failed to create Sumsub applicant');
  }

  const applicant = await response.json();
  return { applicantId: applicant.id, accessToken: null };
}

async function getSumsubAccessToken(applicantId: string) {
  const appToken = process.env.SUMSUB_APP_TOKEN;
  const secretKey = process.env.SUMSUB_SECRET_KEY;

  if (!appToken || !secretKey) {
    return `mock-access-token-${Date.now()}`;
  }

  const ts = Math.floor(Date.now() / 1000);
  const path = `/resources/accessTokens?userId=${applicantId}&levelName=basic-kyc-level`;

  const signature = generateSumsubSignature(ts, 'POST', path, '');

  const response = await fetch(`https://api.sumsub.com${path}`, {
    method: 'POST',
    headers: {
      'X-App-Token': appToken,
      'X-App-Access-Ts': ts.toString(),
      'X-App-Access-Sig': signature,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get Sumsub access token');
  }

  const data = await response.json();
  return data.token;
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ip = getClientIp(request);
    const limit = rateLimit(`kyc:${session.user.id}:${ip}`, RATE_LIMITS.kyc);
    if (!limit.success) {
      return rateLimitResponse(limit.resetIn);
    }

    const db = getDb();

    const [user] = await db
      .select({ kycApprovedAt: users.kycApprovedAt })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    if (user?.kycApprovedAt) {
      return NextResponse.json({ error: 'Already verified' }, { status: 400 });
    }

    const [existingKyc] = await db
      .select()
      .from(kycVerifications)
      .where(eq(kycVerifications.userId, session.user.id))
      .orderBy(desc(kycVerifications.createdAt))
      .limit(1);

    if (existingKyc?.status === 'in_progress') {
      const accessToken = await getSumsubAccessToken(existingKyc.applicantId!);
      return NextResponse.json({
        verificationId: existingKyc.id,
        applicantId: existingKyc.applicantId,
        accessToken,
        status: existingKyc.status,
      });
    }

    const { applicantId } = await createSumsubApplicant(
      session.user.id,
      session.user.email || ''
    );

    const [verification] = await db
      .insert(kycVerifications)
      .values({
        userId: session.user.id,
        provider: 'sumsub',
        applicantId,
        status: 'in_progress',
      })
      .returning();

    const accessToken = await getSumsubAccessToken(applicantId);

    return NextResponse.json({
      verificationId: verification.id,
      applicantId,
      accessToken,
      status: 'in_progress',
    });
  } catch (error) {
    console.error('Error initiating KYC:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
