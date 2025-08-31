import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { getRevenueSeries, getTopProducts, getCategoryBreakdown } from '../../api/analytics';
import { useDashboardStore } from '../../stores/dashboardStore';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export const Analytics: React.FC = () => {
  const { fetchDashboardData, stats } = useDashboardStore();
  const [range, setRange] = useState<'7d' | '30d' | '12m'>('30d');
  const [revenue, setRevenue] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => { if (!stats) fetchDashboardData(); }, [stats, fetchDashboardData]);
  useEffect(() => { (async () => setRevenue(await getRevenueSeries(range)))(); }, [range]);
  useEffect(() => { (async () => setTopProducts(await getTopProducts()))(); }, []);
  useEffect(() => { (async () => setCategories(await getCategoryBreakdown()))(); }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Dynamic insights and KPIs</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-1 inline-flex">
            {(['7d','30d','12m'] as const).map(opt => (
              <button key={opt} onClick={() => setRange(opt)} className={`px-3 py-1 rounded-md text-sm ${range===opt?'bg-primary-600 text-white':'text-gray-700 dark:text-gray-300'}`}>{opt}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">Revenue over time</h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#9ca3af"/>
                  <YAxis stroke="#9ca3af"/>
                  <Tooltip/>
                  <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Top Products</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#9ca3af"/>
                  <YAxis stroke="#9ca3af"/>
                  <Tooltip/>
                  <Bar dataKey="value" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4 lg:col-span-1">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Revenue by Category</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categories} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                    {categories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
              <div className="text-sm text-gray-500">Total Sales</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">${stats?.totalSales.toLocaleString()}</div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
              <div className="text-sm text-gray-500">Monthly Revenue</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">${stats?.monthlyRevenue.toLocaleString()}</div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
              <div className="text-sm text-gray-500">Conversion Rate</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats?.conversionRate}%</div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
              <div className="text-sm text-gray-500">Avg Order Value</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">${stats?.avgOrderValue.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
