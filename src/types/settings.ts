export interface UserSettings {
  myName: string;
  reminderEnabled: boolean;
  reminderTime: string;
  theme: 'light' | 'dark';
}

export const DEFAULT_SETTINGS: UserSettings = {
  myName: '',
  reminderEnabled: true,
  reminderTime: '21:00',
  theme: 'light',
};
