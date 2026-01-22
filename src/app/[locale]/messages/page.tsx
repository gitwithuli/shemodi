'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ChatBubbleLeftRightIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { formatPrice, timeAgo } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';

interface MessagesPageProps {
  params: { locale: string };
}

interface ConversationItem {
  id: string;
  listingId: string | null;
  listingTitle: string | null;
  listingThumbnail: string | null;
  listingPrice: number | null;
  listingCurrency: string | null;
  otherUser: {
    id: string;
    name: string | null;
    image: string | null;
    verified: boolean;
  } | null;
  lastMessage: {
    content: string;
    senderId: string;
    createdAt: string;
    isFromMe: boolean;
  } | null;
  hasUnread: boolean;
  lastMessageAt: string | null;
  createdAt: string;
}

export default function MessagesPage({ params }: MessagesPageProps) {
  const { locale } = params;
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const t = {
    ka: {
      title: 'შეტყობინებები',
      noMessages: 'შეტყობინებები არ არის',
      noMessagesDesc: 'დაიწყეთ საუბარი გამყიდველთან',
      you: 'თქვენ',
      deleteConfirm: 'წაშალოთ საუბარი?',
    },
    tr: {
      title: 'Mesajlar',
      noMessages: 'Mesaj yok',
      noMessagesDesc: 'Bir satıcıyla sohbet başlatın',
      you: 'Siz',
      deleteConfirm: 'Konuşmayı silinsin mi?',
    },
    ru: {
      title: 'Сообщения',
      noMessages: 'Сообщений нет',
      noMessagesDesc: 'Начните разговор с продавцом',
      you: 'Вы',
      deleteConfirm: 'Удалить беседу?',
    },
    az: {
      title: 'Mesajlar',
      noMessages: 'Mesaj yoxdur',
      noMessagesDesc: 'Bir satıcı ilə söhbət başladın',
      you: 'Siz',
      deleteConfirm: 'Söhbət silinsin?',
    },
    en: {
      title: 'Messages',
      noMessages: 'No messages',
      noMessagesDesc: 'Start a conversation with a seller',
      you: 'You',
      deleteConfirm: 'Delete conversation?',
    },
    hy: {
      title: 'Haghordagrutunner',
      noMessages: 'Haghordagrutunner chka',
      noMessagesDesc: 'Sksek zbosankutyun vacharoghi het',
      you: 'Duk',
      deleteConfirm: 'Jnjel zbosankutyuny?',
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/messages`);
      return;
    }

    if (isAuthenticated) {
      fetchConversations();
    }
  }, [isAuthenticated, authLoading, router, locale]);

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/conversations');
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, conversationId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm(text.deleteConfirm)) return;

    try {
      const response = await fetch(`/api/conversations/${conversationId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--sage)]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[var(--bg-primary)] transition-colors">
      <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-[var(--text-primary)] mb-6">
          {text.title}
        </h1>

        {conversations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-primary)] p-12 text-center"
          >
            <ChatBubbleLeftRightIcon className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
              {text.noMessages}
            </h2>
            <p className="text-[var(--text-tertiary)]">{text.noMessagesDesc}</p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {conversations.map((conversation, index) => (
              <motion.div
                key={conversation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  href={`/${locale}/messages/${conversation.id}`}
                  className="block bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-primary)] p-4 hover:border-[var(--sage)] transition-colors group"
                >
                  <div className="flex gap-4">
                    {/* Listing thumbnail */}
                    {conversation.listingThumbnail ? (
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                        <Image
                          src={conversation.listingThumbnail}
                          alt={conversation.listingTitle || ''}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-[var(--bg-tertiary)] flex items-center justify-center flex-shrink-0">
                        <ChatBubbleLeftRightIcon className="w-8 h-8 text-[var(--text-tertiary)]" />
                      </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          {conversation.otherUser?.image ? (
                            <Image
                              src={conversation.otherUser.image}
                              alt={conversation.otherUser.name || ''}
                              width={24}
                              height={24}
                              className="w-6 h-6 rounded-full"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-[var(--sage)] text-white flex items-center justify-center text-xs font-semibold">
                              {(conversation.otherUser?.name || 'U').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <span className="font-semibold text-[var(--text-primary)] truncate">
                            {conversation.otherUser?.name || 'User'}
                          </span>
                          {conversation.otherUser?.verified && <VerifiedBadge />}
                          {conversation.hasUnread && (
                            <span className="w-2 h-2 rounded-full bg-[var(--sage)]" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs text-[var(--text-tertiary)]">
                            {conversation.lastMessageAt
                              ? timeAgo(new Date(conversation.lastMessageAt))
                              : ''}
                          </span>
                          <button
                            onClick={(e) => handleDelete(e, conversation.id)}
                            className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {conversation.listingTitle && (
                        <p className="text-sm text-[var(--text-secondary)] truncate mb-1">
                          {conversation.listingTitle}
                          {conversation.listingPrice && (
                            <span className="text-[var(--sage)] ml-2 font-medium">
                              {formatPrice(conversation.listingPrice, conversation.listingCurrency || 'GEL')}
                            </span>
                          )}
                        </p>
                      )}

                      {conversation.lastMessage && (
                        <p className={`text-sm truncate ${conversation.hasUnread ? 'font-medium text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'}`}>
                          {conversation.lastMessage.isFromMe && (
                            <span className="text-[var(--text-tertiary)]">{text.you}: </span>
                          )}
                          {conversation.lastMessage.content}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
