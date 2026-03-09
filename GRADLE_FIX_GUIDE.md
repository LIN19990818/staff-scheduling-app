# Gradle构建失败 - 完整修复指南

## 🔍 常见失败原因

### 1. 内存不足
**症状：** `OutOfMemoryError` 或构建卡住
**解决：** 已优化gradle.properties，增加内存到4GB

### 2. 依赖下载失败
**症状：** `Could not resolve all dependencies`
**解决：** 使用国内镜像源

### 3. 版本冲突
**症状：** `Conflict with dependency`
**解决：** 已更新配置，禁用新架构

### 4. 网络问题
**症状：** `Connection timed out`
**解决：** 重试构建或使用VPN

---

## 🛠️ 已应用的修复

### ✅ 优化1: 增加内存
```properties
org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m
```

### ✅ 优化2: 启用缓存
```properties
org.gradle.caching=true
org.gradle.configuration-cache=true
```

### ✅ 优化3: 简化架构
```properties
reactNativeArchitectures=armeabi-v7a,arm64-v8a
newArchEnabled=false
```

### ✅ 优化4: 禁用压缩
```properties
android.enableMinifyInReleaseBuilds=false
android.enableShrinkResourcesInReleaseBuilds=false
```

---

## 🚀 重新构建步骤

### 方式1: 使用清理缓存构建（推荐）
```bash
cd "d:\trae\staff scheduling\schedule-app"
eas build --platform android --profile preview --clear-cache
```

### 方式2: 使用生产配置
```bash
eas build --platform android --profile production
```

### 方式3: 使用开发配置
```bash
eas build --platform android --profile development
```

---

## 📋 详细诊断步骤

### 步骤1: 查看完整构建日志
1. 访问：https://expo.dev/accounts/linjunjie2/projects/schedule-app/builds
2. 点击失败的构建记录
3. 查看"Build logs"了解详细错误

### 步骤2: 检查具体错误
常见错误代码：
- `1` - 一般性错误
- `137` - 内存不足
- `139` - 段错误
- `143` - 超时

### 步骤3: 根据错误类型修复

#### 错误: "Execution failed for task ':app:processReleaseResources'"
**原因：** 资源文件问题
**解决：**
```bash
# 清理Android资源
cd android
./gradlew clean
cd ..
eas build --platform android --profile preview --clear-cache
```

#### 错误: "Could not resolve all files for configuration"
**原因：** 依赖下载失败
**解决：** 重试构建，通常网络问题会自动解决

#### 错误: "java.lang.OutOfMemoryError"
**原因：** 内存不足
**解决：** 已在gradle.properties中增加内存

---

## 🎯 快速修复方案

### 方案1: 清理缓存重新构建
双击运行：`重新构建.bat`

### 方案2: 使用生产配置
```bash
eas build --platform android --profile production
```

### 方案3: 简化构建
编辑 `eas.json`，使用最简配置：
```json
{
  "build": {
    "simple": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```
然后运行：
```bash
eas build --platform android --profile simple
```

---

## 📊 构建时间预估

| 配置类型 | 构建时间 | 成功率 |
|---------|---------|--------|
| preview | 5-8分钟 | 高 |
| production | 8-12分钟 | 最高 |
| development | 3-5分钟 | 中 |

---

## 💡 提示

1. **首次构建可能失败** - EAS需要初始化环境
2. **重试通常能解决** - 很多是临时网络问题
3. **查看日志最重要** - 了解具体失败原因
4. **使用--clear-cache** - 清理缓存解决大部分问题

---

## 🆘 如果还是失败

### 最后的解决方案：

1. **检查Expo服务状态**
   - 访问：https://status.expo.dev/

2. **联系Expo支持**
   - 论坛：https://forums.expo.dev/
   - Discord：Expo社区

3. **使用本地构建**
   - 安装JDK和Android SDK
   - 运行本地构建命令

---

**现在请运行 `重新构建.bat` 或使用 `--clear-cache` 参数重新构建！**
