@echo off
chcp 65001 >nul
echo ========================================
echo Java 17 自动安装脚本
echo ========================================
echo.

echo [步骤1/4] 下载Java 17...
echo.
echo 请按照以下步骤下载Java 17：
echo.
echo 1. 打开浏览器，访问：
echo    https://adoptium.net/temurin/releases/?version=17
echo.
echo 2. 选择：
echo    - Operating System: Windows
echo    - Architecture: x64
echo    - Package Type: JDK
echo    - Version: 17 - LTS
echo.
echo 3. 点击下载 .msi 安装包（约180MB）
echo.
echo 4. 下载完成后，继续此脚本
echo.
pause
echo.

echo [步骤2/4] 安装Java 17...
echo.
echo 请按照以下步骤安装：
echo.
echo 1. 双击运行下载的 .msi 文件
echo 2. 在安装向导中点击 "Next"
echo 3. 选择 "Custom" 自定义安装
echo 4. 修改安装路径为：D:\Java\jdk-17
echo 5. 点击 "Install" 开始安装
echo 6. 等待安装完成
echo.
echo 安装完成后，按任意键继续...
pause
echo.

echo [步骤3/4] 验证安装...
echo.
set JAVA_HOME=D:\Java\jdk-17
set PATH=%JAVA_HOME%\bin;%PATH%

java -version
if %errorlevel% neq 0 (
    echo [错误] Java 17安装失败
    pause
    exit /b 1
)
echo [成功] Java 17已成功安装
echo.

echo [步骤4/4] 配置环境变量...
echo.
echo 请手动配置系统环境变量：
echo.
echo 1. 右键"此电脑" → 属性 → 高级系统设置 → 环境变量
echo.
echo 2. 新建或编辑系统变量 JAVA_HOME：
echo    变量名：JAVA_HOME
echo    变量值：D:\Java\jdk-17
echo.
echo 3. 编辑 Path 变量，添加：
echo    %%JAVA_HOME%%\bin
echo.
echo 4. 点击"确定"保存
echo.
pause
echo.

echo ========================================
echo Java 17安装完成！
echo ========================================
echo.
echo 接下来请运行：install-sdk-components.bat
echo.
pause
