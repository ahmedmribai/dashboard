import { create } from 'zustand';
import { Customer, Sale, Product, DashboardStats, Notification } from '../types';

interface DashboardStore {
  stats: DashboardStats | null;
  customers: Customer[];
  sales: Sale[];
  products: Product[];
  notifications: Notification[];
  loading: boolean;
  fetchDashboardData: () => Promise<void>;
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCustomer: (id: string, data: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addSale: (sale: Omit<Sale, 'id' | 'createdAt'>) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
}

// Mock data generation
const generateMockData = () => {
  const customers: Customer[] = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      company: 'Acme Corp',
      status: 'active',
      totalSpent: 15420.50,
      ordersCount: 12,
      lastOrderDate: new Date('2024-01-15'),
      createdAt: new Date('2023-06-10'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+0987654321',
      company: 'Tech Solutions',
      status: 'active',
      totalSpent: 8930.00,
      ordersCount: 8,
      lastOrderDate: new Date('2024-01-20'),
      createdAt: new Date('2023-08-22'),
      updatedAt: new Date('2024-01-20'),
    },
    {
      id: '3',
      name: 'Bob Johnson',
      email: 'bob@example.com',
      phone: '+1122334455',
      status: 'lead',
      totalSpent: 0,
      ordersCount: 0,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
    },
  ];

  const products: Product[] = [
    {
      id: '1',
      name: 'Premium Software License',
      description: 'Annual subscription for premium features',
      price: 299.99,
      category: 'Software',
      stock: 100,
      sku: 'SW-001',
      createdAt: new Date('2023-01-01'),
    },
    {
      id: '2',
      name: 'Consulting Service',
      description: 'Professional consulting service per hour',
      price: 150.00,
      category: 'Services',
      stock: 999,
      sku: 'SV-001',
      createdAt: new Date('2023-01-01'),
    },
    {
      id: '3',
      name: 'Training Package',
      description: 'Complete training program for teams',
      price: 1999.99,
      category: 'Education',
      stock: 50,
      sku: 'ED-001',
      createdAt: new Date('2023-03-15'),
    },
  ];

  const sales: Sale[] = [
    {
      id: '1',
      customerId: '1',
      customer: customers[0],
      products: [
        {
          productId: '1',
          product: products[0],
          quantity: 2,
          price: 299.99,
          subtotal: 599.98,
        },
      ],
      totalAmount: 599.98,
      status: 'completed',
      paymentMethod: 'card',
      createdAt: new Date('2024-01-15'),
    },
    {
      id: '2',
      customerId: '2',
      customer: customers[1],
      products: [
        {
          productId: '2',
          product: products[1],
          quantity: 10,
          price: 150.00,
          subtotal: 1500.00,
        },
      ],
      totalAmount: 1500.00,
      status: 'completed',
      paymentMethod: 'transfer',
      createdAt: new Date('2024-01-20'),
    },
  ];

  const stats: DashboardStats = {
    totalSales: 24350.48,
    activeCustomers: 2,
    monthlyRevenue: 12450.00,
    conversionRate: 66.7,
    salesGrowth: 15.3,
    customerGrowth: 8.5,
    revenueGrowth: 22.7,
    avgOrderValue: 812.00,
  };

  const notifications: Notification[] = [
    {
      id: '1',
      title: 'New Customer',
      message: 'John Doe has joined',
      type: 'success',
      read: false,
      createdAt: new Date('2024-01-22').toISOString(),
    },
    {
      id: '2',
      title: 'Revenue Alert',
      message: 'Monthly revenue increased by 22.7%',
      type: 'info',
      read: false,
      createdAt: new Date('2024-01-20').toISOString(),
    },
  ];

  return { customers, products, sales, stats, notifications };
};

export const useDashboardStore = create<DashboardStore>((set) => ({
  stats: null,
  customers: [],
  sales: [],
  products: [],
  notifications: [],
  loading: false,

  fetchDashboardData: async () => {
    set({ loading: true });
    // Simulate API call
    setTimeout(() => {
      const mockData = generateMockData();
      set({
        ...mockData,
        loading: false,
      });
    }, 1000);
  },

  addCustomer: (customer) => {
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set((state) => ({
      customers: [...state.customers, newCustomer],
      stats: state.stats ? {
        ...state.stats,
        activeCustomers: state.stats.activeCustomers + (newCustomer.status === 'active' ? 1 : 0),
      } : null,
    }));
  },

  updateCustomer: (id, data) => {
    set((state) => ({
      customers: state.customers.map(c => 
        c.id === id ? { ...c, ...data, updatedAt: new Date() } : c
      ),
    }));
  },

  deleteCustomer: (id) => {
    set((state) => ({
      customers: state.customers.filter(c => c.id !== id),
    }));
  },

  addSale: (sale) => {
    const newSale: Sale = {
      ...sale,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    set((state) => ({
      sales: [...state.sales, newSale],
      stats: state.stats ? {
        ...state.stats,
        totalSales: state.stats.totalSales + newSale.totalAmount,
      } : null,
    }));
  },

  addProduct: (product) => {
    set((state) => ({
      products: [...state.products, product],
    }));
  },

  updateProduct: (id, data) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id ? { ...p, ...data } : p
      ),
    }));
  },

  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }));
  },

  markNotificationAsRead: (id: string) => {
    set((state) => ({
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  deleteNotification: (id: string) => {
    set((state) => ({
      notifications: state.notifications.filter(n => n.id !== id)
    }));
  },

  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      read: false,
    };
    set((state) => ({
      notifications: [newNotification, ...state.notifications]
    }));
  },
}));
