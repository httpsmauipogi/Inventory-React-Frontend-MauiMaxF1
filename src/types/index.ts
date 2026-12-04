export type Role = "admin" | "manager" | "staff";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  productCount: number;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  productCount: number;
  createdAt: string;
}

export interface Unit {
  id: string;
  name: string;
  symbol: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  category?: Category;
  supplierId?: string;
  supplier?: Supplier;
  unitId: string;
  unit?: Unit;
  description?: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  totalPurchases: number;
  lastPurchase?: string;
  createdAt: string;
}

export interface Purchase {
  id: string;
  reference: string;
  supplierId: string;
  supplier?: Supplier;
  status: "draft" | "ordered" | "received" | "paid" | "cancelled";
  total: number;
  items: PurchaseItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseItem {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  reference: string;
  customerId?: string;
  customer?: Customer;
  status: "draft" | "completed" | "restored";
  total: number;
  items: SaleItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface DashboardStats {
  totalProducts: number;
  lowStockItems: number;
  totalSales: number;
  totalPurchases: number;
  totalCustomers: number;
  totalSuppliers: number;
  recentSales: Sale[];
  topProducts: Product[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  pagination?: Pagination;
}
