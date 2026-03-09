import { ShiftInfo } from '../types/schedule';

export const SHIFT_CONFIG: Record<string, ShiftInfo> = {
  '早': { name: '早班', time: '08:00-17:00', color: '#4CAF50' },
  '中': { name: '中班', time: '12:00-21:00', color: '#2196F3' },
  '晚': { name: '晚班', time: '20:30-08:30', color: '#9C27B0' },
  '常': { name: '常白班', time: '09:00-18:00', color: '#9E9E9E' },
  '白': { name: '白班', time: '09:00-21:00', color: '#FFC107' },
  '白2': { name: '白班2', time: '08:00-20:00', color: '#FF9800' },
  '调': { name: '调休', time: '-', color: '#F44336' },
  '小中': { name: '小中班', time: '-', color: '#00BCD4' },
  '': { name: '休息', time: '-', color: 'transparent' },
};

export const COLORS = {
  primary: '#2196F3',
  secondary: '#03A9F4',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: {
    primary: '#212121',
    secondary: '#757575',
    disabled: '#BDBDBD',
  },
  error: '#F44336',
  success: '#4CAF50',
  warning: '#FF9800',
  border: '#E0E0E0',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const STORAGE_KEYS = {
  SCHEDULE_DATA: '@schedule_data',
  USER_SETTINGS: '@user_settings',
  SPECIAL_RECORDS: '@special_records',
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
