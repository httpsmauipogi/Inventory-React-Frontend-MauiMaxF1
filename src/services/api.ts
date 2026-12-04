import type {
  Category,
  Customer,
  DashboardStats,
  Product,
  Purchase,
  PurchaseItem,
  Sale,
  SaleItem,
  Supplier,
  Unit,
  User,
} from "@/types";
import axios from "axios";

export interface InventoryService {
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  getCurrentUser: () => Promise<User | null>;
  isAuthenticated: () => boolean;
  getDashboardStats: () => Promise<DashboardStats>;
  getProducts: (params?: { search?: string; categoryId?: string; lowStock?: boolean }) => Promise<Product[]>;
  getProduct: (id: string) => Promise<Product | null>;
  createProduct: (data: Omit<Product, "id" | "createdAt" | "updatedAt">) => Promise<Product>;
  updateProduct: (id: string, data: Partial<Product>) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  adjustStock: (id: string, delta: number) => Promise<Product>;
  getCategories: () => Promise<Category[]>;
  createCategory: (data: Omit<Category, "id" | "createdAt" | "productCount">) => Promise<Category>;
  updateCategory: (id: string, data: Partial<Category>) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  getSuppliers: () => Promise<Supplier[]>;
  createSupplier: (data: Omit<Supplier, "id" | "createdAt" | "productCount">) => Promise<Supplier>;
  updateSupplier: (id: string, data: Partial<Supplier>) => Promise<Supplier>;
  deleteSupplier: (id: string) => Promise<void>;
  getUnits: () => Promise<Unit[]>;
  getCustomers: () => Promise<Customer[]>;
  createCustomer: (data: Omit<Customer, "id" | "createdAt" | "totalPurchases" | "lastPurchase">) => Promise<Customer>;
  updateCustomer: (id: string, data: Partial<Customer>) => Promise<Customer>;
  deleteCustomer: (id: string) => Promise<void>;
  getPurchases: () => Promise<Purchase[]>;
  getPurchase: (id: string) => Promise<Purchase | null>;
  createPurchase: (data: Omit<Purchase, "id" | "createdAt" | "updatedAt"> & { items: PurchaseItem[] }) => Promise<Purchase>;
  updatePurchaseStatus: (id: string, status: Purchase["status"]) => Promise<Purchase>;
  getSales: () => Promise<Sale[]>;
  getSale: (id: string) => Promise<Sale | null>;
  createSale: (data: Omit<Sale, "id" | "createdAt" | "updatedAt"> & { items: SaleItem[] }) => Promise<Sale>;
  completeSale: (id: string) => Promise<Sale>;
}

/* ------------------------------------------------------------------ */
/* Configuration                                                        */
/* ------------------------------------------------------------------ */

export const useMock = import.meta.env.VITE_USE_MOCK !== "false";
export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

/* ------------------------------------------------------------------ */
/* Mock implementation (default — works without a Laravel backend)      */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "inv_data";
const AUTH_KEY = "inv_user";

const now = () => new Date().toISOString();

