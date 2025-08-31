import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Preferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyReports: boolean;
  currency: 'USD' | 'EUR' | 'GBP';
  dateFormat: 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY';
}

interface SettingsStore {
  preferences: Preferences;
  updatePreferences: (patch: Partial<Preferences>) => void;
}

const defaultPrefs: Preferences = {
  emailNotifications: true,
  pushNotifications: false,
  weeklyReports: true,
  currency: 'USD',
  dateFormat: 'YYYY-MM-DD',
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      preferences: defaultPrefs,
      updatePreferences: (patch) => set((s) => ({ preferences: { ...s.preferences, ...patch } })),
    }),
    { name: 'settings-storage' }
  )
);
