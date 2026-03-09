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

REM 直接使用密码字符串
eas login --username linjunjie2 --password "H2G)HVpm4UdWq*e"

if %errorlevel% neq 0 (
    echo.
    echo [提示] 如果登录失败，请手动输入密码
    eas login --username linjunjie2
)

echo.
echo [步骤2/3] 开始构建Android APK...
echo [提示] 这将需要3-10分钟，请耐心等待
echo.

eas build --platform android --profile preview

echo.
echo ========================================
echo [步骤3/3] 构建完成！
echo ========================================
echo.
echo 请访问以下链接下载APK：
echo https://expo.dev/accounts/linjunjie2/projects/schedule-app/builds
echo.
pause