const seed = () => {
  const categories: Category[] = [
    { id: "c1", name: "Electronics", slug: "electronics", description: "Gadgets and devices", productCount: 0, createdAt: now() },
    { id: "c2", name: "Groceries", slug: "groceries", description: "Food and beverages", productCount: 0, createdAt: now() },
    { id: "c3", name: "Clothing", slug: "clothing", description: "Apparel and accessories", productCount: 0, createdAt: now() },
    { id: "c4", name: "Stationery", slug: "stationery", description: "Office supplies", productCount: 0, createdAt: now() },
  ];
  const suppliers: Supplier[] = [
    { id: "s1", name: "TechDistributors Inc.", contactPerson: "Alice Morgan", email: "alice@techdist.com", phone: "+1-555-0101", address: "101 Industrial Ave", productCount: 0, createdAt: now() },
    { id: "s2", name: "FreshFarms Co.", contactPerson: "Bob Jensen", email: "bob@freshfarms.com", phone: "+1-555-0102", address: "202 Farm Road", productCount: 0, createdAt: now() },
    { id: "s3", name: "ApparelHub", contactPerson: "Cara Lee", email: "cara@apparelhub.com", phone: "+1-555-0103", address: "303 Fashion Blvd", productCount: 0, createdAt: now() },
  ];
  const units: Unit[] = [
    { id: "u1", name: "Piece", symbol: "pcs" },
    { id: "u2", name: "Box", symbol: "box" },
    { id: "u3", name: "Kilogram", symbol: "kg" },
    { id: "u4", name: "Liter", symbol: "L" },
    { id: "u5", name: "Dozen", symbol: "dz" },
  ];
  const products: Product[] = [
    { id: "p1", name: "Wireless Mouse", sku: "WS-MSE-001", categoryId: "c1", supplierId: "s1", unitId: "u1", description: "Ergonomic wireless mouse", price: 25, cost: 12, stock: 45, minStock: 10, isActive: true, createdAt: now(), updatedAt: now() },
    { id: "p2", name: "Mechanical Keyboard", sku: "MK-KBD-002", categoryId: "c1", supplierId: "s1", unitId: "u1", description: "Tactile mechanical keyboard", price: 85, cost: 45, stock: 12, minStock: 5, isActive: true, createdAt: now(), updatedAt: now() },
    { id: "p3", name: "USB-C Cable 1m", sku: "UC-CBL-003", categoryId: "c1", supplierId: "s1", unitId: "u1", description: "Braided USB-C cable", price: 12, cost: 5, stock: 3, minStock: 20, isActive: true, createdAt: now(), updatedAt: now() },
    { id: "p4", name: "Organic Apples", sku: "OR-APP-004", categoryId: "c2", supplierId: "s2", unitId: "u3", description: "Fresh organic apples", price: 4, cost: 2, stock: 100, minStock: 30, isActive: true, createdAt: now(), updatedAt: now() },
    { id: "p5", name: "Cotton T-Shirt", sku: "CT-TSH-005", categoryId: "c3", supplierId: "s3", unitId: "u5", description: "100% cotton t-shirt", price: 18, cost: 7, stock: 8, minStock: 15, isActive: true, createdAt: now(), updatedAt: now() },
    { id: "p6", name: "A4 Paper Ream", sku: "AP-PPR-006", categoryId: "c4", supplierId: "s1", unitId: "u2", description: "A4 multipurpose paper, 500 sheets", price: 7, cost: 3.5, stock: 60, minStock: 10, isActive: true, createdAt: now(), updatedAt: now() },
    { id: "p7", name: "Bluetooth Headphones", sku: "BT-HDP-007", categoryId: "c1", supplierId: "s1", unitId: "u1", description: "Over-ear wireless headphones", price: 55, cost: 28, stock: 0, minStock: 5, isActive: true, createdAt: now(), updatedAt: now() },
    { id: "p8", name: "Stainless Water Bottle", sku: "SW-BTL-008", categoryId: "c2", supplierId: "s2", unitId: "u1", description: "500ml insulated bottle", price: 15, cost: 6, stock: 22, minStock: 8, isActive: true, createdAt: now(), updatedAt: now() },
  ];
  const customers: Customer[] = [
    { id: "cu1", name: "John Doe", email: "john@example.com", phone: "+1-555-0201", address: "1 Main St", totalPurchases: 240, lastPurchase: now(), createdAt: now() },
    { id: "cu2", name: "Jane Smith", email: "jane@example.com", phone: "+1-555-0202", address: "2 Oak St", totalPurchases: 180, lastPurchase: now(), createdAt: now() },
  ];
  return { categories, suppliers, units, products, customers, purchases: [], sales: [] };
};

let db: any = null;

const getDb = () => {
  if (db) return db;
  const raw = localStorage.getItem(STORAGE_KEY);
  db = raw ? JSON.parse(raw) : seed();
  return db;
};

