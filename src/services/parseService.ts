import * as FileSystem from 'expo-file-system';
import * as XLSX from 'xlsx';
import { ScheduleData, SheetData, EmployeeSchedule, DailySchedule } from '../types/schedule';
import { getYearMonthFromSheetName } from '../utils/dateUtils';
import { MAX_FILE_SIZE } from '../utils/constants';

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const parseService = {
  async parseExcelFile(fileUri: string): Promise<ScheduleData> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (!fileInfo.exists) {
        throw new Error('文件不存在');
      }
      
      if ('size' in fileInfo && fileInfo.size && fileInfo.size > MAX_FILE_SIZE) {
        throw new Error('文件大小超过限制（最大10MB）');
      }

      const fileContent = await FileSystem.readAsStringAsync(fileUri, {
        encoding: 'base64',
      });

      const workbook = XLSX.read(fileContent, { type: 'base64' });
      
      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('Excel文件中没有找到工作表');
      }

      const sheets: SheetData[] = workbook.SheetNames.map((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        return this.parseSheetData(jsonData, sheetName);
      });

      return {
        id: generateId(),
        importTime: Date.now(),
        sheets,
      };
    } catch (error) {
      console.error('Parse Excel error:', error);
      throw error;
    }
  },

  parseSheetData(data: any[][], sheetName: string): SheetData {
    const { year, month } = getYearMonthFromSheetName(sheetName);
    
    if (data.length < 2) {
      return { sheetName, year, month, employees: [] };
    }

    const headerRow = data[0] || [];
    const dateColumns: number[] = [];
    
    headerRow.forEach((cell: any, colIndex: number) => {
      if (typeof cell === 'number' && cell >= 1 && cell <= 31) {
        dateColumns.push(colIndex);
      }
    });

    const employees: EmployeeSchedule[] = [];
    
    for (let rowIndex = 1; rowIndex < data.length; rowIndex++) {
      const row = data[rowIndex];
      if (!row || row.length < 2) continue;
      
      const position = String(row[0] || '').trim();
      const name = String(row[1] || '').trim();
      
      if (!name || name === '') continue;
      
      const schedules: DailySchedule[] = dateColumns.map((colIndex, dateIndex) => {
        const shift = String(row[colIndex] || '').trim();
        return { date: dateIndex + 1, shift };
      });

      employees.push({ position, name, schedules });
    }

    return { sheetName, year, month, employees };
  },

  validateScheduleData(data: ScheduleData): { valid: boolean; message: string } {
    if (!data.sheets || data.sheets.length === 0) {
      return { valid: false, message: '没有找到有效的排班数据' };
    }

    for (const sheet of data.sheets) {
      if (!sheet.employees || sheet.employees.length === 0) {
        return { valid: false, message: `工作表"${sheet.sheetName}"中没有找到员工数据` };
      }
    }

    return { valid: true, message: '数据验证通过' };
  },
};
