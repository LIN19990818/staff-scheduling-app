export interface ShiftInfo {
  name: string;
  time: string;
  color: string;
}

export interface ScheduleData {
  id: string;
  importTime: number;
  sheets: SheetData[];
}

export interface SheetData {
  sheetName: string;
  year: number;
  month: number;
  employees: EmployeeSchedule[];
}

export interface EmployeeSchedule {
  position: string;
  name: string;
  schedules: DailySchedule[];
}

export interface DailySchedule {
  date: number;
  shift: string;
}

export interface SpecialRecord {
  id: string;
  employeeName: string;
  date: string;
  type: 'leave' | 'sick' | 'overtime' | 'other';
  note: string;
}
