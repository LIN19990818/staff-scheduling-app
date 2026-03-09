@echo off
chcp 65001 >nul
echo ========================================
echo 安装Android SDK组件
echo ========================================
echo.

echo [步骤1/4] 设置Java 17环境...
set JAVA_HOME=C:\Users\Administrator\jdk17\jdk-17.0.18+8
set PATH=%JAVA_HOME%\bin;%PATH%

echo JAVA_HOME=%JAVA_HOME%
echo.

echo [步骤2/4] 验证Java版本...
java -version
if %errorlevel% neq 0 (
    echo [错误] Java验证失败
    pause
    exit /b 1
)
echo [成功] Java环境正常
echo.

echo [步骤3/4] 进入SDK工具目录...
cd /d D:\Android\Sdk\cmdline-tools\bin
if %errorlevel% neq 0 (
    echo [错误] 找不到SDK工具目录
    pause
    exit /b 1
)
echo [成功] 当前目录：%cd%
echo.

echo [步骤4/4] 安装SDK组件...
echo 这可能需要几分钟，请耐心等待...
echo.

echo 正在接受许可协议...
echo y| sdkmanager.bat --sdk_root=D:\Android\Sdk --licenses

echo.
echo 正在安装SDK组件...
sdkmanager.bat --sdk_root=D:\Android\Sdk "platform-tools" "platforms;android-34" "build-tools;34.0.0"

if %errorlevel% neq 0 (
    echo [错误] SDK组件安装失败
    pause
    exit /b 1
)

echo.
echo ========================================
echo 安装完成！
echo ========================================
echo.
echo 接下来请运行：build-apk-final.bat
echo.
pause
