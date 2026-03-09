# 服务台排班表 - 安卓APP构建说明

## ✅ 已完成的功能

### 1. 工作表解析
- ✅ 只显示2026-03、2026-02、2026-01三个月份
- ✅ 正确识别可见工作表，跳过隐藏工作表
- ✅ 排除了无明确年份的工作表

### 2. 首页布局优化
- ✅ "我的排班"区域移到"设置"上面
- ✅ 排班显示改为今天+未来4天（共5天）
- ✅ 每天显示日期标签和班次

### 3. 头像设置功能
- ✅ 添加了20个可选头像emoji
- ✅ 设置区域显示当前选择的头像
- ✅ 点击"更换头像"可以选择新头像
- ✅ 头像选择会持久化保存

## 📱 安装APP的三种方式

### 方式1: 使用Expo Go（推荐，最简单）

1. 在手机上安装 Expo Go 应用
   - 安卓: https://play.google.com/store/apps/details?id=host.exp.exponent
   - iOS: https://apps.apple.com/app/expo-go/id982107779

2. 确保手机和电脑在同一WiFi网络

3. 在电脑上运行:
   ```bash
   cd "d:\trae\staff scheduling\schedule-app"
   npx expo start
   ```

4. 使用Expo Go扫描终端中的二维码

### 方式2: 构建APK安装包（需要Android开发环境）

#### 前置要求:
- 安装 Android Studio
- 配置 ANDROID_HOME 环境变量
- 安装 JDK 11 或更高版本

#### 构建步骤:

1. 打开 PowerShell 或 CMD

2. 进入项目目录:
   ```bash
   cd "d:\trae\staff scheduling\schedule-app"
   ```

3. 生成Android项目（已完成）:
   ```bash
   npx expo prebuild --platform android
   ```

4. 进入Android目录:
   ```bash
   cd android
   ```

5. 构建APK:
   ```bash
   .\gradlew.bat assembleRelease
   ```

6. APK文件位置:
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

7. 将APK传输到手机并安装

### 方式3: 使用EAS Build在线构建（需要Expo账号）

1. 注册Expo账号: https://expo.dev/signup

2. 登录:
   ```bash
   eas login
   ```

3. 构建APK:
   ```bash
   eas build --platform android --profile preview
   ```

4. 下载并安装APK

## 🚀 快速开始

### 开发模式运行:
```bash
cd "d:\trae\staff scheduling\schedule-app"
npx expo start
```

### Web版本预览:
```bash
npx expo start --web
```
访问: http://localhost:8082

## 📋 项目结构

```
schedule-app/
├── App.tsx                 # 主应用组件
├── app.json                # Expo配置
├── eas.json                # EAS Build配置
├── package.json            # 依赖管理
├── android/                # Android原生项目
│   ├── app/
│   │   └── build/outputs/apk/release/  # APK输出目录
│   └── gradlew.bat         # Gradle构建脚本
├── src/
│   ├── types/              # TypeScript类型定义
│   ├── services/           # 业务逻辑服务
│   └── utils/              # 工具函数
└── test_data.json          # 测试数据

```

## 🎯 功能说明

### 首页
- **我的排班**: 显示默认员工今天+未来4天的排班
- **设置**: 设置默认员工和头像
- **班次说明**: 各种班次的含义和时间

### 排班列表
- 月份选择器（只显示2026年的3个月）
- 员工搜索功能
- 岗位筛选功能
- 员工卡片显示排班预览

### 排班详情
- 员工信息展示
- 班次统计
- 日历视图
- 当前日期高亮显示

## 🔧 技术栈

- **框架**: React Native + Expo
- **语言**: TypeScript
- **数据解析**: Python (openpyxl + xml解析)
- **存储**: AsyncStorage
- **UI**: 自定义组件 + 响应式设计

## 📝 更新日志

### v1.0.0 (2026-03-08)
- ✅ 初始版本发布
- ✅ Excel排班表导入功能
- ✅ 员工排班查看功能
- ✅ 默认员工设置
- ✅ 头像自定义功能
- ✅ 优化首页布局
- ✅ 限制显示2026年数据
