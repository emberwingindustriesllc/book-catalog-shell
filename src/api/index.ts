import * as store from '../store';
import type { Book, Category } from '../types';

export function getAllBooks(): Book[] {
  return store.listBooks();
}

export function getBook(id: string): Book | undefined {
  return store.readBook(id);
}

export function createBook(data: Omit<Book, 'id' | 'sku' | 'createdAt' | 'updatedAt'>): Book {
  return store.createBook(data);
}

export function updateBook(id: string, updates: Partial<Omit<Book, 'id' | 'createdAt' | 'sku'>>): Book | undefined {
  return store.updateBook(id, updates);
}

export function deleteBook(id: string): boolean {
  return store.destroyBook(id);
}

export function getAllCategories(): Category[] {
  return store.listCategories();
}

export function createCategory(name: string): Category {
  return store.createCategory({ name });
}

export function deleteCategory(id: string): boolean {
  return store.destroyCategory(id);
}
