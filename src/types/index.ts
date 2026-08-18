export interface Book {
  id: string;
  sku: string;
  title: string;
  author: string;
  price: number;
  stock: number;
  category: string | null;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
