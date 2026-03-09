import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScheduleData, SpecialRecord } from '../types/schedule';
import { UserSettings, DEFAULT_SETTINGS } from '../types/settings';
import { STORAGE_KEYS } from '../utils/constants';

export const storageService = {
  async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error('Failed to get item:', error);
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error('Failed to set item:', error);
      throw error;
    }
  },

  async getScheduleData(): Promise<ScheduleData | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SCHEDULE_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get schedule data:', error);
      return null;
    }
  },

  async saveScheduleData(data: ScheduleData): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SCHEDULE_DATA, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save schedule data:', error);
      throw error;
    }
  },

  async clearScheduleData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SCHEDULE_DATA);
    } catch (error) {
      console.error('Failed to clear schedule data:', error);
      throw error;
    }
  },

  async getUserSettings(): Promise<UserSettings> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Failed to get user settings:', error);
      return DEFAULT_SETTINGS;
    }
  },

  async saveUserSettings(settings: UserSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save user settings:', error);
      throw error;
    }
  },

  async getSpecialRecords(): Promise<SpecialRecord[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SPECIAL_RECORDS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get special records:', error);
      return [];
    }
  },

  async saveSpecialRecords(records: SpecialRecord[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SPECIAL_RECORDS, JSON.stringify(records));
    } catch (error) {
      console.error('Failed to save special records:', error);
      throw error;
    }
  },

  async addSpecialRecord(record: SpecialRecord): Promise<void> {
    const records = await this.getSpecialRecords();
    records.push(record);
    await this.saveSpecialRecords(records);
  },

  async clearAllData(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.SCHEDULE_DATA),
        AsyncStorage.removeItem(STORAGE_KEYS.USER_SETTINGS),
        AsyncStorage.removeItem(STORAGE_KEYS.SPECIAL_RECORDS),
      ]);
    } catch (error) {
      console.error('Failed to clear all data:', error);
      throw error;
    }
  },
};
