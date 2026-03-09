import { format, getDaysInMonth, getDay, startOfMonth } from 'date-fns';

export function getYearMonthFromSheetName(sheetName: string, referenceYear?: number): { year: number; month: number } {
  const now = new Date();
  const defaultResult = { year: now.getFullYear(), month: now.getMonth() + 1 };
  
  const match = sheetName.match(/(\d{4})[年\-\/](\d{1,2})/);
  if (match) {
    return { year: parseInt(match[1]), month: parseInt(match[2]) };
  }
  
  const monthMatch = sheetName.match(/(\d{1,2})月/);
  if (monthMatch) {
    const month = parseInt(monthMatch[1]);
    const year = referenceYear || now.getFullYear();
    return { year, month };
  }
  
  return defaultResult;
}

export function generateCalendarDays(year: number, month: number): (number | null)[] {
  const days: (number | null)[] = [];
  const firstDay = getDay(startOfMonth(new Date(year, month - 1)));
  
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  
  const daysInMonth = getDaysInMonth(new Date(year, month - 1));
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  
  return days;
}

export function formatDate(date: Date, formatStr: string): string {
  return format(date, formatStr);
}
