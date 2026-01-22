import { useState, useEffect, useCallback, useRef } from 'react';

interface UseUnreadCountOptions {
  enabled?: boolean;
  pollInterval?: number;
}

export function useUnreadCount({
  enabled = true,
  pollInterval = 30000,
}: UseUnreadCountOptions = {}) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const pollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await fetch('/api/conversations/unread-count');

      if (!response.ok) {
        if (response.status === 401) {
          setUnreadCount(0);
          return;
        }
        throw new Error('Failed to fetch unread count');
      }

      const data = await response.json();
      setUnreadCount(data.unreadCount);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setUnreadCount(0);
      setIsLoading(false);
      return;
    }

    fetchUnreadCount();

    const poll = () => {
      pollTimeoutRef.current = setTimeout(() => {
        fetchUnreadCount().then(() => {
          if (enabled) poll();
        });
      }, pollInterval);
    };

    poll();

    return () => {
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
      }
    };
  }, [enabled, pollInterval, fetchUnreadCount]);

  return {
    unreadCount,
    isLoading,
    refetch: fetchUnreadCount,
  };
}
