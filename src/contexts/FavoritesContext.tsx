'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface FavoritesContextType {
  favorites: string[];
  addFavorite: (id: string) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  clearFavorites: () => void;
  isLoading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const STORAGE_KEY = 'ge-market-favorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const loadFromLocalStorage = useCallback(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as string[];
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    return [];
  }, []);

  const loadFromDatabase = useCallback(async () => {
    try {
      const response = await fetch('/api/favorites');
      if (response.ok) {
        const data = await response.json();
        return data.favorites.map((f: { listingId: string }) => f.listingId);
      }
    } catch (error) {
      console.error('Error loading favorites from database:', error);
    }
    return [];
  }, []);

  useEffect(() => {
    if (authLoading) return;

    const loadFavorites = async () => {
      setIsLoading(true);
      try {
        if (isAuthenticated) {
          const dbFavorites = await loadFromDatabase();
          const localFavorites = loadFromLocalStorage();

          const mergedFavorites = Array.from(new Set([...dbFavorites, ...localFavorites]));
          setFavorites(mergedFavorites);

          const newFavoritesToSync = localFavorites.filter(
            (id) => !dbFavorites.includes(id)
          );

          for (const id of newFavoritesToSync) {
            try {
              await fetch(`/api/favorites/${id}`, { method: 'POST' });
            } catch {
              console.error(`Failed to sync favorite ${id}`);
            }
          }

          localStorage.removeItem(STORAGE_KEY);
        } else {
          setFavorites(loadFromLocalStorage());
        }
      } finally {
        setIsLoading(false);
        setIsLoaded(true);
      }
    };

    loadFavorites();
  }, [isAuthenticated, authLoading, loadFromDatabase, loadFromLocalStorage]);

  useEffect(() => {
    if (isLoaded && !isAuthenticated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    }
  }, [favorites, isLoaded, isAuthenticated]);

  const addFavorite = useCallback(async (id: string) => {
    if (favorites.includes(id)) return;

    setFavorites((prev) => [...prev, id]);

    if (isAuthenticated) {
      try {
        await fetch(`/api/favorites/${id}`, { method: 'POST' });
      } catch (error) {
        console.error('Error adding favorite:', error);
        setFavorites((prev) => prev.filter((fav) => fav !== id));
      }
    }
  }, [favorites, isAuthenticated]);

  const removeFavorite = useCallback(async (id: string) => {
    setFavorites((prev) => prev.filter((fav) => fav !== id));

    if (isAuthenticated) {
      try {
        await fetch(`/api/favorites/${id}`, { method: 'DELETE' });
      } catch (error) {
        console.error('Error removing favorite:', error);
        setFavorites((prev) => [...prev, id]);
      }
    }
  }, [isAuthenticated]);

  const toggleFavorite = useCallback(async (id: string) => {
    if (favorites.includes(id)) {
      await removeFavorite(id);
    } else {
      await addFavorite(id);
    }
  }, [favorites, addFavorite, removeFavorite]);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    if (!isAuthenticated) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [isAuthenticated]);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        addFavorite,
        removeFavorite,
        toggleFavorite,
        isFavorite,
        clearFavorites,
        isLoading,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
