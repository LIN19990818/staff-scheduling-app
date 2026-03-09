@echo off
cd /d "d:\trae\staff scheduling\schedule-app\android"
set JAVA_HOME=C:\Users\Administrator\jdk17\jdk-17.0.18+8
set ANDROID_HOME=D:\Android\Sdk
call gradlew.bat assembleRelease --no-daemon
pause
