import { useAuthStore } from '../stores/authStore';
import { useSettingsStore, Preferences } from '../stores/settingsStore';

export async function updateProfile(data: Partial<{ name: string; email: string }>) {
  useAuthStore.getState().updateProfile(data);
}

export async function getPreferences(): Promise<Preferences> {
  return useSettingsStore.getState().preferences;
}

export async function updatePreferences(prefs: Partial<Preferences>): Promise<void> {
  useSettingsStore.getState().updatePreferences(prefs);
}
