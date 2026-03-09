# 本地构建APK完整指南

## 🎯 目标
在本地构建APK文件，无需云端服务

---

## 📋 前置要求

### ✅ 已安装
- Java JDK 11 ✓

### ❌ 需要安装
- Android SDK

---

## 🚀 方案1: 安装Android命令行工具（推荐，体积小）

### 步骤1: 下载Android命令行工具

1. 访问：https://developer.android.com/studio#command-tools
2. 找到 "Command line tools only"
3. 下载 Windows 版本（约150MB）

### 步骤2: 解压到D盘

解压到：`D:\Android\cmdline-tools`

目录结构：
```
D:\Android\
  └── cmdline-tools\
      └── bin\
          ├── sdkmanager.bat
          └── avdmanager.bat
```

### 步骤3: 安装必要的SDK组件

打开PowerShell，运行：

```powershell
# 创建SDK目录
New-Item -ItemType Directory -Force -Path "D:\Android\Sdk"

# 设置环境变量（临时）
$env:ANDROID_HOME = "D:\Android\Sdk"
$env:PATH += ";D:\Android\cmdline-tools\bin"

# 进入工具目录
cd D:\Android\cmdline-tools\bin

# 接受许可证
.\sdkmanager.bat --licenses

# 安装必要的SDK组件
.\sdkmanager.bat "platform-tools" "platforms;android-34" "build-tools;34.0.0"
```

### 步骤4: 配置环境变量（永久）

1. 右键"此电脑" → 属性 → 高级系统设置 → 环境变量
2. 新建系统变量：
   ```
   变量名：ANDROID_HOME
   变量值：D:\Android\Sdk
   ```
3. 编辑 Path 变量，添加：
   ```
   %ANDROID_HOME%\platform-tools
   %ANDROID_HOME%\tools
   ```

### 步骤5: 构建APK

```powershell
# 进入项目目录
cd "d:\trae\staff scheduling\schedule-app"

# 生成Android项目
npx expo prebuild --platform android

# 进入Android目录
cd android

# 构建APK
.\gradlew.bat assembleRelease
```

### 步骤6: 获取APK

APK位置：
```
android\app\build\outputs\apk\release\app-release.apk
```

---

## 🚀 方案2: 安装Android Studio（完整版）

### 步骤1: 下载Android Studio

访问：https://developer.android.com/studio
下载 Windows 版本（约1GB）

### 步骤2: 安装Android Studio

1. 运行安装程序
2. 选择 "Standard" 安装类型
3. 会自动安装Android SDK
4. SDK默认路径：`C:\Users\[用户名]\AppData\Local\Android\Sdk`

### 步骤3: 配置环境变量

同方案1的步骤4

### 步骤4: 构建APK

同方案1的步骤5

---

## 🚀 方案3: 使用预编译的APK（最简单）

如果您不想安装开发环境，我可以：

1. **提供在线构建服务**
2. **使用其他云端构建平台**
3. **提供详细的安装指导**

---

## 📊 方案对比

| 方案 | 下载大小 | 安装时间 | 难度 |
|------|----------|----------|------|
| 命令行工具 | 150MB | 5分钟 | ⭐⭐ |
| Android Studio | 1GB | 15分钟 | ⭐⭐⭐ |
| 云端构建 | 0MB | 10分钟 | ⭐ |

---

## 💡 推荐

**如果您想快速构建：**
使用方案1（命令行工具）

**如果您需要完整的开发环境：**
使用方案2（Android Studio）

**如果您不想安装任何东西：**
等待云端构建或使用Web版本

---

## 🆘 需要帮助？

如果您在安装过程中遇到问题，请告诉我：
1. 具体的错误信息
2. 您选择的方案
3. 当前的进度

我会立即帮您解决！

---

**现在请选择一个方案开始安装！**
