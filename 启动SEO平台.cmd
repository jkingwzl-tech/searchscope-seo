@echo off
chcp 65001 >nul
node "%~dp0scripts\start-local.mjs"
if errorlevel 1 (
  echo 启动失败，请查看上方错误信息。
  pause
  exit /b 1
)
echo SEO 平台已就绪。请打开 http://127.0.0.1:4173/
if defined PORT echo 自定义端口为 %PORT%，请使用对应端口访问。
pause
