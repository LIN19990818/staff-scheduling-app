@echo off
chcp 65001 >nul
echo ========================================
echo Android命令行工具自动安装脚本
echo ========================================
echo.

echo [步骤1/5] 检查目录结构...
if not exist "D:\Android" mkdir "D:\Android"
if not exist "D:\Android\Sdk" mkdir "D:\Android\Sdk"
if not exist "D:\Android\cmdline-tools" mkdir "D:\Android\cmdline-tools"
echo [成功] 目录结构已创建
echo.

echo [步骤2/5] 下载Android命令行工具...
echo.
echo 请手动下载Android命令行工具：
echo 1. 访问：https://developer.android.com/studio#command-tools
echo 2. 找到 "Command line tools only"
echo 3. 下载 Windows 版本（约150MB）
echo 4. 解压到：D:\Android\cmdline-tools
echo.
echo 解压后目录结构应该是：
echo D:\Android\cmdline-tools\bin\sdkmanager.bat
echo.
pause
echo.

echo [步骤3/5] 检查命令行工具...
if not exist "D:\Android\cmdline-tools\bin\sdkmanager.bat" (
    echo [错误] 未找到sdkmanager.bat
    echo 请确保已正确解压命令行工具到 D:\Android\cmdline-tools
    pause
    exit /b 1
)
echo [成功] 命令行工具已就绪
echo.

echo [步骤4/5] 安装必要的SDK组件...
echo.
echo 设置环境变量...
set ANDROID_HOME=D:\Android\Sdk
set PATH=%PATH%;D:\Android\cmdline-tools\bin;%ANDROID_HOME%\platform-tools

echo 接受许可证...
cd /d D:\Android\cmdline-tools\bin
echo y | sdkmanager.bat --licenses

echo.
echo 安装SDK组件（这可能需要几分钟）...
sdkmanager.bat "platform-tools" "platforms;android-34" "build-tools;34.0.0"

if %errorlevel% neq 0 (
    echo [错误] SDK组件安装失败
    pause
    exit /b 1
)
echo [成功] SDK组件已安装
echo.

echo [步骤5/5] 配置环境变量（永久）...
echo.
echo 请手动配置系统环境变量：
echo 1. 右键"此电脑" → 属性 → 高级系统设置 → 环境变量
echo 2. 新建系统变量：
echo    变量名：ANDROID_HOME
echo    变量值：D:\Android\Sdk
echo 3. 编辑 Path 变量，添加：
echo    %%ANDROID_HOME%%\platform-tools
echo    %%ANDROID_HOME%%\tools
echo.
pause
echo.

echo ========================================
echo 安装完成！
echo ========================================
echo.
echo 接下来请运行：build-apk-local.bat
echo.
pause
