import { Product } from '../types';
import { apiClient, withAuth } from './client';
import { useDashboardStore } from '../stores/dashboardStore';

const hasRemote = Boolean(process.env.REACT_APP_API_URL);

export async function listProducts(): Promise<Product[]> {
  if (hasRemote) {
    withAuth();
    const { data } = await apiClient.get<Product[]>('/products');
    return data;
  }
  // Fallback to local store (mock API)
  const state = useDashboardStore.getState();
  if (!state.products.length) await state.fetchDashboardData();
  return useDashboardStore.getState().products;
}

export async function createProduct(input: Omit<Product, 'id' | 'createdAt'>): Promise<Product> {
  if (hasRemote) {
    withAuth();
    const { data } = await apiClient.post<Product>('/products', input);
    return data;
  }
  const newProduct: Product = {
    ...input,
    id: Date.now().toString(),
    createdAt: new Date(),
  };
  useDashboardStore.getState().addProduct(newProduct);
  return newProduct;
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<Product> {
  if (hasRemote) {
    withAuth();
    const { data } = await apiClient.put<Product>(`/products/${id}`, patch);
    return data;
  }
  const state = useDashboardStore.getState();
  const current = state.products.find(p => p.id === id);
  const updated: Product = { ...(current as Product), ...patch };
  state.updateProduct(id, patch);
  return updated;
}

export async function deleteProduct(id: string): Promise<void> {
  if (hasRemote) {
    withAuth();
    await apiClient.delete(`/products/${id}`);
    return;
  }
  useDashboardStore.getState().deleteProduct(id);
}
