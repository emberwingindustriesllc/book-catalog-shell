import { useState, useEffect, useCallback } from 'react';
import * as store from '../store';
import type { Book } from '../types';

export function useBooks(): Book[] {
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    setBooks(store.listBooks());
    const unsubscribe = store.subscribe(() => {
      setBooks(store.listBooks());
    });
    return unsubscribe;
  }, []);

  return books;
}

export function useCreateBook() {
  return useCallback((data: Omit<Book, 'id' | 'sku' | 'createdAt' | 'updatedAt'>): Book => {
    return store.createBook(data);
  }, []);
}

export function useUpdateBook() {
  return useCallback((id: string, updates: Partial<Omit<Book, 'id' | 'createdAt' | 'sku'>>): Book | undefined => {
    return store.updateBook(id, updates);
  }, []);
}

export function useDeleteBook() {
  return useCallback((id: string): boolean => {
    return store.destroyBook(id);
  }, []);
}
