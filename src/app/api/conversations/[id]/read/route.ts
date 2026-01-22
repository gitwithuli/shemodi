import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, conversations, messages } from '@/lib/db';
import { eq, or, and, ne, isNull } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: { id: string };
}

export async function POST(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const db = getDb();
    const userId = session.user.id;

    const [conversation] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.id, id),
          or(
            eq(conversations.buyerId, userId),
            eq(conversations.sellerId, userId)
          )
        )
      )
      .limit(1);

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const now = new Date();
    const isBuyer = conversation.buyerId === userId;

    await db
      .update(conversations)
      .set(isBuyer ? { buyerLastReadAt: now } : { sellerLastReadAt: now })
      .where(eq(conversations.id, id));

    await db
      .update(messages)
      .set({ readAt: now })
      .where(
        and(
          eq(messages.conversationId, id),
          ne(messages.senderId, userId),
          isNull(messages.readAt)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
