import zipfile
import xml.etree.ElementTree as ET
import json
from datetime import datetime
import re

def get_shared_strings(xl_zip):
    shared_strings = []
    try:
        with xl_zip.open('xl/sharedStrings.xml') as f:
            tree = ET.parse(f)
            root = tree.getroot()
            ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            for si in root.findall('.//main:t', ns):
                shared_strings.append(si.text if si.text else '')
    except KeyError:
        pass
    return shared_strings

def parse_cell_value(cell, shared_strings):
    ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    
    cell_type = cell.get('t')
    value_elem = cell.find('main:v', ns)
    
    if value_elem is None:
        return None
    
    value_text = value_elem.text
    
    if cell_type == 's':
        try:
            idx = int(value_text)
            if 0 <= idx < len(shared_strings):
                return shared_strings[idx]
        except (ValueError, TypeError):
            pass
        return value_text
    elif cell_type == 'n' or cell_type is None:
        try:
            if '.' in str(value_text):
                return float(value_text)
            return int(value_text)
        except (ValueError, TypeError):
            return value_text
    else:
        return value_text

def get_column_index(cell_ref):
    col = 0
    for c in cell_ref:
        if c.isalpha():
            col = col * 26 + (ord(c.upper()) - ord('A') + 1)
        else:
            break
    return col - 1

def parse_sheet(xl_zip, sheet_path, shared_strings):
    with xl_zip.open(sheet_path) as f:
        tree = ET.parse(f)
        root = tree.getroot()
        ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
        
        rows_data = []
        for row in root.findall('.//main:row', ns):
            row_num = int(row.get('r', 0))
            cells = {}
            
            for cell in row.findall('main:c', ns):
                cell_ref = cell.get('r')
                col_idx = get_column_index(cell_ref)
                value = parse_cell_value(cell, shared_strings)
                cells[col_idx] = value
            
            rows_data.append((row_num, cells))
        
        rows_data.sort(key=lambda x: x[0])
        return [cells for _, cells in rows_data]

def extract_year_month(sheet_name, reference_year=None):
    year = None
    month = None
    
    match = re.search(r'(\d{4})[年\-\/](\d{1,2})', sheet_name)
    if match:
        year = int(match.group(1))
        month = int(match.group(2))
    
    return year, month

def parse_schedule_excel(file_path):
    result = {
        'id': datetime.now().strftime('%Y%m%d%H%M%S'),
        'importTime': int(datetime.now().timestamp() * 1000),
        'sheets': []
    }
    
    with zipfile.ZipFile(file_path, 'r') as xl_zip:
        shared_strings = get_shared_strings(xl_zip)
        
        with xl_zip.open('xl/workbook.xml') as f:
            tree = ET.parse(f)
            root = tree.getroot()
            ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            
            sheets_info = []
            for sheet in root.findall('.//main:sheet', ns):
                sheet_name = sheet.get('name')
                sheet_id = sheet.get('sheetId')
                r_id = sheet.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')
                sheets_info.append((sheet_name, sheet_id, r_id))
        
        with xl_zip.open('xl/_rels/workbook.xml.rels') as f:
            tree = ET.parse(f)
            root = tree.getroot()
            ns = {'rel': 'http://schemas.openxmlformats.org/package/2006/relationships'}
            
            sheet_paths = {}
            for rel in root.findall('.//rel:Relationship', ns):
                target = rel.get('Target')
                r_id = rel.get('Id')
                if target.startswith('worksheets/'):
                    sheet_paths[r_id] = f'xl/{target}'
        
        sheets_with_dates = []
        for sheet_name, sheet_id, r_id in sheets_info:
            sheet_path = sheet_paths.get(r_id)
            if not sheet_path:
                continue
            
            year, month = extract_year_month(sheet_name)
            
            if year is None:
                print(f"  跳过工作表 {sheet_name} (无明确年份)")
                continue
            
            if year != 2026:
                print(f"  跳过工作表 {sheet_name} (非2026年)")
                continue
            
            rows = parse_sheet(xl_zip, sheet_path, shared_strings)
            
            if not rows:
                continue
            
            header_row = rows[0] if rows else {}
            
            date_columns = []
            for col_idx, value in header_row.items():
                if isinstance(value, (int, float)) and 1 <= value <= 31:
                    date_columns.append((col_idx, int(value)))
            
            date_columns.sort(key=lambda x: x[1])
            date_col_indices = [col_idx for col_idx, _ in date_columns]
            
            employees = []
            for row_cells in rows[1:]:
                if 0 not in row_cells and 1 not in row_cells:
                    continue
                
                position = str(row_cells.get(0, '')).strip() if row_cells.get(0) is not None else ''
                name = str(row_cells.get(1, '')).strip() if row_cells.get(1) is not None else ''
                
                if not name or name == '':
                    continue
                
                schedules = []
                for date_idx, col_idx in enumerate(date_col_indices):
                    shift = row_cells.get(col_idx)
                    shift = str(shift).strip() if shift is not None else ''
                    schedules.append({
                        'date': date_idx + 1,
                        'shift': shift
                    })
                
                employees.append({
                    'position': position,
                    'name': name,
                    'schedules': schedules
                })
            
            if not employees:
                continue
            
            sheets_with_dates.append({
                'sheetName': sheet_name,
                'year': year,
                'month': month,
                'employees': employees
            })
        
        result['sheets'] = sheets_with_dates
    
    return result

if __name__ == '__main__':
    file_path = r'd:\trae\staff scheduling\服务台排班表.xlsx'
    
    print("=" * 60)
    print("服务台排班表解析测试")
    print("=" * 60)
    
    try:
        data = parse_schedule_excel(file_path)
        
        print("\n" + "=" * 60)
        print("解析结果汇总")
        print("=" * 60)
        print(f"总工作表数: {len(data['sheets'])}")
        
        total_employees = sum(len(s['employees']) for s in data['sheets'])
        print(f"总员工数: {total_employees}")
        
        sorted_sheets = sorted(data['sheets'], key=lambda x: (x['year'], x['month']), reverse=True)
        
        print("\n按年月排序的工作表:")
        for sheet in sorted_sheets[:10]:
            print(f"  {sheet['sheetName']} -> {sheet['year']}年{sheet['month']}月 ({len(sheet['employees'])}人)")
        
        if data['sheets']:
            print(f"\n最新月份: {sorted_sheets[0]['sheetName']} ({sorted_sheets[0]['year']}年{sorted_sheets[0]['month']}月)")
            print(f"最新月份员工数: {len(sorted_sheets[0]['employees'])}")
        
        with open(r'd:\trae\staff scheduling\schedule-app\test_data.json', 'w', encoding='utf-8') as f:
            data['sheets'] = sorted_sheets
            json.dump(data, f, ensure_ascii=False, indent=2)
        print("\n\n数据已保存到 test_data.json")
        
    except Exception as e:
        print(f"解析错误: {e}")
        import traceback
        traceback.print_exc()
