import { useState, useEffect, useCallback, useRef } from 'react';

interface Message {
  id: string;
  content: string;
  senderId: string;
  readAt: Date | null;
  createdAt: Date;
  isFromMe: boolean;
}

interface UseMessagesOptions {
  conversationId: string;
  enabled?: boolean;
  initialPollInterval?: number;
  maxPollInterval?: number;
}

export function useMessages({
  conversationId,
  enabled = true,
  initialPollInterval = 3000,
  maxPollInterval = 30000,
}: UseMessagesOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const pollIntervalRef = useRef(initialPollInterval);
  const lastMessageIdRef = useRef<string | null>(null);
  const pollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchMessages = useCallback(async (cursor?: string | null, append = false) => {
    try {
      const url = new URL(`/api/conversations/${conversationId}/messages`, window.location.origin);
      if (cursor) {
        url.searchParams.set('cursor', cursor);
      }

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }

      const data = await response.json();

      setMessages((prev) => {
        if (append) {
          const existingIds = new Set(prev.map((m) => m.id));
          const newMessages = data.messages.filter((m: Message) => !existingIds.has(m.id));
          return [...newMessages, ...prev];
        }
        return data.messages;
      });

      setHasMore(data.hasMore);
      setNextCursor(data.nextCursor);
      setError(null);

      if (data.messages.length > 0) {
        const newestMessageId = data.messages[data.messages.length - 1]?.id;
        if (newestMessageId !== lastMessageIdRef.current) {
          lastMessageIdRef.current = newestMessageId;
          pollIntervalRef.current = initialPollInterval;
        } else {
          pollIntervalRef.current = Math.min(pollIntervalRef.current * 1.5, maxPollInterval);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [conversationId, initialPollInterval, maxPollInterval]);

  const loadMore = useCallback(async () => {
    if (nextCursor && hasMore) {
      await fetchMessages(nextCursor, true);
    }
  }, [fetchMessages, nextCursor, hasMore]);

  const sendMessage = useCallback(async (content: string) => {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const newMessage = await response.json();
      setMessages((prev) => [...prev, newMessage]);
      pollIntervalRef.current = initialPollInterval;

      return newMessage;
    } catch (err) {
      throw err;
    }
  }, [conversationId, initialPollInterval]);

  const markAsRead = useCallback(async () => {
    try {
      await fetch(`/api/conversations/${conversationId}/read`, {
        method: 'POST',
      });
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  }, [conversationId]);

  useEffect(() => {
    if (!enabled || !conversationId) return;

    fetchMessages();

    const poll = () => {
      pollTimeoutRef.current = setTimeout(() => {
        fetchMessages().then(() => {
          if (enabled) poll();
        });
      }, pollIntervalRef.current);
    };

    poll();

    return () => {
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
      }
    };
  }, [conversationId, enabled, fetchMessages]);

  useEffect(() => {
    if (enabled && messages.length > 0) {
      markAsRead();
    }
  }, [enabled, messages.length, markAsRead]);

  return {
    messages,
    isLoading,
    error,
    hasMore,
    loadMore,
    sendMessage,
    markAsRead,
    refetch: () => fetchMessages(),
  };
}
