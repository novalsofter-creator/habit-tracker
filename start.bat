@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

echo ==========================================
echo   Habit Tracker - запуск проекта
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ОШИБКА] Node.js не найден.
  echo Установите Node.js 18 или новее: https://nodejs.org
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/4] Установка зависимостей корня...
  call npm install
  if errorlevel 1 goto :fail
) else (
  echo [1/4] Зависимости корня уже есть.
)

if not exist "server\node_modules" (
  echo [2/4] Установка зависимостей server и client...
  call npm run install:all
  if errorlevel 1 goto :fail
) else (
  echo [2/4] Зависимости server и client уже есть.
)

if not exist "server\.env" (
  echo [3/4] Создание файла server\.env...
  copy /Y "server\.env.example" "server\.env" >nul
)

if not exist "server\prisma\dev.db" (
  echo [3/4] Создание базы данных и демо-данных...
  call npm run db:setup
  if errorlevel 1 goto :fail
) else (
  echo [3/4] База данных уже создана.
)

echo [4/4] Запуск API :4000 и сайта :5173...
echo.
echo Браузер откроется сам через 8 секунд.
echo Остановить проект: нажмите Ctrl+C в этом окне.
echo.

start "" cmd /c "timeout /t 8 >nul & start "" http://localhost:5173"

call npm run dev
goto :eof

:fail
echo.
echo [ОШИБКА] Шаг не выполнен. Смотрите сообщения выше.
echo.
pause
exit /b 1
