export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  avatar?: string;
  createdAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  status: 'active' | 'inactive' | 'lead';
  totalSpent: number;
  ordersCount: number;
  lastOrderDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  sku: string;
  imageUrl?: string;
  createdAt: Date;
}

export interface Sale {
  id: string;
  customerId: string;
  customer?: Customer;
  products: SaleItem[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod: 'card' | 'cash' | 'transfer' | 'other';
  notes?: string;
  createdAt: Date;
}

export interface SaleItem {
  productId: string;
  product?: Product;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalSales: number;
  activeCustomers: number;
  monthlyRevenue: number;
  conversionRate: number;
  salesGrowth: number;
  customerGrowth: number;
  revenueGrowth: number;
  avgOrderValue: number;
}

export interface ChartData {
  date: string;
  value: number;
  label?: string;
}

export interface TrafficSource {
  source: string;
  visits: number;
  percentage: number;
}