const saveDb = (data: any) => {
  db = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

const userStore: User[] = [
  { id: "u1", name: "Admin User", email: "admin@inv.com", role: "admin" },
  { id: "u2", name: "Manager One", email: "manager@inv.com", role: "manager" },
  { id: "u3", name: "Staff Two", email: "staff@inv.com", role: "staff" },
];

export class MockInventoryService implements InventoryService {
  async login(email: string, password: string): Promise<User> {
    await delay();
    const user = userStore.find((u) => u.email === email);
    if (!user || password !== "password") {
      throw new Error("Invalid email or password");
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  }

  async logout(): Promise<void> {
    await delay();
    localStorage.removeItem(AUTH_KEY);
  }

  async getCurrentUser(): Promise<User | null> {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(AUTH_KEY);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    await delay();
    const d = getDb();
    const lowStock = d.products.filter((p: Product) => p.stock <= p.minStock).length;
    const totalSales = d.sales.reduce((sum: number, s: Sale) => sum + s.total, 0);
    const totalPurchases = d.purchases.reduce((sum: number, p: Purchase) => sum + p.total, 0);
    return {
      totalProducts: d.products.length,
      lowStockItems: lowStock,
      totalSales,
      totalPurchases,
      totalCustomers: d.customers.length,
      totalSuppliers: d.suppliers.length,
      recentSales: d.sales
        .slice()
        .sort((a: Sale, b: Sale) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
      topProducts: [...d.products]
        .sort((a: Product, b: Product) => b.stock - a.stock)
        .slice(0, 5),
    } as DashboardStats;
  }

  async getProducts(params?: { search?: string; categoryId?: string; lowStock?: boolean }): Promise<Product[]> {
    await delay();
    const d = getDb();
    let list = d.products;
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter((p: Product) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }
    if (params?.categoryId) {
      list = list.filter((p: Product) => p.categoryId === params.categoryId);
    }
    if (params?.lowStock) {
      list = list.filter((p: Product) => p.stock <= p.minStock);
    }
    return list;
  }

  async getProduct(id: string): Promise<Product | null> {
    await delay();
    const d = getDb();
    return d.products.find((p: Product) => p.id === id) || null;
  }

  async createProduct(data: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> {
    await delay();
    const d = getDb();
    const product: Product = { ...data, id: "p" + Date.now(), createdAt: now(), updatedAt: now() };
    d.products.push(product);
    saveDb(d);
    return product;
  }

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    await delay();
    const d = getDb();
    const idx = d.products.findIndex((p: Product) => p.id === id);
    if (idx === -1) throw new Error("Product not found");
    d.products[idx] = { ...d.products[idx], ...data, updatedAt: now() };
    saveDb(d);
    return d.products[idx];
  }

  async deleteProduct(id: string): Promise<void> {
    await delay();
    const d = getDb();
    d.products = d.products.filter((p: Product) => p.id !== id);
    saveDb(d);
  }

  async adjustStock(id: string, delta: number): Promise<Product> {
    await delay();
    const d = getDb();
    const idx = d.products.findIndex((p: Product) => p.id === id);
    if (idx === -1) throw new Error("Product not found");
    d.products[idx].stock = Math.max(0, d.products[idx].stock + delta);
    d.products[idx].updatedAt = now();
    saveDb(d);
    return d.products[idx];
  }

  async getCategories(): Promise<Category[]> {
    await delay();
    return getDb().categories;
  }

  async createCategory(data: Omit<Category, "id" | "createdAt" | "productCount">): Promise<Category> {
    await delay();
    const d = getDb();
    const category: Category = { ...data, id: "c" + Date.now(), createdAt: now(), productCount: 0 };
    d.categories.push(category);
    saveDb(d);
    return category;
  }

  async updateCategory(id: string, data: Partial<Category>): Promise<Category> {
    await delay();
    const d = getDb();
    const idx = d.categories.findIndex((c: Category) => c.id === id);
    if (idx === -1) throw new Error("Category not found");
    d.categories[idx] = { ...d.categories[idx], ...data };
    saveDb(d);
    return d.categories[idx];
  }

  async deleteCategory(id: string): Promise<void> {
    await delay();
    const d = getDb();
    d.categories = d.categories.filter((c: Category) => c.id !== id);
    saveDb(d);
  }

  async getSuppliers(): Promise<Supplier[]> {
    await delay();
    return getDb().suppliers;
  }

  async createSupplier(data: Omit<Supplier, "id" | "createdAt" | "productCount">): Promise<Supplier> {
    await delay();
    const d = getDb();
    const supplier: Supplier = { ...data, id: "s" + Date.now(), createdAt: now(), productCount: 0 };
    d.suppliers.push(supplier);
    saveDb(d);
    return supplier;
  }

  async updateSupplier(id: string, data: Partial<Supplier>): Promise<Supplier> {
    await delay();
    const d = getDb();
    const idx = d.suppliers.findIndex((s: Supplier) => s.id === id);
    if (idx === -1) throw new Error("Supplier not found");
    d.suppliers[idx] = { ...d.suppliers[idx], ...data };
    saveDb(d);
    return d.suppliers[idx];
  }

  async deleteSupplier(id: string): Promise<void> {
    await delay();
    const d = getDb();
    d.suppliers = d.suppliers.filter((s: Supplier) => s.id !== id);
    saveDb(d);
  }

  async getUnits(): Promise<Unit[]> {
    await delay();
    return getDb().units;
  }

  async getCustomers(): Promise<Customer[]> {
    await delay();
    return getDb().customers;
  }

  async createCustomer(data: Omit<Customer, "id" | "createdAt" | "totalPurchases" | "lastPurchase">): Promise<Customer> {
    await delay();
    const d = getDb();
    const customer: Customer = { ...data, id: "cu" + Date.now(), createdAt: now(), totalPurchases: 0 };
    d.customers.push(customer);
    saveDb(d);
    return customer;
  }

  async updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
    await delay();
    const d = getDb();
    const idx = d.customers.findIndex((c: Customer) => c.id === id);
    if (idx === -1) throw new Error("Customer not found");
    d.customers[idx] = { ...d.customers[idx], ...data };
    saveDb(d);
    return d.customers[idx];
  }

  async deleteCustomer(id: string): Promise<void> {
    await delay();
    const d = getDb();
    d.customers = d.customers.filter((c: Customer) => c.id !== id);
    saveDb(d);
  }

  async getPurchases(): Promise<Purchase[]> {
    await delay();
    return getDb().purchases;
  }

  async getPurchase(id: string): Promise<Purchase | null> {
    await delay();
    return getDb().purchases.find((p: Purchase) => p.id === id) || null;
  }

  async createPurchase(data: Omit<Purchase, "id" | "createdAt" | "updatedAt"> & { items: PurchaseItem[] }): Promise<Purchase> {
    await delay();
    const d = getDb();
    const reference = "PO-" + String(Date.now()).slice(-6);
    const items = data.items.map((it: PurchaseItem, i: number) => ({
      id: "pi" + Date.now() + i,
      productId: it.productId,
      product: undefined,
      quantity: it.quantity,
      unitCost: it.unitCost,
      lineTotal: it.quantity * it.unitCost,
    }));
    const total = items.reduce((sum: number, it: PurchaseItem) => sum + it.lineTotal, 0);
    const purchase: Purchase = {
      id: "po" + Date.now(),
      reference,
      supplierId: data.supplierId,
      supplier: undefined,
      status: "draft",
      total,
      items,
      createdAt: now(),
      updatedAt: now(),
    };
    d.purchases.push(purchase);
    saveDb(d);
    return purchase;
  }

  async updatePurchaseStatus(id: string, status: Purchase["status"]): Promise<Purchase> {
    await delay();
    const d = getDb();
    const idx = d.purchases.findIndex((p: Purchase) => p.id === id);
    if (idx === -1) throw new Error("Purchase not found");
    d.purchases[idx] = { ...d.purchases[idx], status, updatedAt: now() };
    saveDb(d);
    return d.purchases[idx];
  }

  async getSales(): Promise<Sale[]> {
    await delay();
    return getDb().sales;
  }

  async getSale(id: string): Promise<Sale | null> {
    await delay();
    return getDb().sales.find((s: Sale) => s.id === id) || null;
  }

  async createSale(data: Omit<Sale, "id" | "createdAt" | "updatedAt"> & { items: SaleItem[] }): Promise<Sale> {
    await delay();
    const d = getDb();
    const reference = "SO-" + String(Date.now()).slice(-6);
    const items = data.items.map((it: SaleItem, i: number) => ({
      id: "si" + Date.now() + i,
      productId: it.productId,
      product: undefined,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      lineTotal: it.quantity * it.unitPrice,
    }));
    const total = items.reduce((sum: number, it: SaleItem) => sum + it.lineTotal, 0);
    const sale: Sale = {
      id: "so" + Date.now(),
      reference,
      customerId: data.customerId,
      customer: undefined,
      status: "draft",
      total,
      items,
      createdAt: now(),
      updatedAt: now(),
    };
    d.sales.push(sale);
    saveDb(d);
    return sale;
  }

  async completeSale(id: string): Promise<Sale> {
    await delay();
    const d = getDb();
    const idx = d.sales.findIndex((s: Sale) => s.id === id);
    if (idx === -1) throw new Error("Sale not found");
    d.sales[idx] = { ...d.sales[idx], status: "completed", updatedAt: now() };
    saveDb(d);
    return d.sales[idx];
  }
}

const laravelClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: { "X-Requested-With": "XMLHttpRequest", "Accept": "application/json" },
});

