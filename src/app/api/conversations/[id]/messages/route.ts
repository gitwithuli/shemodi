import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, conversations, messages } from '@/lib/db';
import { eq, or, and, desc, isNull, lt } from 'drizzle-orm';
import { z } from 'zod';
import { rateLimit, RATE_LIMITS, getClientIp, rateLimitResponse } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: { id: string };
}

const sendMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const db = getDb();
    const userId = session.user.id;

    const url = new URL(request.url);
    const cursor = url.searchParams.get('cursor');
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '50'), 100);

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

    const isBuyer = conversation.buyerId === userId;
    const deletedAt = isBuyer ? conversation.buyerDeletedAt : conversation.sellerDeletedAt;

    const whereConditions = [
      eq(messages.conversationId, id),
      isNull(messages.deletedAt),
    ];

    if (deletedAt) {
      whereConditions.push(lt(messages.createdAt!, deletedAt));
    }

    if (cursor) {
      const cursorDate = new Date(cursor);
      whereConditions.push(lt(messages.createdAt!, cursorDate));
    }

    const messageList = await db
      .select({
        id: messages.id,
        content: messages.content,
        senderId: messages.senderId,
        readAt: messages.readAt,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(and(...whereConditions))
      .orderBy(desc(messages.createdAt))
      .limit(limit + 1);

    const hasMore = messageList.length > limit;
    const returnedMessages = hasMore ? messageList.slice(0, limit) : messageList;
    const nextCursor = hasMore && returnedMessages.length > 0
      ? returnedMessages[returnedMessages.length - 1].createdAt?.toISOString()
      : null;

    const formattedMessages = returnedMessages.map((msg) => ({
      ...msg,
      isFromMe: msg.senderId === userId,
    }));

    return NextResponse.json({
      messages: formattedMessages.reverse(),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const ip = getClientIp(request);
    const limit = rateLimit(`messaging:${session.user.id}:${ip}`, RATE_LIMITS.messaging);
    if (!limit.success) {
      return rateLimitResponse(limit.resetIn);
    }

    const { id } = params;
    const body = await request.json();
    const validation = sendMessageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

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

    const [newMessage] = await db
      .insert(messages)
      .values({
        conversationId: id,
        senderId: userId,
        content: validation.data.content,
      })
      .returning();

    const isBuyer = conversation.buyerId === userId;
    await db
      .update(conversations)
      .set({
        lastMessageAt: new Date(),
        ...(isBuyer ? { buyerDeletedAt: null } : { sellerDeletedAt: null }),
      })
      .where(eq(conversations.id, id));

    return NextResponse.json({
      ...newMessage,
      isFromMe: true,
    }, { status: 201 });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
