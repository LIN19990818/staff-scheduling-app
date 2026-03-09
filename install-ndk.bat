@echo off
set JAVA_HOME=C:\Users\Administrator\jdk17\jdk-17.0.18+8
set ANDROID_HOME=D:\Android\Sdk
set PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\cmdline-tools\bin;%PATH%

echo Installing Android NDK...
sdkmanager.bat --sdk_root=D:\Android\Sdk "ndk;26.1.10909117"

echo.
echo NDK installation complete!
pause
