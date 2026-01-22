import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, conversations, messages, users, listings } from '@/lib/db';
import { eq, or, and, desc, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { rateLimit, RATE_LIMITS, getClientIp, rateLimitResponse } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const createConversationSchema = z.object({
  listingId: z.string().uuid(),
  message: z.string().min(1).max(2000),
});

export async function GET(request: NextRequest) {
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
        listingId: conversations.listingId,
        buyerId: conversations.buyerId,
        sellerId: conversations.sellerId,
        lastMessageAt: conversations.lastMessageAt,
        buyerLastReadAt: conversations.buyerLastReadAt,
        sellerLastReadAt: conversations.sellerLastReadAt,
        createdAt: conversations.createdAt,
        listingTitle: listings.titleKa,
        listingThumbnail: listings.thumbnail,
        listingPrice: listings.price,
        listingCurrency: listings.currency,
      })
      .from(conversations)
      .leftJoin(listings, eq(conversations.listingId, listings.id))
      .where(
        and(
          or(
            eq(conversations.buyerId, userId),
            eq(conversations.sellerId, userId)
          ),
          or(
            and(eq(conversations.buyerId, userId), isNull(conversations.buyerDeletedAt)),
            and(eq(conversations.sellerId, userId), isNull(conversations.sellerDeletedAt))
          )
        )
      )
      .orderBy(desc(conversations.lastMessageAt));

    const conversationsWithParticipants = await Promise.all(
      userConversations.map(async (conv) => {
        const otherUserId = conv.buyerId === userId ? conv.sellerId : conv.buyerId;
        const isBuyer = conv.buyerId === userId;

        const [otherUser] = await db
          .select({
            id: users.id,
            name: users.name,
            image: users.image,
            verified: users.verified,
          })
          .from(users)
          .where(eq(users.id, otherUserId))
          .limit(1);

        const [lastMessage] = await db
          .select({
            id: messages.id,
            content: messages.content,
            senderId: messages.senderId,
            createdAt: messages.createdAt,
          })
          .from(messages)
          .where(
            and(
              eq(messages.conversationId, conv.id),
              isNull(messages.deletedAt)
            )
          )
          .orderBy(desc(messages.createdAt))
          .limit(1);

        const lastReadAt = isBuyer ? conv.buyerLastReadAt : conv.sellerLastReadAt;
        const hasUnread = lastMessage && lastMessage.senderId !== userId &&
          (!lastReadAt || lastMessage.createdAt! > lastReadAt);

        return {
          id: conv.id,
          listingId: conv.listingId,
          listingTitle: conv.listingTitle,
          listingThumbnail: conv.listingThumbnail,
          listingPrice: conv.listingPrice,
          listingCurrency: conv.listingCurrency,
          otherUser,
          lastMessage: lastMessage ? {
            content: lastMessage.content.substring(0, 100),
            senderId: lastMessage.senderId,
            createdAt: lastMessage.createdAt,
            isFromMe: lastMessage.senderId === userId,
          } : null,
          hasUnread,
          lastMessageAt: conv.lastMessageAt,
          createdAt: conv.createdAt,
        };
      })
    );

    return NextResponse.json(conversationsWithParticipants);
  } catch (error) {
    console.error('Error fetching conversations:', error);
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
    const limit = rateLimit(`messaging:${session.user.id}:${ip}`, RATE_LIMITS.messaging);
    if (!limit.success) {
      return rateLimitResponse(limit.resetIn);
    }

    const body = await request.json();
    const validation = createConversationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { listingId, message: messageContent } = validation.data;
    const db = getDb();
    const userId = session.user.id;

    const [listing] = await db
      .select({
        id: listings.id,
        userId: listings.userId,
      })
      .from(listings)
      .where(eq(listings.id, listingId))
      .limit(1);

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    if (listing.userId === userId) {
      return NextResponse.json({ error: 'Cannot message yourself' }, { status: 400 });
    }

    const [existingConversation] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.listingId, listingId),
          eq(conversations.buyerId, userId),
          eq(conversations.sellerId, listing.userId!)
        )
      )
      .limit(1);

    let conversationId: string;

    if (existingConversation) {
      conversationId = existingConversation.id;
      await db
        .update(conversations)
        .set({
          lastMessageAt: new Date(),
          buyerDeletedAt: null,
          sellerDeletedAt: null,
        })
        .where(eq(conversations.id, conversationId));
    } else {
      const [newConversation] = await db
        .insert(conversations)
        .values({
          listingId,
          buyerId: userId,
          sellerId: listing.userId!,
          lastMessageAt: new Date(),
        })
        .returning();

      conversationId = newConversation.id;
    }

    const [newMessage] = await db
      .insert(messages)
      .values({
        conversationId,
        senderId: userId,
        content: messageContent,
      })
      .returning();

    return NextResponse.json({
      conversationId,
      message: newMessage,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating conversation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
