@echo off
set JAVA_HOME=C:\Users\Administrator\jdk17\jdk-17.0.18+8
set PATH=%JAVA_HOME%\bin;%PATH%
cd /d D:\Android\Sdk\cmdline-tools\bin

echo 正在接受许可协议...
echo y| sdkmanager.bat --sdk_root=D:\Android\Sdk --licenses

echo.
echo 正在安装SDK组件...
sdkmanager.bat --sdk_root=D:\Android\Sdk "platform-tools" "platforms;android-34" "build-tools;34.0.0"

echo.
echo 安装完成！
pause
