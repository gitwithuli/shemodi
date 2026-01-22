'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  PaperAirplaneIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';
import { formatPrice, cn } from '@/lib/utils';
import { VerifiedBadge, Button } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useMessages } from '@/hooks/useMessages';

interface ChatPageProps {
  params: { locale: string; id: string };
}

interface ConversationData {
  id: string;
  listingId: string | null;
  listingTitle: string | null;
  listingThumbnail: string | null;
  listingPrice: number | null;
  listingCurrency: string | null;
  listingSlug: string | null;
  otherUser: {
    id: string;
    name: string | null;
    image: string | null;
    verified: boolean;
  } | null;
  isBuyer: boolean;
  lastMessageAt: string | null;
  createdAt: string;
}

export default function ChatPage({ params }: ChatPageProps) {
  const { locale, id } = params;
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  const [conversation, setConversation] = useState<ConversationData | null>(null);
  const [isLoadingConversation, setIsLoadingConversation] = useState(true);
  const [messageInput, setMessageInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, isLoading: messagesLoading, sendMessage, hasMore, loadMore } = useMessages({
    conversationId: id,
    enabled: isAuthenticated && !!conversation,
  });

  const t = {
    ka: {
      back: 'უკან',
      typeMessage: 'დაწერეთ შეტყობინება...',
      send: 'გაგზავნა',
      viewListing: 'ნახეთ განცხადება',
      today: 'დღეს',
      yesterday: 'გუშინ',
    },
    tr: {
      back: 'Geri',
      typeMessage: 'Mesaj yazın...',
      send: 'Gönder',
      viewListing: 'İlanı Görüntüle',
      today: 'Bugün',
      yesterday: 'Dün',
    },
    ru: {
      back: 'Назад',
      typeMessage: 'Напишите сообщение...',
      send: 'Отправить',
      viewListing: 'Посмотреть объявление',
      today: 'Сегодня',
      yesterday: 'Вчера',
    },
    az: {
      back: 'Geri',
      typeMessage: 'Mesaj yazın...',
      send: 'Göndər',
      viewListing: 'Elanı Görün',
      today: 'Bu gün',
      yesterday: 'Dünən',
    },
    en: {
      back: 'Back',
      typeMessage: 'Type a message...',
      send: 'Send',
      viewListing: 'View Listing',
      today: 'Today',
      yesterday: 'Yesterday',
    },
    hy: {
      back: 'Verj',
      typeMessage: 'Grek haghordagrutyun...',
      send: 'Ugharkel',
      viewListing: 'Ditvel haytararutyuny',
      today: 'Aysor',
      yesterday: 'Yerek',
    },
  };

  const text = t[locale as keyof typeof t] || t.ka;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push(`/${locale}/login?callbackUrl=/${locale}/messages/${id}`);
      return;
    }

    if (isAuthenticated) {
      fetchConversation();
    }
  }, [isAuthenticated, authLoading, router, locale, id]);

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  const fetchConversation = async () => {
    try {
      const response = await fetch(`/api/conversations/${id}`);
      if (response.ok) {
        const data = await response.json();
        setConversation(data);
      } else if (response.status === 404) {
        router.push(`/${locale}/messages`);
      }
    } catch (error) {
      console.error('Error fetching conversation:', error);
    } finally {
      setIsLoadingConversation(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!messageInput.trim() || isSending) return;

    const content = messageInput.trim();
    setMessageInput('');
    setIsSending(true);

    try {
      await sendMessage(content);
      inputRef.current?.focus();
    } catch (error) {
      console.error('Error sending message:', error);
      setMessageInput(content);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatMessageDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return text.today;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return text.yesterday;
    } else {
      return date.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });
    }
  };

  const formatMessageTime = (date: Date) => {
    return date.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (authLoading || isLoadingConversation) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--sage)]" />
      </div>
    );
  }

  if (!conversation) {
    return null;
  }

  let currentDate = '';

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col bg-[var(--bg-primary)]">
      {/* Header */}
      <div className="bg-[var(--bg-elevated)] border-b border-[var(--border-primary)] px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link
            href={`/${locale}/messages`}
            className="p-2 -ml-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 text-[var(--text-primary)]" />
          </Link>

          <div className="flex items-center gap-3 flex-1 min-w-0">
            {conversation.otherUser?.image ? (
              <Image
                src={conversation.otherUser.image}
                alt={conversation.otherUser.name || ''}
                width={40}
                height={40}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[var(--sage)] text-white flex items-center justify-center font-semibold">
                {(conversation.otherUser?.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)] truncate">
                  {conversation.otherUser?.name || 'User'}
                </span>
                {conversation.otherUser?.verified && <VerifiedBadge />}
              </div>
              {conversation.listingTitle && (
                <p className="text-sm text-[var(--text-tertiary)] truncate">
                  {conversation.listingTitle}
                </p>
              )}
            </div>
          </div>

          {conversation.listingSlug && (
            <Link
              href={`/${locale}/listings/${conversation.listingSlug}`}
              className="flex-shrink-0"
            >
              <Button variant="secondary" size="sm">
                {text.viewListing}
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Listing preview */}
      {conversation.listingThumbnail && (
        <div className="bg-[var(--bg-secondary)] border-b border-[var(--border-primary)] px-4 py-2">
          <div className="max-w-3xl mx-auto">
            <Link
              href={`/${locale}/listings/${conversation.listingSlug}`}
              className="flex items-center gap-3 p-2 -mx-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
            >
              <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                <Image
                  src={conversation.listingThumbnail}
                  alt={conversation.listingTitle || ''}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                  {conversation.listingTitle}
                </p>
                {conversation.listingPrice && (
                  <p className="text-sm text-[var(--sage)] font-semibold">
                    {formatPrice(conversation.listingPrice, conversation.listingCurrency || 'GEL')}
                  </p>
                )}
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {hasMore && (
            <div className="text-center">
              <button
                onClick={loadMore}
                className="text-sm text-[var(--sage)] hover:underline"
              >
                Load more
              </button>
            </div>
          )}

          {messages.map((message, index) => {
            const messageDate = new Date(message.createdAt);
            const dateString = formatMessageDate(messageDate);
            const showDate = dateString !== currentDate;
            if (showDate) currentDate = dateString;

            return (
              <div key={message.id}>
                {showDate && (
                  <div className="flex justify-center my-4">
                    <span className="px-3 py-1 rounded-full bg-[var(--bg-tertiary)] text-xs text-[var(--text-tertiary)]">
                      {dateString}
                    </span>
                  </div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className={cn(
                    'flex',
                    message.isFromMe ? 'justify-end' : 'justify-start'
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[75%] rounded-2xl px-4 py-2',
                      message.isFromMe
                        ? 'bg-[var(--sage)] text-white rounded-br-md'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-primary)] rounded-bl-md'
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                    <p
                      className={cn(
                        'text-xs mt-1',
                        message.isFromMe ? 'text-white/70' : 'text-[var(--text-tertiary)]'
                      )}
                    >
                      {formatMessageTime(messageDate)}
                    </p>
                  </div>
                </motion.div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-[var(--bg-elevated)] border-t border-[var(--border-primary)] px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={text.typeMessage}
              rows={1}
              className="w-full px-4 py-3 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--sage)] resize-none max-h-32"
              style={{
                minHeight: '48px',
                height: 'auto',
              }}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!messageInput.trim() || isSending}
            className={cn(
              'p-3 rounded-full transition-colors',
              messageInput.trim() && !isSending
                ? 'bg-[var(--sage)] text-white hover:bg-[var(--sage)]/90'
                : 'bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]'
            )}
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
