import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, conversations, messages } from '@/lib/db';
import { eq, or, and, ne, isNull, gt, sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    const userId = session.user.id;

    const userConversations = await db
      .select({
        id: conversations.id,
        buyerId: conversations.buyerId,
        sellerId: conversations.sellerId,
        buyerLastReadAt: conversations.buyerLastReadAt,
        sellerLastReadAt: conversations.sellerLastReadAt,
        buyerDeletedAt: conversations.buyerDeletedAt,
        sellerDeletedAt: conversations.sellerDeletedAt,
      })
      .from(conversations)
      .where(
        or(
          and(eq(conversations.buyerId, userId), isNull(conversations.buyerDeletedAt)),
          and(eq(conversations.sellerId, userId), isNull(conversations.sellerDeletedAt))
        )
      );

    let totalUnread = 0;

    for (const conv of userConversations) {
      const isBuyer = conv.buyerId === userId;
      const lastReadAt = isBuyer ? conv.buyerLastReadAt : conv.sellerLastReadAt;

      const whereConditions = [
        eq(messages.conversationId, conv.id),
        ne(messages.senderId, userId),
        isNull(messages.deletedAt),
      ];

      if (lastReadAt) {
        whereConditions.push(gt(messages.createdAt!, lastReadAt));
      }

      const [result] = await db
        .select({ count: sql<number>`count(*)` })
        .from(messages)
        .where(and(...whereConditions));

      totalUnread += Number(result?.count || 0);
    }

    return NextResponse.json({ unreadCount: totalUnread });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
