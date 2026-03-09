@echo off
title Build APK - Schedule App
color 0A

echo ========================================
echo Schedule App - APK Build Tool
echo ========================================
echo.
echo Press any key to start...
pause >nul
echo.

:step1
echo [Step 1/6] Setting environment variables...
set JAVA_HOME=C:\Users\Administrator\jdk17\jdk-17.0.18+8
set ANDROID_HOME=D:\Android\Sdk
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\build-tools\34.0.0;%PATH%

echo JAVA_HOME: %JAVA_HOME%
echo ANDROID_HOME: %ANDROID_HOME%
echo.
echo Press any key to continue...
pause >nul
echo.

:step2
echo [Step 2/6] Verifying Java version...
"%JAVA_HOME%\bin\java.exe" -version
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Java verification failed!
    echo Please check if Java is installed correctly
    pause
    exit /b 1
)
echo [SUCCESS] Java environment is OK
echo.
echo Press any key to continue...
pause >nul
echo.

:step3
echo [Step 3/6] Verifying Android SDK...
if not exist "%ANDROID_HOME%\platform-tools\adb.exe" (
    color 0C
    echo [ERROR] Android SDK not found!
    echo Please check if SDK is installed correctly
    pause
    exit /b 1
)
echo [SUCCESS] Android SDK is ready
echo.
echo Press any key to continue...
pause >nul
echo.

:step4
echo [Step 4/6] Entering project directory...
cd /d "d:\trae\staff scheduling\schedule-app"
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Cannot find project directory!
    pause
    exit /b 1
)
echo [SUCCESS] Current directory: %cd%
echo.
echo Press any key to continue...
pause >nul
echo.

:step5
echo [Step 5/6] Generating Android project...
if exist "android" (
    echo [INFO] Android project already exists, skipping generation
) else (
    echo [EXECUTING] Generating Android project...
    echo This may take 1-2 minutes...
    npx expo prebuild --platform android
    if %errorlevel% neq 0 (
        color 0C
        echo [ERROR] Failed to generate Android project!
        pause
        exit /b 1
    )
)
echo [SUCCESS] Android project is ready
echo.
echo Press any key to start building APK...
pause >nul
echo.

:step6
echo [Step 6/6] Building APK...
echo This may take 3-5 minutes, please wait...
echo.
cd android
call gradlew.bat assembleRelease --no-daemon

if %errorlevel% neq 0 (
    color 0C
    cd ..
    echo.
    echo [ERROR] Build failed!
    echo Please check the error messages above
    pause
    exit /b 1
)

cd ..
echo.
if exist "android\app\build\outputs\apk\release\app-release.apk" (
    color 0A
    echo ========================================
    echo Build Success!
    echo ========================================
    echo.
    echo APK Location:
    echo android\app\build\outputs\apk\release\app-release.apk
    echo.
    
    REM Show file info
    dir "android\app\build\outputs\apk\release\app-release.apk"
    echo.
    
    echo [PROMPT] Open APK folder? (Y/N)
    set /p open_folder=
    if /i "%open_folder%"=="Y" (
        explorer android\app\build\outputs\apk\release
    )
) else (
    color 0C
    echo [ERROR] APK file not found!
    echo Please check if build process has errors
)
echo.
echo Press any key to exit...
pause >nul
