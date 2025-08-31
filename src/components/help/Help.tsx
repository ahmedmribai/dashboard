import React from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useDashboardStore } from '../../stores/dashboardStore';

export const Help: React.FC = () => {
  const addNotification = useDashboardStore((s) => s.addNotification);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget as any;
    const name = form.name.value; const email = form.email.value; const message = form.message.value;
    toast.success('Support request sent');
    addNotification({ title: 'Support', message: `New support message from ${name} (${email})`, type: 'info' });
    form.reset();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Help & Support</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Find answers and contact us</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">FAQs</h3>
            <ul className="space-y-3 text-gray-700 dark:text-gray-300">
              <li>
                <div className="font-medium">How do I reset my password?</div>
                <div>Go to Settings → Profile and choose Change Password.</div>
              </li>
              <li>
                <div className="font-medium">How to export data?</div>
                <div>Use the Reports page to export CSV or PDF.</div>
              </li>
              <li>
                <div className="font-medium">How to switch theme?</div>
                <div>Use the theme toggle in the sidebar or Settings page.</div>
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Contact Support</h3>
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Name</label>
                <input name="name" required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Email</label>
                <input type="email" name="email" required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Message</label>
                <textarea name="message" rows={4} required className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-lg bg-primary-600 text-white">Send</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
