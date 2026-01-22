import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db as getDb, conversations, users, listings } from '@/lib/db';
import { eq, or, and, isNull } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const db = getDb();
    const userId = session.user.id;

    const [conversation] = await db
      .select({
        id: conversations.id,
        listingId: conversations.listingId,
        buyerId: conversations.buyerId,
        sellerId: conversations.sellerId,
        lastMessageAt: conversations.lastMessageAt,
        buyerLastReadAt: conversations.buyerLastReadAt,
        sellerLastReadAt: conversations.sellerLastReadAt,
        buyerDeletedAt: conversations.buyerDeletedAt,
        sellerDeletedAt: conversations.sellerDeletedAt,
        createdAt: conversations.createdAt,
        listingTitle: listings.titleKa,
        listingThumbnail: listings.thumbnail,
        listingPrice: listings.price,
        listingCurrency: listings.currency,
        listingSlug: listings.slug,
      })
      .from(conversations)
      .leftJoin(listings, eq(conversations.listingId, listings.id))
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

    if (deletedAt) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const otherUserId = isBuyer ? conversation.sellerId : conversation.buyerId;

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

    return NextResponse.json({
      id: conversation.id,
      listingId: conversation.listingId,
      listingTitle: conversation.listingTitle,
      listingThumbnail: conversation.listingThumbnail,
      listingPrice: conversation.listingPrice,
      listingCurrency: conversation.listingCurrency,
      listingSlug: conversation.listingSlug,
      otherUser,
      isBuyer,
      lastMessageAt: conversation.lastMessageAt,
      createdAt: conversation.createdAt,
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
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

    const isBuyer = conversation.buyerId === userId;

    await db
      .update(conversations)
      .set(isBuyer ? { buyerDeletedAt: new Date() } : { sellerDeletedAt: new Date() })
      .where(eq(conversations.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
