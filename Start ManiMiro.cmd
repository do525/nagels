@echo off
setlocal
cd /d "%~dp0"
set "NMS_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NMS_NODE%" set "NMS_NODE=node"
"%NMS_NODE%" --disable-warning=ExperimentalWarning launch.mjs
if errorlevel 1 pause