laravelClient.interceptors.request.use((config) => {
  const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content")
    || document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1];
  if (csrf) config.headers["X-CSRF-TOKEN"] = decodeURIComponent(csrf);
  return config;
});

export class LaravelInventoryService implements InventoryService {
  async login(email: string, password: string): Promise<User> {
    await laravelClient.post("/login", { email, password });
    return this.getCurrentUser() as Promise<User>;
  }
  async logout(): Promise<void> { await laravelClient.post("/logout"); }
  async getCurrentUser(): Promise<User | null> {
    try { const { data } = await laravelClient.get("/api/inventory/current-user"); return data; }
    catch { return null; }
  }
  isAuthenticated(): boolean { return true; }
  async getDashboardStats(): Promise<DashboardStats> { const { data } = await laravelClient.get("/api/inventory/dashboard"); return data; }
  async getProducts(params?: { search?: string; categoryId?: string; lowStock?: boolean }): Promise<Product[]> { const { data } = await laravelClient.get("/api/inventory/products", { params }); return data; }
  async getProduct(id: string): Promise<Product | null> { const list = await this.getProducts(); return list.find((item) => item.id === id) || null; }
  async createProduct(data: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> { const { data: result } = await laravelClient.post("/api/inventory/products", data); return result; }
  async updateProduct(id: string, data: Partial<Product>): Promise<Product> { const { data: result } = await laravelClient.put(`/api/inventory/products/${id}`, data); return result; }
  async deleteProduct(id: string): Promise<void> { await laravelClient.delete(`/api/inventory/products/${id}`); }
  async adjustStock(id: string, delta: number): Promise<Product> { const product = await this.getProduct(id); if (!product) throw new Error("Product not found"); return this.updateProduct(id, { stock: Math.max(0, product.stock + delta) }); }
  async getCategories(): Promise<Category[]> { const { data } = await laravelClient.get("/api/inventory/categories"); return data; }
  async createCategory(data: Omit<Category, "id" | "createdAt" | "productCount">): Promise<Category> { const { data: result } = await laravelClient.post("/api/inventory/categories", data); return result; }
  async updateCategory(id: string, data: Partial<Category>): Promise<Category> { const { data: result } = await laravelClient.put(`/api/inventory/categories/${id}`, data); return result; }
  async deleteCategory(id: string): Promise<void> { await laravelClient.delete(`/api/inventory/categories/${id}`); }
  async getSuppliers(): Promise<Supplier[]> { const { data } = await laravelClient.get("/api/inventory/suppliers"); return data; }
  async createSupplier(_data: Omit<Supplier, "id" | "createdAt" | "productCount">): Promise<Supplier> { throw new Error("Supplier CRUD is not yet connected to Laravel"); }
  async updateSupplier(_id: string, _data: Partial<Supplier>): Promise<Supplier> { throw new Error("Supplier CRUD is not yet connected to Laravel"); }
  async deleteSupplier(_id: string): Promise<void> { throw new Error("Supplier CRUD is not yet connected to Laravel"); }
  async getUnits(): Promise<Unit[]> { const { data } = await laravelClient.get("/api/inventory/units"); return data; }
  async getCustomers(): Promise<Customer[]> { const { data } = await laravelClient.get("/api/inventory/customers"); return data; }
  async createCustomer(_data: Omit<Customer, "id" | "createdAt" | "totalPurchases" | "lastPurchase">): Promise<Customer> { throw new Error("Customer CRUD is not yet connected to Laravel"); }
  async updateCustomer(_id: string, _data: Partial<Customer>): Promise<Customer> { throw new Error("Customer CRUD is not yet connected to Laravel"); }
  async deleteCustomer(_id: string): Promise<void> { throw new Error("Customer CRUD is not yet connected to Laravel"); }
  async getPurchases(): Promise<Purchase[]> { const { data } = await laravelClient.get("/api/inventory/purchases"); return data; }
  async getPurchase(id: string): Promise<Purchase | null> { const list = await this.getPurchases(); return list.find((item) => item.id === id) || null; }
  async createPurchase(data: Omit<Purchase, "id" | "createdAt" | "updatedAt"> & { items: PurchaseItem[] }): Promise<Purchase> { const { data: result } = await laravelClient.post("/api/inventory/purchases", data); return result; }
  async updatePurchaseStatus(_id: string, _status: Purchase["status"]): Promise<Purchase> { throw new Error("Purchase status actions are not yet connected to Laravel"); }
  async getSales(): Promise<Sale[]> { const { data } = await laravelClient.get("/api/inventory/sales"); return data; }
  async getSale(id: string): Promise<Sale | null> { const list = await this.getSales(); return list.find((item) => item.id === id) || null; }
  async createSale(data: Omit<Sale, "id" | "createdAt" | "updatedAt"> & { items: SaleItem[] }): Promise<Sale> { const { data: result } = await laravelClient.post("/api/inventory/sales", data); return result; }
  async completeSale(_id: string): Promise<Sale> { throw new Error("Sale completion is not yet connected to Laravel"); }
}

export const inventoryService: InventoryService = useMock
  ? new MockInventoryService()
  : new LaravelInventoryService();

