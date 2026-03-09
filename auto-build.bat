@echo off
chcp 65001 >nul
echo ========================================
echo 服务台排班表 - 自动构建APK
echo ========================================
echo.

cd /d "d:\trae\staff scheduling\schedule-app"

echo [步骤1/3] 登录Expo账号...
echo 用户名: linjunjie2
echo.

REM 使用环境变量传递密码
set EXPO_PASSWORD=H2G)HVpm4UdWq*e

REM 登录（使用交互式方式）
echo %EXPO_PASSWORD% | eas login --username linjunjie2

if %errorlevel% neq 0 (
    echo [错误] 登录失败
    pause
    exit /b 1
)

echo.
echo [成功] 登录成功！
echo.

echo [步骤2/3] 开始构建Android APK...
echo [提示] 这将需要3-10分钟，请耐心等待
echo.

eas build --platform android --profile preview --non-interactive

if %errorlevel% neq 0 (
    echo [错误] 构建失败
    pause
    exit /b 1
)

echo.
echo ========================================
echo [步骤3/3] 构建完成！
echo ========================================
echo.
echo 请访问以下链接下载APK：
echo https://expo.dev/accounts/linjunjie2/projects/schedule-app/builds
echo.
pause
