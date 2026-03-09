@echo off
chcp 65001 >nul
echo ========================================
echo 最终构建APK
echo ========================================
echo.

REM 设置环境变量
set JAVA_HOME=D:\Java\jdk-17
set ANDROID_HOME=D:\Android\Sdk
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools;%PATH%

echo [步骤1/5] 检查环境...
echo.

REM 检查Java 17
java -version
if %errorlevel% neq 0 (
    echo [错误] Java 17未安装
    pause
    exit /b 1
)
echo [成功] Java 17环境正常
echo.

REM 检查Android SDK
if not exist "D:\Android\Sdk\platform-tools" (
    echo [错误] Android SDK未安装
    pause
    exit /b 1
)
echo [成功] Android SDK已就绪
echo.

echo [步骤2/5] 进入项目目录...
cd /d "d:\trae\staff scheduling\schedule-app"
echo [成功] 当前目录：%cd%
echo.

echo [步骤3/5] 生成Android项目...
if exist "android" (
    echo [提示] Android项目已存在，跳过生成
) else (
    echo [执行] 生成Android项目...
    npx expo prebuild --platform android
    if %errorlevel% neq 0 (
        echo [错误] 生成Android项目失败
        pause
        exit /b 1
    )
)
echo [成功] Android项目已就绪
echo.

echo [步骤4/5] 构建APK...
echo 这可能需要几分钟，请耐心等待...
echo.
cd android
call gradlew.bat assembleRelease

if %errorlevel% neq 0 (
    echo [错误] 构建失败
    pause
    exit /b 1
)
echo.

echo [步骤5/5] 获取APK...
cd ..
if exist "android\app\build\outputs\apk\release\app-release.apk" (
    echo ========================================
    echo 构建成功！
    echo ========================================
    echo.
    echo APK位置：
    echo android\app\build\outputs\apk\release\app-release.apk
    echo.
    
    REM 显示文件信息
    dir "android\app\build\outputs\apk\release\app-release.apk" | findstr "app-release.apk"
    echo.
    
    echo [提示] 是否打开APK所在目录？ (Y/N)
    set /p open_folder=
    if /i "%open_folder%"=="Y" (
        explorer android\app\build\outputs\apk\release
    )
) else (
    echo [错误] APK文件未找到
)
echo.
pause
