import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useDashboardStore } from '../../stores/dashboardStore';
import { Sale } from '../../types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';

export const Reports: React.FC = () => {
  const { sales, fetchDashboardData } = useDashboardStore();
  const [from, setFrom] = useState<string>('');
  const [to, setTo] = useState<string>('');

  useEffect(() => { if (!sales.length) fetchDashboardData(); }, [sales.length, fetchDashboardData]);

  const filtered = useMemo(() => {
    const fromDate = from ? new Date(from) : null;
    const toDate = to ? new Date(to) : null;
    return sales.filter(s => {
      const d = s.createdAt;
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    });
  }, [sales, from, to]);

  const total = filtered.reduce((acc, s) => acc + s.totalAmount, 0);

  const exportCSV = () => {
    const rows = filtered.map(s => ({ id: s.id, date: s.createdAt.toISOString(), customer: s.customer?.name || s.customerId, total: s.totalAmount, status: s.status }));
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'sales_report.csv'; link.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Sales Report', 14, 16);
    // @ts-ignore
    doc.autoTable({
      startY: 20,
      head: [['ID', 'Date', 'Customer', 'Total', 'Status']],
      body: filtered.map(s => [s.id, s.createdAt.toLocaleDateString(), s.customer?.name || s.customerId, `$${s.totalAmount.toFixed(2)}`, s.status]),
    });
    doc.save('sales_report.pdf');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Generate and export sales reports</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">From</label>
            <input type="date" value={from} onChange={(e)=>setFrom(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded"/>
          </div>
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">To</label>
            <input type="date" value={to} onChange={(e)=>setTo(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded"/>
          </div>
          <div className="flex items-end gap-2">
            <button onClick={exportCSV} className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">Export CSV</button>
            <button onClick={exportPDF} className="px-3 py-2 rounded-lg bg-primary-600 text-white">Export PDF</button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/20">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filtered.map((s: Sale) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{s.id}</td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{s.createdAt.toLocaleDateString()}</td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{s.customer?.name || s.customerId}</td>
                  <td className="px-6 py-3 text-right text-gray-700 dark:text-gray-300">${s.totalAmount.toFixed(2)}</td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{s.status}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center text-gray-500">No sales</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <div className="text-sm text-gray-500">Orders</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{filtered.length}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <div className="text-sm text-gray-500">Total Revenue</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">${total.toFixed(2)}</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <div className="text-sm text-gray-500">Avg Order Value</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">${(filtered.length? total/filtered.length:0).toFixed(2)}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
