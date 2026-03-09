import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  TextInput,
  Dimensions,
  Modal,
} from 'react-native';
import { storageService } from './src/services/storageService';
import { parseService } from './src/services/parseService';
import { fileService } from './src/services/fileService';
import { ScheduleData, SheetData, EmployeeSchedule } from './src/types/schedule';
import { COLORS, SPACING, SHIFT_CONFIG } from './src/utils/constants';
import { formatDate } from './src/utils/dateUtils';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// 响应式设计：根据屏幕宽度调整字体大小
const scale = SCREEN_WIDTH / 375; // 以iPhone 6/7/8为基准
const normalize = (size: number) => Math.round(size * scale);

// 高分辨率屏幕适配
const isLargeScreen = SCREEN_WIDTH >= 1080;
const fontScale = isLargeScreen ? 1.8 : 1;
const spacingScale = isLargeScreen ? 1.5 : 1;

const SHIFT_COLORS: Record<string, { bg: string; text: string; gradient: string }> = {
  '早': { bg: '#10B981', text: '#ffffff', gradient: '#059669' },
  '中': { bg: '#3B82F6', text: '#ffffff', gradient: '#2563EB' },
  '晚': { bg: '#8B5CF6', text: '#ffffff', gradient: '#7C3AED' },
  '常': { bg: '#6B7280', text: '#ffffff', gradient: '#4B5563' },
  '白': { bg: '#F59E0B', text: '#ffffff', gradient: '#D97706' },
  '白2': { bg: '#F97316', text: '#ffffff', gradient: '#EA580C' },
  '调': { bg: '#EF4444', text: '#ffffff', gradient: '#DC2626' },
  '小中': { bg: '#06B6D4', text: '#ffffff', gradient: '#0891B2' },
  '休': { bg: '#E5E7EB', text: '#6B7280', gradient: '#D1D5DB' },
};

const DEFAULT_EMPLOYEE_KEY = '@default_employee';
const DEFAULT_AVATAR_KEY = '@default_avatar';

const AVATAR_OPTIONS = ['👤', '😊', '😎', '🤓', '👨', '👩', '🧑', '👦', '👧', '🦸', '🧙', '👨‍💻', '👩‍💻', '🧑‍💻', '🎯', '⭐', '🌟', '💪', '🔥', '💎'];

// 获取当前日期
const getCurrentDate = () => new Date();

// 获取星期几名称
const getWeekDayName = (date: Date) => {
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return weekDays[date.getDay()];
};

