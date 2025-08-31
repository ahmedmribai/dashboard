import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useDashboardStore } from '../../stores/dashboardStore';
import * as notifApi from '../../api/notifications';

export const NotificationsPage: React.FC = () => {
  const { notifications, fetchDashboardData } = useDashboardStore();
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  useEffect(() => { if (!notifications.length) fetchDashboardData(); }, [notifications.length, fetchDashboardData]);

  const allSelected = useMemo(() => notifications.length && notifications.every(n => selected[n.id]), [notifications, selected]);

  const toggleAll = () => {
    const next: Record<string, boolean> = {};
    notifications.forEach(n => { next[n.id] = !allSelected; });
    setSelected(next);
  };

  const bulkMarkRead = async () => {
    const ids = Object.keys(selected).filter(id => selected[id]);
    for (const id of ids) await notifApi.markAsRead(id);
  };

  const bulkDelete = async () => {
    const ids = Object.keys(selected).filter(id => selected[id]);
    for (const id of ids) await notifApi.deleteOne(id);
    setSelected({});
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your notifications</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={bulkMarkRead} className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">Mark as read</button>
            <button onClick={bulkDelete} className="px-3 py-2 rounded-lg bg-red-600 text-white">Delete</button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/20">
              <tr>
                <th className="px-6 py-3"><input type="checkbox" checked={Boolean(allSelected)} onChange={toggleAll}/></th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Message</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {notifications.map(n => (
                <tr key={n.id} className={!n.read ? 'bg-primary-50 dark:bg-primary-900/10' : ''}>
                  <td className="px-6 py-3"><input type="checkbox" checked={Boolean(selected[n.id])} onChange={(e)=> setSelected(s => ({...s, [n.id]: e.target.checked}))}/></td>
                  <td className="px-6 py-3 text-gray-900 dark:text-white font-medium">{n.title}</td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{n.message}</td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{n.type}</td>
                  <td className="px-6 py-3 text-gray-700 dark:text-gray-300">{new Date(n.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {notifications.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center text-gray-500">No notifications</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};
