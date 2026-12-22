@echo off
chcp 65001 >nul
title 财经商贸模拟机考 - 手机服务（勿关闭）
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo 未找到 Node.js。请改用"打开模拟机考.bat"在电脑上使用，
  echo 或把整个文件夹拷贝到手机上用浏览器打开 index.html。
  echo.
  pause
  exit /b 1
)
node serve.js
pause
