import { ChartData, Sale } from '../types';
import { useDashboardStore } from '../stores/dashboardStore';

function formatDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function getRevenueSeries(range: '7d' | '30d' | '12m'): Promise<ChartData[]> {
  const state = useDashboardStore.getState();
  if (!state.sales.length) await state.fetchDashboardData();
  const sales = useDashboardStore.getState().sales;

  const now = new Date();
  const series: Record<string, number> = {};

  if (range === '12m') {
    for (let i = 11; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      series[key] = 0;
    }
    sales.forEach((s: Sale) => {
      const key = `${s.createdAt.getFullYear()}-${String(s.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (key in series) series[key] += s.totalAmount;
    });
    return Object.entries(series).map(([label, value]) => ({ date: label, value }));
  }

  const days = range === '7d' ? 7 : 30;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    series[formatDate(d)] = 0;
  }
  sales.forEach((s: Sale) => {
    const key = formatDate(s.createdAt);
    if (key in series) series[key] += s.totalAmount;
  });
  return Object.entries(series).map(([date, value]) => ({ date, value }));
}

export async function getTopProducts(limit = 5) {
  const state = useDashboardStore.getState();
  if (!state.sales.length || !state.products.length) await state.fetchDashboardData();
  const { sales } = useDashboardStore.getState();
  const totals: Record<string, number> = {};
  sales.forEach(s => s.products.forEach(i => {
    totals[i.productId] = (totals[i.productId] || 0) + i.subtotal;
  }));
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, limit);
  return entries.map(([productId, value]) => {
    const prod = useDashboardStore.getState().products.find(p => p.id === productId);
    return { name: prod?.name || productId, value };
  });
}

export async function getCategoryBreakdown() {
  const state = useDashboardStore.getState();
  if (!state.sales.length || !state.products.length) await state.fetchDashboardData();
  const { sales } = useDashboardStore.getState();
  const totals: Record<string, number> = {};
  sales.forEach(s => s.products.forEach(i => {
    const category = i.product?.category || 'Other';
    totals[category] = (totals[category] || 0) + i.subtotal;
  }));
  return Object.entries(totals).map(([name, value]) => ({ name, value }));
}
