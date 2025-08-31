import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import { useSettingsStore } from '../../stores/settingsStore';
import * as settingsApi from '../../api/settings';
import toast from 'react-hot-toast';

export const Settings: React.FC = () => {
  const { user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { preferences } = useSettingsStore();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [prefs, setPrefs] = useState(preferences);

  useEffect(() => { setPrefs(preferences); }, [preferences]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await settingsApi.updateProfile({ name, email });
    toast.success('Profile updated');
  };

  const savePrefs = async () => {
    await settingsApi.updatePreferences(prefs);
    toast.success('Preferences saved');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your account and preferences</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Profile</h3>
            <form onSubmit={saveProfile} className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Name</label>
                <input value={name} onChange={(e)=>setName(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-300 mb-1">Email</label>
                <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded"/>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-lg bg-primary-600 text-white">Save</button>
              </div>
            </form>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Preferences</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Theme</span>
                <select value={theme} onChange={(e)=> setTheme(e.target.value as any)} className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded">
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Email notifications</span>
                <input type="checkbox" checked={prefs.emailNotifications} onChange={(e)=> setPrefs({...prefs, emailNotifications: e.target.checked})}/>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Push notifications</span>
                <input type="checkbox" checked={prefs.pushNotifications} onChange={(e)=> setPrefs({...prefs, pushNotifications: e.target.checked})}/>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Weekly reports</span>
                <input type="checkbox" checked={prefs.weeklyReports} onChange={(e)=> setPrefs({...prefs, weeklyReports: e.target.checked})}/>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Currency</span>
                <select value={prefs.currency} onChange={(e)=> setPrefs({...prefs, currency: e.target.value as any})} className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded">
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Date format</span>
                <select value={prefs.dateFormat} onChange={(e)=> setPrefs({...prefs, dateFormat: e.target.value as any})} className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded">
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                </select>
              </div>
              <div className="flex justify-end">
                <button onClick={savePrefs} className="px-4 py-2 rounded-lg bg-primary-600 text-white">Save Preferences</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
