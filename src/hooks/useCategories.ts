import { useState, useEffect, useCallback } from 'react';
import type { Category } from '../types';
import * as store from '../store';

/**
 * Hook that returns the full categories array and re-renders when the store changes.
 */
export function useCategories(): Category[] {
  const [cats, setCats] = useState<Category[]>([]);

  useEffect(() => {
    // Read initial state directly
    setCats(store.listCategories());

    // Subscribe to store changes
    const unsubscribe = store.subscribe(() => {
      setCats(store.listCategories());
    });

    return unsubscribe;
  }, []);

  return cats;
}

/**
 * Create a new category (handles duplicate name → returns existing).
 */
export function useCreateCategory() {
  return useCallback((name: string): Category => {
    return store.createCategory({ name });
  }, []);
}

/**
 * Delete a category by id. Returns false if category has books assigned.
 */
export function useDeleteCategory() {
  return useCallback((id: string): boolean => {
    return store.destroyCategory(id);
  }, []);
}
