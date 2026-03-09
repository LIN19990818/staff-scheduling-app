import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { Platform, Alert } from 'react-native';

export const fileService = {
  async pickExcelFile(): Promise<{ uri: string; name: string } | null> {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
          '*/*'
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return null;
      }

      const file = result.assets[0];
      return { uri: file.uri, name: file.name };
    } catch (error) {
      console.error('Pick file error:', error);
      if (Platform.OS === 'android') {
        Alert.alert(
          '权限提示',
          '请授予文件访问权限以导入排班表。请在设置中允许应用访问存储空间。',
          [{ text: '确定' }]
        );
      }
      throw error;
    }
  },
};
