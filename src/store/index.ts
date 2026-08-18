// Book Catalog Shell — Reactive Store
// Reactive signals via subscribe()/notify() pattern.
// Persists to localStorage.
import type { Book, Category } from '../types';

const STORAGE_KEY = 'book-catalog-shell-data';

interface StoreData {
  books: Book[];
  categories: Category[];
  noteAuthority?: string;
}

function loadData(): StoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migrate older formats that may lack noteAuthority
      return {
        books: Array.isArray(parsed.books) ? parsed.books : [],
        categories: Array.isArray(parsed.categories) ? parsed.categories : [],
        noteAuthority: typeof parsed.noteAuthority === 'string' ? parsed.noteAuthority : undefined,
      };
    }
  } catch {
    // Corrupted data — start fresh
  }
  return { books: [], categories: [] };
}

function saveData(data: StoreData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage full or unavailable — swallow silently
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function generateSku(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let sku = 'BK-';
  for (let i = 0; i < 6; i++) {
    sku += chars[Math.floor(Math.random() * chars.length)];
  }
  return sku;
}

function nowISO(): string {
  return new Date().toISOString();
}

// ── In-memory state ──────────────────────────────────────────────

let books: Book[] = [];
let categories: Category[] = [];
const listeners = new Set<() => void>();

function notify(): void {
  saveData({ books, categories });
  listeners.forEach(fn => fn());
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ── Initialization ───────────────────────────────────────────────

function init(): void {
  const data = loadData();
  books = data.books;
  categories = data.categories;
}

init();

// ── Book operations ───────────────────────────────────────────────

export function createBook(data: Omit<Book, 'id' | 'sku' | 'createdAt' | 'updatedAt'>): Book {
  const book: Book = {
    id: generateId(),
    sku: generateSku(),
    createdAt: nowISO(),
    updatedAt: nowISO(),
    ...data,
  };
  books.push(book);
  notify();
  return book;
}

export function destroyBook(id: string): boolean {
  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) return false;
  books.splice(idx, 1);
  notify();
  return true;
}

export function readBook(id: string): Book | undefined {
  return books.find(b => b.id === id);
}

export function updateBook(id: string, data: Partial<Omit<Book, 'id' | 'createdAt' | 'sku'>>): Book | undefined {
  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) return undefined;
  const updated = {
    ...books[idx],
    ...data,
    updatedAt: nowISO(),
  };
  books[idx] = updated;
  notify();
  return updated;
}

// List all books (sorted by createdAt desc by default)
export function listBooks(): Book[] {
  return [...books].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// ── Category operations ───────────────────────────────────────────

export function createCategory(data: Omit<Category, 'id'>): Category {
  const name = typeof data === 'string' ? data : data.name;
  const existing = categories.find(c => c.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing;
  const category: Category = {
    id: generateId(),
    name,
  };
  categories.push(category);
  notify();
  return category;
}

export function destroyCategory(id: string): boolean {
  const idx = categories.findIndex(c => c.id === id);
  if (idx === -1) return false;
  // Remove category from any books that reference it
  for (const book of books) {
    if (book.category === id) {
      book.category = '';
    }
  }
  categories.splice(idx, 1);
  notify();
  return true;
}

export function readCategory(id: string): Category | undefined {
  return categories.find(c => c.id === id);
}

export function listCategories(): Category[] {
  return [...categories];
}

// ── Query / search / filter / sort helpers ───────────────────────

export function searchBooks(query: string): Book[] {
  if (!query || query.trim().length === 0) return listBooks();
  const q = query.toLowerCase().trim();
  return listBooks().filter(b =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    b.sku.toLowerCase().includes(q) ||
    (b.description && b.description.toLowerCase().includes(q)) ||
    (b.category && categories.some(c => c.id === b.category && c.name.toLowerCase().includes(q)))
  );
}

export function filterByCategory(categoryId: string): Book[] {
  if (!categoryId) return listBooks();
  return listBooks().filter(b => b.category === categoryId);
}

export function sortBooks(
  books: Book[],
  field: keyof Book,
  direction: 'asc' | 'desc' = 'asc'
): Book[] {
  return [...books].sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];
    if (aVal === bVal) return 0;
    if (aVal === undefined || aVal === null) return 1;
    if (bVal === undefined || bVal === null) return -1;
    let cmp: number;
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      cmp = aVal.localeCompare(bVal);
    } else if (typeof aVal === 'number' && typeof bVal === 'number') {
      cmp = aVal - bVal;
    } else {
      cmp = String(aVal).localeCompare(String(bVal));
    }
    return direction === 'asc' ? cmp : -cmp;
  });
}

export function paginate<T>(items: T[], page: number, pageSize: number): {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
} {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

// ── Category helpers ──────────────────────────────────────────────

export function getCategoryById(id: string): Category | undefined {
  return categories.find(c => c.id === id);
}

export function getCategoryName(id: string | null): string {
  if (!id) return '';
  const cat = categories.find(c => c.id === id);
  return cat ? cat.name : '';
}

export function getCategoryBookCount(categoryId: string): number {
  return books.filter(b => b.category === categoryId).length;
}

export function listCategoriesWithBookCounts(): (Category & { bookCount: number })[] {
  return categories.map(c => ({
    ...c,
    bookCount: books.filter(b => b.category === c.id).length,
  }));
}

// ── SKU validation ───────────────────────────────────────────────

export function skuExists(sku: string): boolean {
  return books.some(b => b.sku === sku);
}

export function isSkuUnique(sku: string, excludeId?: string): boolean {
  return !books.some(b => b.sku === sku && b.id !== excludeId);
}