export default function App() {
  const [scheduleData, setScheduleData] = useState<ScheduleData | null>(null);
  const [currentSheetIndex, setCurrentSheetIndex] = useState(0);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeSchedule | null>(null);
  const [defaultEmployeeName, setDefaultEmployeeName] = useState<string>('');
  const [defaultAvatar, setDefaultAvatar] = useState<string>('👤');
  const [isLoading, setIsLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'list' | 'detail'>('home');
  const [searchText, setSearchText] = useState('');
  const [filterPosition, setFilterPosition] = useState<string>('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [settingsSearchText, setSettingsSearchText] = useState('');
  
  // 高级查询条件
  const [queryDate, setQueryDate] = useState<number>(0); // 0表示不查询
  const [queryShift, setQueryShift] = useState<string>(''); // 空表示不查询
  const [showQueryPanel, setShowQueryPanel] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      let data = await storageService.getScheduleData();
      
      if (!data) {
        const testData = require('./test_data.json');
        data = testData as ScheduleData;
        await storageService.saveScheduleData(data);
      }
      
      const validSheets = data.sheets.filter(sheet => {
        const hasValidEmployees = sheet.employees.some(emp => 
          emp.schedules && emp.schedules.some(s => s.shift && s.shift.trim() !== '')
        );
        const isNotTimeSheet = !sheet.sheetName.includes('时间');
        return hasValidEmployees && isNotTimeSheet;
      });
      
      const sortedSheets = validSheets.sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
      
      const limitedSheets = sortedSheets.slice(0, 6);
      
      data = { ...data, sheets: limitedSheets };
      setScheduleData(data);

      const savedDefault = await storageService.getItem(DEFAULT_EMPLOYEE_KEY);
      if (savedDefault) {
        setDefaultEmployeeName(savedDefault);
      }

      const savedAvatar = await storageService.getItem(DEFAULT_AVATAR_KEY);
      if (savedAvatar) {
        setDefaultAvatar(savedAvatar);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = async () => {
    try {
      setImporting(true);
      const result = await fileService.pickExcelFile();
      
      if (!result) {
        setImporting(false);
        return;
      }

      const newData = await parseService.parseExcelFile(result.uri);
      const validation = parseService.validateScheduleData(newData);

      if (!validation.valid) {
        throw new Error(validation.message);
      }

      // 获取当前日期
      const today = getCurrentDate();
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth() + 1;
      const currentDate = today.getDate();

      // 获取现有数据
      const existingData = await storageService.getScheduleData();
      
      // 智能合并数据
      let mergedData: ScheduleData;
      
      if (existingData && existingData.sheets.length > 0) {
        // 创建新数据的映射
        const newDataMap = new Map<string, SheetData>();
        newData.sheets.forEach(sheet => {
          newDataMap.set(`${sheet.year}-${sheet.month}`, sheet);
        });
        
        // 合并数据
        const mergedSheets: SheetData[] = [];
        
        // 处理现有数据中的每个月份
        existingData.sheets.forEach(existingSheet => {
          const key = `${existingSheet.year}-${existingSheet.month}`;
          const newSheet = newDataMap.get(key);
          
          if (newSheet) {
            // 同月份需要合并
            const mergedEmployees = existingSheet.employees.map(existingEmp => {
              const newEmp = newSheet.employees.find(e => e.name === existingEmp.name);
              
              if (newEmp) {
                // 合并排班数据：过去保留，未来覆盖
                const mergedSchedules = existingEmp.schedules.map((schedule, index) => {
                  const date = index + 1;
                  const isPast = existingSheet.year < currentYear || 
                    (existingSheet.year === currentYear && existingSheet.month < currentMonth) ||
                    (existingSheet.year === currentYear && existingSheet.month === currentMonth && date < currentDate);
                  
                  if (isPast) {
                    // 过去的日期保留原数据
                    return schedule;
                  } else {
                    // 未来日期使用新数据
                    return newEmp.schedules[index] || schedule;
                  }
                });
                
                return { ...existingEmp, schedules: mergedSchedules };
              }
              
              return existingEmp;
            });
            
            // 添加新员工（不在现有数据中的）
            newSheet.employees.forEach(newEmp => {
              if (!mergedEmployees.find(e => e.name === newEmp.name)) {
                mergedEmployees.push(newEmp);
              }
            });
            
            mergedSheets.push({ ...existingSheet, employees: mergedEmployees });
            newDataMap.delete(key);
          } else {
            // 现有数据中的月份在新数据中不存在，保留原数据
            mergedSheets.push(existingSheet);
          }
        });
        
        // 添加新数据中的新月份
        newDataMap.forEach(sheet => {
          mergedSheets.push(sheet);
        });
        
        // 排序
        mergedSheets.sort((a, b) => {
          if (a.year !== b.year) return b.year - a.year;
          return b.month - a.month;
        });
        
        mergedData = { sheets: mergedSheets.slice(0, 6) };
      } else {
        // 没有现有数据，直接使用新数据
        mergedData = newData;
      }

      // 统计导入结果
      const validSheets = mergedData.sheets.filter(sheet => {
        const hasValidEmployees = sheet.employees.some(emp => 
          emp.schedules && emp.schedules.some(s => s.shift && s.shift.trim() !== '')
        );
        const isNotTimeSheet = !sheet.sheetName?.includes('时间');
        return hasValidEmployees && isNotTimeSheet;
      });

      const totalEmployees = validSheets.reduce((sum, sheet) => sum + sheet.employees.length, 0);
      const uniqueEmployees = new Set(validSheets.flatMap(s => s.employees.map(e => e.name))).size;

      await storageService.saveScheduleData({
        ...mergedData,
        importTime: Date.now()
      });
      setScheduleData({
        ...mergedData,
        importTime: Date.now()
      });
      setCurrentSheetIndex(0);
      
      // 显示详细的导入结果
      Alert.alert(
        '✅ 导入成功',
        `文件：${result.name}\n\n` +
        `📊 有效工作表：${validSheets.length} 个\n` +
        `👥 员工总数：${totalEmployees} 人次\n` +
        `👤 独立员工：${uniqueEmployees} 人\n\n` +
        `📅 已智能合并：过去日期保留，未来日期更新`,
        [{ text: '确定' }]
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : '导入失败，请重试';
      Alert.alert('❌ 导入失败', message);
    } finally {
      setImporting(false);
    }
  };

  const setDefaultEmployee = async (name: string) => {
    setDefaultEmployeeName(name);
    await storageService.setItem(DEFAULT_EMPLOYEE_KEY, name);
  };

  const setDefaultAvatarEmoji = async (avatar: string) => {
    setDefaultAvatar(avatar);
    await storageService.setItem(DEFAULT_AVATAR_KEY, avatar);
  };

  const currentSheet = scheduleData?.sheets[currentSheetIndex];
  const latestSheet = scheduleData?.sheets[0];
  
  const latestMonthEmployeeCount = useMemo(() => {
    if (!latestSheet) return 0;
    return latestSheet.employees.length;
  }, [latestSheet]);

  const allEmployeesForSettings = useMemo(() => {
    if (!latestSheet) return [];
    return latestSheet.employees
      .filter(emp => emp.name && emp.name.trim() !== '')
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  }, [latestSheet]);

  const filteredEmployeesForSettings = useMemo(() => {
    if (!settingsSearchText) return allEmployeesForSettings;
    return allEmployeesForSettings.filter(emp =>
      emp.name.toLowerCase().includes(settingsSearchText.toLowerCase())
    );
  }, [allEmployeesForSettings, settingsSearchText]);

  const positions = useMemo(() => {
    if (!currentSheet) return [];
    const posSet = new Set<string>();
    currentSheet.employees.forEach(emp => {
      if (emp.position) posSet.add(emp.position);
    });
    return Array.from(posSet).sort();
  }, [currentSheet]);

  const filteredEmployees = useMemo(() => {
    if (!currentSheet) return [];
    
    let employees = currentSheet.employees.filter(emp => {
      const matchesSearch = !searchText || 
        emp.name.toLowerCase().includes(searchText.toLowerCase());
      const matchesPosition = !filterPosition || emp.position === filterPosition;
      
      // 高级查询：日期和班次筛选
      let matchesQuery = true;
      if (queryDate > 0 && queryShift) {
        const schedule = emp.schedules.find(s => s.date === queryDate);
        matchesQuery = schedule?.shift === queryShift;
      } else if (queryDate > 0) {
        // 只查询日期，显示该日期有班次的员工
        const schedule = emp.schedules.find(s => s.date === queryDate);
        matchesQuery = schedule?.shift && schedule.shift.trim() !== '';
      } else if (queryShift) {
        // 只查询班次，显示该班次的员工
        matchesQuery = emp.schedules.some(s => s.shift === queryShift);
      }
      
      return matchesSearch && matchesPosition && matchesQuery;
    });

    if (defaultEmployeeName) {
      const defaultIndex = employees.findIndex(emp => emp.name === defaultEmployeeName);
      if (defaultIndex > 0) {
        const defaultEmp = employees.splice(defaultIndex, 1)[0];
        employees.unshift(defaultEmp);
      }
    }
    
    return employees;
  }, [currentSheet, searchText, filterPosition, defaultEmployeeName, queryDate, queryShift]);

  const defaultEmployee = useMemo(() => {
    if (!currentSheet || !defaultEmployeeName) return null;
    return currentSheet.employees.find(emp => emp.name === defaultEmployeeName) || null;
  }, [currentSheet, defaultEmployeeName]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>加载中...</Text>
        </View>
      </View>
    );
  }

  const renderSettingsModal = () => (
    <>
      <Modal
        visible={showSettingsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSettingsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>设置默认员工</Text>
              <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalSearchBox}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.modalSearchInput}
                placeholder="搜索员工姓名..."
                value={settingsSearchText}
                onChangeText={setSettingsSearchText}
                placeholderTextColor="#9CA3AF"
              />
              {settingsSearchText.length > 0 && (
                <TouchableOpacity onPress={() => setSettingsSearchText('')} style={styles.clearButton}>
                  <Text style={styles.clearButtonText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {defaultEmployeeName && (
              <TouchableOpacity
                style={styles.clearDefaultButton}
                onPress={() => {
                  setDefaultEmployee('');
                  setShowSettingsModal(false);
                }}
              >
                <Text style={styles.clearDefaultText}>取消默认员工设置</Text>
              </TouchableOpacity>
            )}
            
            <ScrollView style={styles.modalList} showsVerticalScrollIndicator={false}>
              {filteredEmployeesForSettings.map((employee, index) => {
                const isSelected = employee.name === defaultEmployeeName;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.modalEmployeeItem, isSelected && styles.modalEmployeeItemSelected]}
                    onPress={() => {
                      setDefaultEmployee(employee.name);
                      setShowSettingsModal(false);
                    }}
                  >
                    <View style={[styles.modalEmployeeAvatar, isSelected && styles.modalAvatarSelected]}>
                      <Text style={[styles.modalEmployeeAvatarText, isSelected && { color: '#fff' }]}>
                        {employee.name.charAt(0)}
                      </Text>
                    </View>
                    <View style={styles.modalEmployeeInfo}>
                      <Text style={[styles.modalEmployeeName, isSelected && styles.modalNameSelected]}>
                        {employee.name}
                      </Text>
                      <Text style={styles.modalEmployeePosition}>{employee.position}</Text>
                    </View>
                    {isSelected && (
                      <Text style={styles.modalCheckMark}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
              
              {filteredEmployeesForSettings.length === 0 && (
                <View style={styles.modalEmpty}>
                  <Text style={styles.modalEmptyText}>没有找到匹配的员工</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAvatarPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAvatarPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.avatarModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>选择头像</Text>
              <TouchableOpacity onPress={() => setShowAvatarPicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.avatarGrid}>
              {AVATAR_OPTIONS.map((avatar, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.avatarOption,
                    defaultAvatar === avatar && styles.avatarOptionSelected
                  ]}
                  onPress={() => {
                    setDefaultAvatarEmoji(avatar);
                    setShowAvatarPicker(false);
                  }}
                >
                  <Text style={styles.avatarEmoji}>{avatar}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );

  const renderHomeScreen = () => (
    <ScrollView style={styles.screenContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.heroSection}>
        <View style={styles.heroIcon}>
          <Text style={styles.heroEmoji}>🗓️</Text>
        </View>
        <Text style={styles.heroTitle}>服务台排班表</Text>
        <Text style={styles.heroSubtitle}>轻松查看，高效排班</Text>
      </View>

      <View style={styles.actionCard}>
        <TouchableOpacity
          style={styles.importButton}
          onPress={handleImport}
          disabled={importing}
          activeOpacity={0.8}
        >
          <View style={styles.importButtonContent}>
            {importing ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Text style={styles.importButtonIcon}>📥</Text>
                <Text style={styles.importButtonText}>导入排班表</Text>
              </>
            )}
          </View>
        </TouchableOpacity>

        {scheduleData && (
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{scheduleData.sheets.length}</Text>
              <Text style={styles.statLabel}>月份</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{latestMonthEmployeeCount}</Text>
              <Text style={styles.statLabel}>员工</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {formatDate(new Date(scheduleData.importTime), 'MM/dd')}
              </Text>
              <Text style={styles.statLabel}>更新</Text>
            </View>
          </View>
        )}
      </View>

      {defaultEmployee && currentSheet && (
        <View style={styles.sectionCard}>
          <View style={styles.myScheduleHeader}>
            <Text style={styles.sectionTitle}>我的排班</Text>
            <TouchableOpacity onPress={() => {
              setSelectedEmployee(defaultEmployee);
              setActiveTab('detail');
            }}>
              <Text style={styles.viewAllText}>查看详情 →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.myScheduleCard}>
            <View style={styles.myScheduleInfo}>
              <View style={styles.myScheduleAvatar}>
                <Text style={styles.myScheduleAvatarText}>{defaultAvatar}</Text>
              </View>
              <View>
                <Text style={styles.myScheduleName}>{defaultEmployee.name}</Text>
                <Text style={styles.mySchedulePosition}>{defaultEmployee.position}</Text>
              </View>
            </View>
            <View style={styles.myScheduleDays}>
              {(() => {
                const today = getCurrentDate();
                const currentYear = today.getFullYear();
                const currentMonth = today.getMonth() + 1;
                const todayDate = today.getDate();
                const days = [];
                
                // 检查当前显示的是否是本月排班表
                const isCurrentMonth = currentSheet && currentSheet.year === currentYear && currentSheet.month === currentMonth;
                
                for (let i = 0; i < 5; i++) {
                  const checkDate = new Date(currentYear, currentMonth - 1, todayDate + i);
                  const dateNum = checkDate.getDate();
                  const monthNum = checkDate.getMonth() + 1;
                  
                  // 查找对应日期的排班
                  let schedule = null;
                  if (isCurrentMonth) {
                    // 如果是本月，直接从当前排班表查找
                    schedule = defaultEmployee.schedules.find(s => s.date === dateNum);
                  } else {
                    // 如果不是本月，需要找到对应月份的排班表
                    const targetSheet = scheduleData?.sheets.find(s => s.year === checkDate.getFullYear() && s.month === monthNum);
                    if (targetSheet) {
                      const targetEmployee = targetSheet.employees.find(e => e.name === defaultEmployee.name);
                      if (targetEmployee) {
                        schedule = targetEmployee.schedules.find(s => s.date === dateNum);
                      }
                    }
                  }
                  
                  const shift = schedule?.shift || '';
                  const colors = SHIFT_COLORS[shift] || { bg: '#E5E7EB', text: '#6B7280' };
                  const weekDay = getWeekDayName(checkDate);
                  
                  days.push(
                    <View key={i} style={styles.dayShiftContainer}>
                      <Text style={styles.dayLabel}>{i === 0 ? '今天' : weekDay}</Text>
                      <Text style={[styles.dayDateLabel, i === 0 && styles.todayDateLabel]}>
                        {monthNum}/{dateNum}
                      </Text>
                      <View style={[styles.dayShiftBadge, { backgroundColor: colors.bg }]}>
                        <Text style={[styles.dayShiftText, { color: shift ? '#fff' : '#6B7280' }]}>
                          {shift || '休'}
                        </Text>
                      </View>
                    </View>
                  );
                }
                
                return days;
              })()}
            </View>
          </View>
        </View>
      )}

      <View style={styles.sectionCard}>
        <View style={styles.myScheduleHeader}>
          <Text style={styles.sectionTitle}>⚙️ 设置</Text>
        </View>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => setShowSettingsModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.settingIcon}>
            <Text style={styles.settingEmoji}>{defaultAvatar}</Text>
          </View>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>默认员工</Text>
            <Text style={styles.settingValue}>
              {defaultEmployeeName || '点击设置'}
            </Text>
          </View>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>
        
        {defaultEmployeeName && (
          <TouchableOpacity
            style={styles.avatarSettingItem}
            onPress={() => setShowAvatarPicker(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.avatarSettingLabel}>更换头像</Text>
            <View style={styles.avatarPreviewContainer}>
              <Text style={styles.avatarPreviewEmoji}>{defaultAvatar}</Text>
              <Text style={styles.avatarPreviewArrow}>›</Text>
            </View>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={styles.resetButton}
          onPress={() => {
            Alert.alert(
              '⚠️ 重置排班数据',
              '确定要清除所有排班数据吗？\n\n此操作不可撤销，请谨慎操作。',
              [
                { text: '取消', style: 'cancel' },
                { 
                  text: '确定重置', 
                  style: 'destructive',
                  onPress: async () => {
                    await storageService.clearScheduleData();
                    setScheduleData(null);
                    setCurrentSheetIndex(0);
                    setDefaultEmployeeName('');
                    Alert.alert('✅ 重置成功', '排班数据已清除，请重新导入排班表');
                  }
                }
              ]
            );
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.resetButtonText}>🗑️ 重置排班数据</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>班次说明</Text>
        <View style={styles.shiftLegendGrid}>
          {Object.entries(SHIFT_CONFIG)
            .filter(([key]) => key !== '')
            .map(([key, info]) => {
              const colors = SHIFT_COLORS[key] || { bg: '#9CA3AF', text: '#fff' };
              return (
                <View key={key} style={styles.shiftLegendItem}>
                  <View style={[styles.shiftLegendBadge, { backgroundColor: colors.bg }]}>
                    <Text style={styles.shiftLegendKey}>{key}</Text>
                  </View>
                  <View style={styles.shiftLegendInfo}>
                    <Text style={styles.shiftLegendName}>{info.name}</Text>
                    <Text style={styles.shiftLegendTime}>{info.time}</Text>
                  </View>
                </View>
              );
            })}
        </View>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderListScreen = () => {
    if (!scheduleData) {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconLarge}>
            <Text style={styles.emptyEmoji}>📭</Text>
          </View>
          <Text style={styles.emptyTitle}>暂无排班数据</Text>
          <Text style={styles.emptySubtitle}>请先导入排班表文件</Text>
        </View>
      );
    }

    return (
      <View style={styles.listContainer}>
        <View style={styles.monthSelector}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.monthScrollContent}
          >
            {scheduleData.sheets.map((sheet, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.monthChip,
                  currentSheetIndex === index && styles.monthChipActive,
                ]}
                onPress={() => {
                  setCurrentSheetIndex(index);
                  setSearchText('');
                  setFilterPosition('');
                }}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.monthChipText,
                  currentSheetIndex === index && styles.monthChipTextActive,
                ]}>
                  {sheet.month}月
                </Text>
                <Text style={[
                  styles.monthChipYear,
                  currentSheetIndex === index && styles.monthChipTextActive,
                ]}>
                  {sheet.year}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.filterSection}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="搜索员工姓名..."
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor="#9CA3AF"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')} style={styles.clearButton}>
                <Text style={styles.clearButtonText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {positions.length > 1 && (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.positionScroll}
              contentContainerStyle={styles.positionScrollContent}
            >
              <TouchableOpacity
                style={[styles.positionChip, !filterPosition && styles.positionChipActive]}
                onPress={() => setFilterPosition('')}
                activeOpacity={0.7}
              >
                <Text style={[styles.positionChipText, !filterPosition && styles.positionChipTextActive]}>
                  全部
                </Text>
              </TouchableOpacity>
              {positions.map(pos => (
                <TouchableOpacity
                  key={pos}
                  style={[styles.positionChip, filterPosition === pos && styles.positionChipActive]}
                  onPress={() => setFilterPosition(pos)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.positionChipText, filterPosition === pos && styles.positionChipTextActive]}>
                    {pos}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* 高级查询面板 */}
        <View style={styles.querySection}>
          <TouchableOpacity 
            style={styles.queryToggle}
            onPress={() => setShowQueryPanel(!showQueryPanel)}
            activeOpacity={0.7}
          >
            <Text style={styles.queryToggleIcon}>🔍</Text>
            <Text style={styles.queryToggleText}>高级查询</Text>
            <Text style={styles.queryToggleArrow}>{showQueryPanel ? '▲' : '▼'}</Text>
          </TouchableOpacity>
          
          {showQueryPanel && (
            <View style={styles.queryPanel}>
              <View style={styles.queryRow}>
                <Text style={styles.queryLabel}>日期:</Text>
                <View style={styles.dateInput}>
                  <TextInput
                    style={styles.dateTextInput}
                    placeholder="选择日期(1-31)"
                    value={queryDate > 0 ? String(queryDate) : ''}
                    onChangeText={(text) => setQueryDate(text ? parseInt(text) || 0 : 0)}
                    keyboardType="number-pad"
                    maxLength={2}
                    placeholderTextColor="#9CA3AF"
                  />
                  {queryDate > 0 && (
                    <TouchableOpacity onPress={() => setQueryDate(0)} style={styles.queryClearBtn}>
                      <Text style={styles.queryClearText}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
              
              <View style={styles.queryRow}>
                <Text style={styles.queryLabel}>班次:</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  style={styles.shiftScroll}
                >
                  <TouchableOpacity
                    style={[styles.shiftChip, !queryShift && styles.shiftChipActive]}
                    onPress={() => setQueryShift('')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.shiftChipText, !queryShift && styles.shiftChipTextActive]}>全部</Text>
                  </TouchableOpacity>
                  {['早', '中', '晚', '常', '白', '白2', '调', '小中'].map(shift => {
                    const colors = SHIFT_COLORS[shift] || { bg: '#9CA3AF', text: '#fff' };
                    return (
                      <TouchableOpacity
                        key={shift}
                        style={[styles.shiftChip, queryShift === shift && { backgroundColor: colors.bg, borderColor: colors.bg }]}
                        onPress={() => setQueryShift(shift)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.shiftChipText, queryShift === shift && { color: '#fff' }]}>{shift}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
              
              {(queryDate > 0 || queryShift) && (
                <View style={styles.queryResult}>
                  <Text style={styles.queryResultText}>
                    查询结果: <Text style={styles.queryResultHighlight}>{filteredEmployees.length}</Text> 人
                    {queryDate > 0 && ` · ${currentSheet?.month}月${queryDate}日`}
                    {queryShift && ` · ${queryShift}班`}
                  </Text>
                  <TouchableOpacity 
                    onPress={() => { setQueryDate(0); setQueryShift(''); }}
                    style={styles.clearQueryBtn}
                  >
                    <Text style={styles.clearQueryText}>清除查询</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>

        <View style={styles.resultInfo}>
          <Text style={styles.resultText}>
            显示 <Text style={styles.resultHighlight}>{filteredEmployees.length}</Text> 人
            {filterPosition && ` · ${filterPosition}`}
          </Text>
        </View>

        <ScrollView 
          style={styles.employeeScroll} 
          showsVerticalScrollIndicator={false}
        >
          {filteredEmployees.map((employee, index) => {
            const isDefault = employee.name === defaultEmployeeName;
            return (
              <TouchableOpacity
                key={index}
                style={[styles.employeeCard, isDefault && styles.defaultEmployeeCard]}
                onPress={() => {
                  setSelectedEmployee(employee);
                  setActiveTab('detail');
                }}
                activeOpacity={0.7}
              >
                <View style={styles.employeeHeader}>
                  <View style={[styles.employeeAvatar, isDefault && styles.defaultAvatar]}>
                    <Text style={styles.employeeAvatarText}>
                      {isDefault ? defaultAvatar : employee.name.charAt(0)}
                    </Text>
                    {isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>⭐</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.employeeInfo}>
                    <View style={styles.employeeNameRow}>
                      <Text style={[styles.employeeName, isDefault && styles.defaultName]}>{employee.name}</Text>
                      <View style={[styles.positionTag, { backgroundColor: employee.position === 'IM' ? '#DBEAFE' : '#FEE2E2' }]}>
                        <Text style={[styles.positionTagText, { color: employee.position === 'IM' ? '#1E40AF' : '#991B1B' }]}>
                          {employee.position}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.employeeShiftPreview}>
                      {(() => {
                        const today = getCurrentDate();
                        const currentYear = today.getFullYear();
                        const currentMonth = today.getMonth() + 1;
                        const todayDate = today.getDate();
                        
                        // 查找今天的排班
                        let todaySchedule = employee.schedules.find(s => s.date === todayDate);
                        
                        // 如果当前显示的不是本月，尝试找到本月的排班表
                        if (!todaySchedule && currentSheet) {
                          const isCurrentMonth = currentSheet.year === currentYear && currentSheet.month === currentMonth;
                          if (!isCurrentMonth && scheduleData) {
                            const currentMonthSheet = scheduleData.sheets.find(s => 
                              s.year === currentYear && s.month === currentMonth
                            );
                            if (currentMonthSheet) {
                              const currentMonthEmployee = currentMonthSheet.employees.find(e => e.name === employee.name);
                              if (currentMonthEmployee) {
                                todaySchedule = currentMonthEmployee.schedules.find(s => s.date === todayDate);
                              }
                            }
                          }
                        }
                        
                        const shift = todaySchedule?.shift;
                        return `今日: ${shift || '休息'}`;
                      })()}
                    </Text>
                  </View>
                  <Text style={styles.employeeArrow}>→</Text>
                </View>
                
                <View style={styles.shiftPreviewRow}>
                  {(() => {
                    const today = getCurrentDate();
                    const currentYear = today.getFullYear();
                    const currentMonth = today.getMonth() + 1;
                    const todayDate = today.getDate();
                    const days = [];
                    
                    // 显示前4天 + 今天 + 后5天
                    for (let i = -4; i <= 5; i++) {
                      const checkDate = new Date(currentYear, currentMonth - 1, todayDate + i);
                      const dateNum = checkDate.getDate();
                      const monthNum = checkDate.getMonth() + 1;
                      const yearNum = checkDate.getFullYear();
                      
                      // 查找对应日期的排班
                      let schedule = null;
                      
                      // 首先检查当前排班表
                      if (currentSheet && currentSheet.year === yearNum && currentSheet.month === monthNum) {
                        schedule = employee.schedules.find(s => s.date === dateNum);
                      } else if (scheduleData) {
                        // 查找对应月份的排班表
                        const targetSheet = scheduleData.sheets.find(s => s.year === yearNum && s.month === monthNum);
                        if (targetSheet) {
                          const targetEmployee = targetSheet.employees.find(e => e.name === employee.name);
                          if (targetEmployee) {
                            schedule = targetEmployee.schedules.find(s => s.date === dateNum);
                          }
                        }
                      }
                      
                      const shift = schedule?.shift || '';
                      const colors = SHIFT_COLORS[shift] || { bg: '#E5E7EB', text: '#6B7280' };
                      const isToday = i === 0;
                      
                      days.push(
                        <View
                          key={i}
                          style={[
                            styles.shiftMiniBadge,
                            { backgroundColor: colors.bg },
                            isToday && styles.todayShiftBadge,
                          ]}
                        >
                          <Text style={[styles.shiftMiniText, { color: shift ? '#fff' : '#6B7280' }]}>
                            {shift || '-'}
                          </Text>
                        </View>
                      );
                    }
                    
                    return days;
                  })()}
                </View>
              </TouchableOpacity>
            );
          })}
          
          {filteredEmployees.length === 0 && (
            <View style={styles.emptyResult}>
              <Text style={styles.emptyResultIcon}>🔍</Text>
              <Text style={styles.emptyResultText}>没有找到匹配的员工</Text>
            </View>
          )}
          
          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
    );
  };

  const renderDetailScreen = () => {
    const displayEmployee = selectedEmployee || defaultEmployee;
    
    if (!displayEmployee || !currentSheet) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>👤</Text>
          <Text style={styles.emptyTitle}>请选择一个员工</Text>
          <Text style={styles.emptySubtitle}>点击排班列表中的员工查看详情</Text>
        </View>
      );
    }

    const stats: Record<string, number> = {};
    displayEmployee.schedules.forEach(s => {
      if (s.shift) {
        stats[s.shift] = (stats[s.shift] || 0) + 1;
      }
    });

    const daysInMonth = new Date(currentSheet.year, currentSheet.month, 0).getDate();
    const firstDay = new Date(currentSheet.year, currentSheet.month - 1, 1).getDay();
    const today = getCurrentDate();
    const todayDate = today.getDate();
    const isCurrentMonth = currentSheet.year === today.getFullYear() && currentSheet.month === today.getMonth() + 1;

    return (
      <ScrollView style={styles.screenContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.detailHeader}>
          <View style={[styles.detailAvatar, displayEmployee.name === defaultEmployeeName && styles.defaultDetailAvatar]}>
            <Text style={styles.detailAvatarText}>
              {displayEmployee.name === defaultEmployeeName ? defaultAvatar : displayEmployee.name.charAt(0)}
            </Text>
            {displayEmployee.name === defaultEmployeeName && (
              <View style={styles.detailDefaultBadge}>
                <Text style={styles.detailDefaultText}>⭐</Text>
              </View>
            )}
          </View>
          <Text style={styles.detailName}>{displayEmployee.name}</Text>
          <View style={styles.detailPositionBadge}>
            <Text style={styles.detailPositionText}>{displayEmployee.position}</Text>
          </View>
          <Text style={styles.detailMonth}>
            {currentSheet.year}年{currentSheet.month}月排班
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>班次统计</Text>
          <View style={styles.statsGrid}>
            {Object.entries(stats)
              .sort((a, b) => b[1] - a[1])
              .map(([shift, count]) => {
                const colors = SHIFT_COLORS[shift] || { bg: '#9CA3AF', text: '#fff' };
                const shiftConfig = SHIFT_CONFIG[shift];
                return (
                  <View key={shift} style={styles.statsCard}>
                    <View style={[styles.statsBadge, { backgroundColor: colors.bg }]}>
                      <Text style={styles.statsBadgeText}>{shift}</Text>
                    </View>
                    <Text style={styles.statsCount}>{count}</Text>
                    <Text style={styles.statsUnit}>天</Text>
                    <Text style={styles.statsName}>{shiftConfig?.name || shift}</Text>
                  </View>
                );
              })}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>排班日历</Text>
          <View style={styles.calendarContainer}>
            <View style={styles.calendarHeader}>
              {['日', '一', '二', '三', '四', '五', '六'].map((day, i) => (
                <View key={i} style={styles.calendarHeaderCell}>
                  <Text style={[
                    styles.calendarHeaderText,
                    (i === 0 || i === 6) && styles.calendarHeaderWeekend
                  ]}>
                    {day}
                  </Text>
                </View>
              ))}
            </View>
            {(() => {
              const rows = [];
              let cells = [];
              
              // 添加空白单元格（第一周）
              for (let i = 0; i < firstDay; i++) {
                cells.push(
                  <View key={`empty-${i}`} style={styles.calendarCell}>
                    <Text style={styles.calendarEmptyText}> </Text>
                  </View>
                );
              }
              
              // 添加日期单元格
              for (let date = 1; date <= daysInMonth; date++) {
                const schedule = displayEmployee.schedules.find(s => s.date === date);
                const shift = schedule?.shift || '';
                const colors = SHIFT_COLORS[shift] || { bg: '#F9FAFB', text: '#374151' };
                const isToday = isCurrentMonth && date === todayDate;
                const cellIndex = firstDay + date - 1;
                const isWeekend = cellIndex % 7 === 0 || cellIndex % 7 === 6;
                
                cells.push(
                  <View
                    key={date}
                    style={[
                      styles.calendarCell,
                      { backgroundColor: shift ? colors.bg : '#FFFFFF' },
                      isToday && styles.calendarToday,
                    ]}
                  >
                    <Text style={[
                      styles.calendarDate,
                      { color: shift ? '#fff' : isWeekend ? '#EF4444' : '#374151' },
                      isToday && styles.todayDateText,
                    ]}>
                      {date}
                    </Text>
                    {shift && (
                      <View style={[styles.calendarShiftBadge, { backgroundColor: 'rgba(255,255,255,0.3)' }]}>
                        <Text style={[styles.calendarShiftText, { color: '#fff' }]}>
                          {shift}
                        </Text>
                      </View>
                    )}
                  </View>
                );
                
                // 每7个单元格一行
                if (cells.length === 7) {
                  rows.push(
                    <View key={`row-${rows.length}`} style={styles.calendarRow}>
                      {cells}
                    </View>
                  );
                  cells = [];
                }
              }
              
              // 添加最后一行剩余的单元格，并用空白单元格填充
              if (cells.length > 0) {
                // 计算需要填充的空白单元格数量
                const emptyCellsNeeded = 7 - cells.length;
                for (let i = 0; i < emptyCellsNeeded; i++) {
                  cells.push(
                    <View key={`empty-end-${i}`} style={styles.calendarCell}>
                      <Text style={styles.calendarEmptyText}> </Text>
                    </View>
                  );
                }
                rows.push(
                  <View key={`row-${rows.length}`} style={styles.calendarRow}>
                    {cells}
                  </View>
                );
              }
              
              return rows;
            })()}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {activeTab === 'home' && renderHomeScreen()}
        {activeTab === 'list' && renderListScreen()}
        {activeTab === 'detail' && renderDetailScreen()}
      </View>
      
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('home')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabIcon, activeTab === 'home' && styles.tabIconActive]}>
            {activeTab === 'home' ? '🏠' : '🏡'}
          </Text>
          <Text style={[styles.tabLabel, activeTab === 'home' && styles.tabLabelActive]}>
            首页
          </Text>
          {activeTab === 'home' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('list')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabIcon, activeTab === 'list' && styles.tabIconActive]}>
            {activeTab === 'list' ? '📋' : '📄'}
          </Text>
          <Text style={[styles.tabLabel, activeTab === 'list' && styles.tabLabelActive]}>
            排班
          </Text>
          {activeTab === 'list' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('detail')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabIcon, activeTab === 'detail' && styles.tabIconActive]}>
            {activeTab === 'detail' ? '👤' : '👥'}
          </Text>
          <Text style={[styles.tabLabel, activeTab === 'detail' && styles.tabLabelActive]}>
            详情
          </Text>
          {activeTab === 'detail' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>
      
      {renderSettingsModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingCard: {
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  content: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  
  heroSection: {
    alignItems: 'center',
    paddingTop: 40 * spacingScale,
    paddingBottom: 24 * spacingScale,
    paddingHorizontal: 24 * spacingScale,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  heroIcon: {
    width: 64 * spacingScale,
    height: 64 * spacingScale,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12 * spacingScale,
  },
  heroEmoji: {
    fontSize: 32 * fontScale,
  },
  heroTitle: {
    fontSize: 24 * fontScale,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6 * spacingScale,
    letterSpacing: 0.3,
  },
  heroSubtitle: {
    fontSize: 14 * fontScale,
    color: '#6B7280',
  },
  
  actionCard: {
    margin: 16,
    marginTop: 24,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  importButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    overflow: 'hidden',
  },
  importButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  importButtonIcon: {
    fontSize: 20 * fontScale,
    marginRight: 8 * spacingScale,
  },
  importButtonText: {
    color: '#fff',
    fontSize: 17 * fontScale,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20 * spacingScale,
    paddingTop: 20 * spacingScale,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 24 * spacingScale,
  },
  statNumber: {
    fontSize: 24 * fontScale,
    fontWeight: '700',
    color: '#111827',
  },
  statLabel: {
    fontSize: 13 * fontScale,
    color: '#9CA3AF',
    marginTop: 4 * spacingScale,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E5E7EB',
  },
  
  sectionCard: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingEmoji: {
    fontSize: 20,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  settingArrow: {
    fontSize: 24,
    color: '#D1D5DB',
    fontWeight: '300',
  },
  avatarSettingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginTop: 8,
  },
  avatarSettingLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  avatarPreviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarPreviewEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  avatarPreviewArrow: {
    fontSize: 20,
    color: '#D1D5DB',
  },
  resetButton: {
    marginTop: 16,
    padding: 14,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  resetButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
  
  myScheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  myScheduleCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 16,
  },
  myScheduleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  myScheduleAvatar: {
    width: 48 * spacingScale,
    height: 48 * spacingScale,
    borderRadius: 14,
    backgroundColor: '#667EEA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12 * spacingScale,
  },
  myScheduleAvatarText: {
    fontSize: 20 * fontScale,
    fontWeight: '700',
    color: '#fff',
  },
  myScheduleName: {
    fontSize: 18 * fontScale,
    fontWeight: '600',
    color: '#111827',
  },
  mySchedulePosition: {
    fontSize: 14 * fontScale,
    color: '#6B7280',
    marginTop: 2 * spacingScale,
  },
  myScheduleDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  dayShiftContainer: {
    alignItems: 'center',
    flex: 1,
  },
  dayLabel: {
    fontSize: 11 * fontScale,
    color: '#6B7280',
    marginBottom: 2 * spacingScale,
  },
  dayDateLabel: {
    fontSize: 10 * fontScale,
    color: '#9CA3AF',
    marginBottom: 4 * spacingScale,
  },
  todayDateLabel: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  dayShiftBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 50,
    alignItems: 'center',
  },
  dayShiftText: {
    fontSize: 14,
    fontWeight: '600',
  },
  
  shiftLegendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  shiftLegendItem: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  shiftLegendBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  shiftLegendKey: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  shiftLegendInfo: {
    marginLeft: 4,
  },
  shiftLegendName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  shiftLegendTime: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  
  monthSelector: {
    marginTop: 16,
    marginBottom: 12,
  },
  monthScrollContent: {
    paddingHorizontal: 4,
  },
  monthChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginRight: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  monthChipActive: {
    backgroundColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
  },
  monthChipText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
  },
  monthChipTextActive: {
    color: '#fff',
  },
  monthChipYear: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  
  filterSection: {
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    height: '100%',
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 12,
    color: '#6B7280',
  },
  positionScroll: {
    marginTop: 10,
  },
  positionScrollContent: {
    paddingRight: 16,
  },
  positionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  positionChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  positionChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  positionChipTextActive: {
    color: '#fff',
  },
  
  resultInfo: {
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  resultText: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  resultHighlight: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  
  employeeScroll: {
    flex: 1,
  },
  employeeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  defaultEmployeeCard: {
    borderWidth: 2,
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  employeeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeAvatar: {
    width: 48 * spacingScale,
    height: 48 * spacingScale,
    borderRadius: 14,
    backgroundColor: '#F0F4FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  defaultAvatar: {
    backgroundColor: '#667EEA',
  },
  defaultBadge: {
    position: 'absolute',
    top: -4 * spacingScale,
    right: -4 * spacingScale,
    width: 20 * spacingScale,
    height: 20 * spacingScale,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  defaultBadgeText: {
    fontSize: 10 * fontScale,
  },
  employeeAvatarText: {
    fontSize: 20 * fontScale,
    fontWeight: '700',
    color: '#3B82F6',
  },
  employeeInfo: {
    flex: 1,
    marginLeft: 12 * spacingScale,
  },
  employeeNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeName: {
    fontSize: 17 * fontScale,
    fontWeight: '600',
    color: '#111827',
  },
  defaultName: {
    color: '#1E40AF',
  },
  positionTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },
  positionTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  employeeShiftPreview: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
  },
  employeeArrow: {
    fontSize: 18,
    color: '#D1D5DB',
  },
  shiftPreviewRow: {
    flexDirection: 'row',
    marginTop: 12,
    flexWrap: 'wrap',
  },
  shiftMiniBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  todayShiftBadge: {
    borderWidth: 2,
    borderColor: '#667EEA',
    transform: [{ scale: 1.15 }],
    shadowColor: '#667EEA',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  shiftMiniText: {
    fontSize: 10,
    fontWeight: '700',
  },
  shiftMore: {
    fontSize: 12,
    color: '#9CA3AF',
    marginLeft: 6,
    alignSelf: 'center',
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIconLarge: {
    width: 100,
    height: 100,
    borderRadius: 32,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#9CA3AF',
  },
  emptyResult: {
    padding: 40,
    alignItems: 'center',
  },
  emptyResultIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyResultText: {
    fontSize: 15,
    color: '#9CA3AF',
  },
  
  detailHeader: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  detailAvatar: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  defaultDetailAvatar: {
    backgroundColor: '#667EEA',
  },
  detailDefaultBadge: {
    position: 'absolute',
    bottom: -6,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  detailDefaultText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  detailAvatarText: {
    fontSize: 26,
    fontWeight: '700',
    color: '#667EEA',
  },
  detailName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  detailPositionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#DBEAFE',
    marginBottom: 6,
  },
  detailPositionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E40AF',
  },
  detailMonth: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  statsCard: {
    width: '25%',
    paddingHorizontal: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  statsBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statsBadgeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  statsCount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  statsUnit: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  statsName: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  
  calendarContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
  },
  calendarHeader: {
    flexDirection: 'row',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 10,
  },
  calendarHeaderCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarHeaderText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  calendarHeaderWeekend: {
    color: '#EF4444',
  },
  calendarRow: {
    flexDirection: 'row',
    marginBottom: 6,
    justifyContent: 'center',
  },
  calendarCell: {
    flex: 1,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginHorizontal: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  calendarEmptyText: {
    fontSize: 14,
    color: 'transparent',
  },
  calendarToday: {
    borderWidth: 2,
    borderColor: '#667EEA',
    backgroundColor: '#EEF2FF',
    shadowColor: '#667EEA',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  calendarDate: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  todayDateText: {
    color: '#667EEA',
    fontWeight: '800',
  },
  calendarShiftBadge: {
    minWidth: 26,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 5,
    marginTop: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  calendarShiftText: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    opacity: 0.85,
  },
  
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingBottom: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  tabIconActive: {},
  tabLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -20,
    width: 24,
    height: 3,
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 34,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalClose: {
    fontSize: 24,
    color: '#9CA3AF',
    paddingHorizontal: 8,
  },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginVertical: 12,
    height: 48,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    height: '100%',
  },
  clearDefaultButton: {
    marginHorizontal: 16,
    marginBottom: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
  },
  clearDefaultText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
  modalList: {
    paddingHorizontal: 16,
    maxHeight: 400,
  },
  modalEmployeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F9FAFB',
  },
  modalEmployeeItemSelected: {
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  modalEmployeeAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalAvatarSelected: {
    backgroundColor: '#3B82F6',
  },
  modalEmployeeAvatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6B7280',
  },
  modalEmployeeInfo: {
    flex: 1,
  },
  modalEmployeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  modalNameSelected: {
    color: '#1E40AF',
  },
  modalEmployeePosition: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  modalCheckMark: {
    fontSize: 20,
    color: '#3B82F6',
    fontWeight: '700',
  },
  modalEmpty: {
    padding: 40,
    alignItems: 'center',
  },
  modalEmptyText: {
    fontSize: 15,
    color: '#9CA3AF',
  },
  
  avatarModalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    margin: 20,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 5,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    justifyContent: 'space-between',
  },
  avatarOption: {
    width: '22%',
    aspectRatio: 1,
    margin: '1.5%',
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarOptionSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  avatarEmoji: {
    fontSize: 36,
  },
  
  // 高级查询面板样式
  querySection: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  queryToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  queryToggleIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  queryToggleText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  queryToggleArrow: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  queryPanel: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  queryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  queryLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    width: 50,
  },
  dateInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
  },
  dateTextInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  queryClearBtn: {
    padding: 4,
  },
  queryClearText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  shiftScroll: {
    flex: 1,
    marginLeft: 8,
  },
  shiftChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  shiftChipActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  shiftChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  shiftChipTextActive: {
    color: '#fff',
  },
  queryResult: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  queryResultText: {
    fontSize: 14,
    color: '#6B7280',
  },
  queryResultHighlight: {
    fontWeight: '700',
    color: '#3B82F6',
  },
  clearQueryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
  },
  clearQueryText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#DC2626',
  },
});
