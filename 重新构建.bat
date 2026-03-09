@echo off
chcp 65001 >nul
echo ========================================
echo 服务台排班表 - 重新构建APK
echo ========================================
echo.
echo 已优化Gradle配置，重新构建中...
echo.

cd /d "d:\trae\staff scheduling\schedule-app"

echo [步骤1/3] 登录Expo账号...
eas login --username linjunjie2 --password "H2G)HVpm4UdWq*e"

if %errorlevel% neq 0 (
    echo.
    echo [提示] 如果登录失败，请手动输入密码
    eas login --username linjunjie2
)

echo.
echo [步骤2/3] 清理缓存并重新构建...
echo.

REM 清理之前的构建缓存
eas build --platform android --profile preview --clear-cache

echo.
echo ========================================
echo [步骤3/3] 构建完成！
echo ========================================
echo.
echo 请访问以下链接下载APK：
echo https://expo.dev/accounts/linjunjie2/projects/schedule-app/builds
echo.
pause
