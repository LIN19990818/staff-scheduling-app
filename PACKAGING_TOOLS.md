# APK打包工具完整指南

## 🎯 推荐方案对比

| 工具 | 难度 | 速度 | 成本 | 推荐度 |
|------|------|------|------|--------|
| EAS Build | ⭐ 简单 | 快 | 免费/付费 | ⭐⭐⭐⭐⭐ |
| Expo本地构建 | ⭐⭐ 中等 | 快 | 免费 | ⭐⭐⭐⭐ |
| Android Studio | ⭐⭐⭐⭐ 复杂 | 慢 | 免费 | ⭐⭐⭐ |
| Fastlane | ⭐⭐⭐ 中等 | 快 | 免费 | ⭐⭐⭐⭐ |

---

## 方案1: EAS Build（最推荐）⭐⭐⭐⭐⭐

### 优点
- ✅ 无需配置Android开发环境
- ✅ 云端自动构建，无需本地资源
- ✅ 支持iOS和Android双平台
- ✅ 免费额度：每月30次构建
- ✅ 自动处理签名和证书

### 使用步骤

#### 1. 注册Expo账号
访问：https://expo.dev/signup

#### 2. 安装EAS CLI
```bash
npm install -g eas-cli
```

#### 3. 登录Expo账号
```bash
cd "d:\trae\staff scheduling\schedule-app"
eas login
```
输入您的用户名和密码

#### 4. 配置项目（已完成）
项目已包含 `eas.json` 配置文件

#### 5. 构建APK
```bash
# 预览版APK（推荐首次使用）
eas build --platform android --profile preview

# 生产版APK
eas build --platform android --profile production
```

#### 6. 下载APK
- 构建完成后会提供下载链接
- 或在 https://expo.dev/accounts/[用户名]/projects/schedule-app/builds 查看

### 费用说明
- **免费版**：每月30次构建，足够个人使用
- **付费版**：$29/月，无限构建

---

## 方案2: Expo本地构建 ⭐⭐⭐⭐

### 优点
- ✅ 完全免费
- ✅ 构建速度快
- ✅ 不需要云服务

### 缺点
- ❌ 需要配置Android开发环境
- ❌ 需要Java JDK 11+

### 前置要求

#### Windows环境配置：

1. **安装Java JDK 11**
   - 下载：https://adoptium.net/temurin/releases/?version=11
   - 安装后配置环境变量：
     ```
     JAVA_HOME = C:\Program Files\Eclipse Adoptium\jdk-11.x.x
     Path添加: %JAVA_HOME%\bin
     ```

2. **安装Android Studio**
   - 下载：https://developer.android.com/studio
   - 安装时选择 "Android SDK"
   - 配置环境变量：
     ```
     ANDROID_HOME = C:\Users\[用户名]\AppData\Local\Android\Sdk
     Path添加: 
       %ANDROID_HOME%\platform-tools
       %ANDROID_HOME%\tools
       %ANDROID_HOME%\tools\bin
     ```

3. **验证安装**
   ```bash
   java -version
   adb version
   ```

### 构建步骤

#### 方式A: 使用Gradle（已配置）
```bash
cd "d:\trae\staff scheduling\schedule-app\android"
.\gradlew.bat assembleRelease
```

APK位置：
```
android\app\build\outputs\apk\release\app-release.apk
```

#### 方式B: 使用Expo命令
```bash
cd "d:\trae\staff scheduling\schedule-app"
npx expo run:android --variant release
```

---

## 方案3: Android Studio构建 ⭐⭐⭐

### 优点
- ✅ 完全免费
- ✅ 图形化界面
- ✅ 可以调试和测试

### 缺点
- ❌ 需要下载大型软件（~1GB）
- ❌ 配置复杂

### 步骤

1. **打开Android Studio**
2. **选择 "Open an Existing Project"**
3. **选择目录**: `d:\trae\staff scheduling\schedule-app\android`
4. **等待Gradle同步完成**
5. **构建APK**:
   - 菜单: Build → Build Bundle(s) / APK(s) → Build APK(s)
6. **查找APK**:
   - 点击右下角通知的 "locate"
   - 或在 `android\app\build\outputs\apk\debug\app-debug.apk`

---

## 方案4: Fastlane自动化 ⭐⭐⭐⭐

### 优点
- ✅ 自动化构建流程
- ✅ 支持多环境配置
- ✅ 可以集成CI/CD

### 安装
```bash
# 安装Ruby（如果没有）
# Windows: https://rubyinstaller.org/

# 安装Fastlane
gem install fastlane

# 初始化
cd "d:\trae\staff scheduling\schedule-app\android"
fastlane init
```

### 构建命令
```bash
fastlane android release
```

---

## 🎯 推荐选择

### 如果您是个人开发者：
**推荐使用 EAS Build**
- 最简单，无需配置环境
- 免费额度足够使用
- 几分钟就能完成构建

### 如果您有Android开发经验：
**推荐使用 本地Gradle构建**
- 完全免费
- 构建速度快
- 可以自定义配置

### 如果您需要团队协作：
**推荐使用 Fastlane + EAS**
- 自动化流程
- 团队共享配置
- CI/CD集成

---

## 📱 快速开始（EAS Build）

### 一键构建脚本
创建文件 `build-with-eas.bat`：

```batch
@echo off
echo ========================================
echo 服务台排班表 - APK构建工具
echo ========================================
echo.

REM 检查是否登录
eas whoami >nul 2>&1
if %errorlevel% neq 0 (
    echo [提示] 请先登录Expo账号
    echo.
    eas login
)

echo.
echo [1/2] 开始构建APK...
eas build --platform android --profile preview

echo.
echo [2/2] 构建完成！
echo 请访问上面的链接下载APK
echo.
pause
```

### 使用方法
双击运行 `build-with-eas.bat`

---

## 🔧 常见问题

### Q1: EAS构建失败怎么办？
**A:** 检查以下几点：
1. `app.json` 配置是否正确
2. 依赖版本是否兼容
3. 查看 build logs 了解详细错误

### Q2: 本地构建报错 "SDK location not found"？
**A:** 创建文件 `android/local.properties`：
```properties
sdk.dir = C:\\Users\\[用户名]\\AppData\\Local\\Android\\Sdk
```

### Q3: APK安装失败？
**A:** 
1. 手机开启"允许安装未知来源应用"
2. 卸载旧版本后再安装
3. 检查APK是否完整下载

### Q4: 如何减小APK体积？
**A:** 在 `android/app/build.gradle` 中启用压缩：
```gradle
android {
    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
        }
    }
}
```

---

## 📊 构建时间对比

| 工具 | 首次构建 | 后续构建 | APK大小 |
|------|----------|----------|---------|
| EAS Build | 5-10分钟 | 3-5分钟 | ~25MB |
| 本地Gradle | 3-5分钟 | 1-2分钟 | ~25MB |
| Android Studio | 3-5分钟 | 1-2分钟 | ~25MB |

---

## 🚀 立即开始

### 最简单的方式（推荐）：

1. **注册Expo账号**（2分钟）
   https://expo.dev/signup

2. **运行构建命令**（1分钟）
   ```bash
   cd "d:\trae\staff scheduling\schedule-app"
   eas login
   eas build --platform android --profile preview
   ```

3. **下载APK**（2分钟）
   点击构建完成后的下载链接

**总计：5分钟获得APK！** 🎉

---

## 📞 需要帮助？

如果遇到问题，可以：
1. 查看Expo文档：https://docs.expo.dev/build/introduction/
2. 查看项目构建日志
3. 在项目目录运行 `eas build --help`

---

**祝您构建顺利！** 🎊
