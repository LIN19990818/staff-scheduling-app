@echo off
chcp 65001 >nul
echo ========================================
echo 安装Android SDK组件
echo ========================================
echo.

REM 设置Java 17环境变量
set JAVA_HOME=D:\Java\jdk-17
set PATH=%JAVA_HOME%\bin;%PATH%

echo [步骤1/3] 验证Java 17...
java -version
if %errorlevel% neq 0 (
    echo [错误] Java 17未安装
    echo 请先运行 install-java17.bat
    pause
    exit /b 1
)
echo [成功] Java 17已就绪
echo.

echo [步骤2/3] 安装Android SDK组件...
echo 这可能需要几分钟，请耐心等待...
echo.

cd /d D:\Android\Sdk\cmdline-tools\bin

REM 接受许可证
echo y | sdkmanager.bat --licenses

REM 安装必要的SDK组件
sdkmanager.bat "platform-tools" "platforms;android-34" "build-tools;34.0.0"

if %errorlevel% neq 0 (
    echo [错误] SDK组件安装失败
    pause
    exit /b 1
)
echo [成功] SDK组件已安装
echo.

echo [步骤3/3] 验证安装...
if exist "D:\Android\Sdk\platform-tools\adb.exe" (
    echo [成功] platform-tools已安装
) else (
    echo [错误] platform-tools未找到
)
if exist "D:\Android\Sdk\platforms\android-34" (
    echo [成功] android-34平台已安装
) else (
    echo [错误] android-34平台未找到
)
if exist "D:\Android\Sdk\build-tools\34.0.0" (
    echo [成功] build-tools已安装
) else (
    echo [错误] build-tools未找到
)
echo.

echo ========================================
echo SDK组件安装完成！
echo ========================================
echo.
echo 接下来请运行：build-apk-final.bat
echo.
pause
