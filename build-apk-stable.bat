@echo off
chcp 65001 >nul
title 构建APK - 服务台排班表
color 0A

echo ========================================
echo 服务台排班表 - APK构建工具
echo ========================================
echo.
echo 按任意键开始构建...
pause >nul
echo.

:step1
echo [步骤1/6] 设置环境变量...
set JAVA_HOME=C:\Users\Administrator\jdk17\jdk-17.0.18+8
set ANDROID_HOME=D:\Android\Sdk
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\build-tools\34.0.0;%PATH%

echo JAVA_HOME: %JAVA_HOME%
echo ANDROID_HOME: %ANDROID_HOME%
echo.
echo 按任意键继续...
pause >nul
echo.

:step2
echo [步骤2/6] 验证Java版本...
"%JAVA_HOME%\bin\java.exe" -version
if %errorlevel% neq 0 (
    color 0C
    echo [错误] Java验证失败！
    echo 请检查Java是否正确安装
    pause
    exit /b 1
)
echo [成功] Java环境正常
echo.
echo 按任意键继续...
pause >nul
echo.

:step3
echo [步骤3/6] 验证Android SDK...
if not exist "%ANDROID_HOME%\platform-tools\adb.exe" (
    color 0C
    echo [错误] Android SDK未找到！
    echo 请检查SDK是否正确安装
    pause
    exit /b 1
)
echo [成功] Android SDK已就绪
echo.
echo 按任意键继续...
pause >nul
echo.

:step4
echo [步骤4/6] 进入项目目录...
cd /d "d:\trae\staff scheduling\schedule-app"
if %errorlevel% neq 0 (
    color 0C
    echo [错误] 找不到项目目录！
    pause
    exit /b 1
)
echo [成功] 当前目录：%cd%
echo.
echo 按任意键继续...
pause >nul
echo.

:step5
echo [步骤5/6] 生成Android项目...
if exist "android" (
    echo [提示] Android项目已存在，跳过生成
) else (
    echo [执行] 正在生成Android项目...
    echo 这可能需要1-2分钟...
    npx expo prebuild --platform android
    if %errorlevel% neq 0 (
        color 0C
        echo [错误] 生成Android项目失败！
        pause
        exit /b 1
    )
)
echo [成功] Android项目已就绪
echo.
echo 按任意键开始构建APK...
pause >nul
echo.

:step6
echo [步骤6/6] 构建APK...
echo 这可能需要3-5分钟，请耐心等待...
echo.
cd android
call gradlew.bat assembleRelease --no-daemon

if %errorlevel% neq 0 (
    color 0C
    cd ..
    echo.
    echo [错误] 构建失败！
    echo 请查看上面的错误信息
    pause
    exit /b 1
)

cd ..
echo.
if exist "android\app\build\outputs\apk\release\app-release.apk" (
    color 0A
    echo ========================================
    echo 构建成功！
    echo ========================================
    echo.
    echo APK位置：
    echo android\app\build\outputs\apk\release\app-release.apk
    echo.
    
    REM 显示文件信息
    dir "android\app\build\outputs\apk\release\app-release.apk"
    echo.
    
    echo [提示] 是否打开APK所在目录？ (Y/N)
    set /p open_folder=
    if /i "%open_folder%"=="Y" (
        explorer android\app\build\outputs\apk\release
    )
) else (
    color 0C
    echo [错误] APK文件未找到！
    echo 请检查构建过程是否有错误
)
echo.
echo 按任意键退出...
pause >nul
