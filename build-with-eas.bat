@echo off
chcp 65001 >nul
echo ========================================
echo 服务台排班表 - APK自动构建工具
echo ========================================
echo.

REM 检查EAS CLI是否安装
where eas >nul 2>&1
if %errorlevel% neq 0 (
    echo [提示] EAS CLI未安装，正在安装...
    npm install -g eas-cli
    echo.
)

REM 检查是否登录
echo [检查] 验证Expo账号登录状态...
eas whoami >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo [提示] 请先登录Expo账号
    echo 如果没有账号，请访问 https://expo.dev/signup 注册
    echo.
    eas login
    echo.
)

echo [信息] 当前登录账号：
eas whoami
echo.

echo [构建] 开始构建Android APK...
echo [提示] 这将使用云端服务构建，预计需要3-10分钟
echo.
eas build --platform android --profile preview

echo.
echo ========================================
echo 构建完成！
echo ========================================
echo.
echo 请访问上面的链接下载APK文件
echo 或访问: https://expo.dev 查看所有构建记录
echo.
pause
