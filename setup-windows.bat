@echo off
setlocal EnableExtensions EnableDelayedExpansion
title DevTracker - Windows one-click setup
color 0B

rem ==========================================================================
rem  DevTracker - Windows one-click setup + launch
rem
rem  Double-click this file. It will:
rem    1. Elevate to Administrator (needed to install SDKs / SQL LocalDB).
rem    2. Check for and install anything missing:
rem         - .NET 9 SDK          (winget: Microsoft.DotNet.SDK.9)
rem         - Node.js LTS         (winget: OpenJS.NodeJS.LTS)
rem         - SQL Server LocalDB  (official SqlLocalDB.msi, silent)
rem    3. Create + start the LocalDB instance (MSSQLLocalDB).
rem    4. Clean stale cross-OS build output (bin/obj/dist/node_modules).
rem    5. Hand off to run.ps1, which builds the backend, creates + seeds the
rem       DevTracker database, and starts the API (:44305) and the web app (:5173).
rem
rem  When it finishes, open http://localhost:5173 and sign in: admin / 1q2w3E*
rem  Close the window (or Ctrl+C) to stop the app.
rem ==========================================================================

rem ---- 1. Self-elevate to Administrator --------------------------------------
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo Requesting administrator privileges...
    powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs" 2>nul
    if errorlevel 1 (
        echo.
        echo [X] Could not elevate. Right-click this file and choose "Run as administrator".
        pause
    )
    exit /b
)
cd /d "%~dp0"

echo.
echo ================================================================
echo    DevTracker - checking prerequisites
echo ================================================================
echo.

rem ---- 2. Package manager (winget) -------------------------------------------
where winget >nul 2>&1
if errorlevel 1 (
    echo [X] winget ^(the Windows "App Installer"^) was not found.
    echo     Install "App Installer" from the Microsoft Store, then re-run this file:
    echo     https://apps.microsoft.com/detail/9nblggh4nns1
    echo.
    pause
    exit /b 1
)
echo [+] winget found.

rem ---- 3a. .NET 9 SDK --------------------------------------------------------
set "HAVE_DOTNET9="
dotnet --list-sdks 2>nul | findstr /r "^9\." >nul 2>&1 && set "HAVE_DOTNET9=1"
if defined HAVE_DOTNET9 (
    echo [+] .NET 9 SDK present.
) else (
    echo [ ] Installing .NET 9 SDK ^(this can take a few minutes^)...
    winget install --id Microsoft.DotNet.SDK.9 -e --source winget ^
        --accept-source-agreements --accept-package-agreements --silent
)
rem Make the freshly-installed tool visible to THIS session (winget updates the
rem machine PATH, but the current window won't see it until we add it ourselves).
set "PATH=%ProgramFiles%\dotnet;%PATH%"

dotnet --list-sdks 2>nul | findstr /r "^9\." >nul 2>&1
if errorlevel 1 (
    echo [X] .NET 9 SDK still not detected after install. Open a NEW terminal and re-run,
    echo     or install manually: winget install Microsoft.DotNet.SDK.9
    pause
    exit /b 1
)

rem ---- 3b. Node.js LTS -------------------------------------------------------
where node >nul 2>&1
if errorlevel 1 (
    echo [ ] Installing Node.js LTS...
    winget install --id OpenJS.NodeJS.LTS -e --source winget ^
        --accept-source-agreements --accept-package-agreements --silent
) else (
    echo [+] Node.js present.
)
set "PATH=%ProgramFiles%\nodejs;%PATH%"

where node >nul 2>&1
if errorlevel 1 (
    echo [X] Node.js still not detected. Open a NEW terminal and re-run,
    echo     or install manually: winget install OpenJS.NodeJS.LTS
    pause
    exit /b 1
)

rem ---- 3c. SQL Server LocalDB ------------------------------------------------
set "LOCALDB_BINN=%ProgramFiles%\Microsoft SQL Server\160\Tools\Binn"
where sqllocaldb >nul 2>&1
if not errorlevel 1 goto :localdb_ready
if exist "%LOCALDB_BINN%\SqlLocalDB.exe" goto :localdb_ready

echo [ ] Installing SQL Server LocalDB...
set "MSI=%TEMP%\SqlLocalDB.msi"
set "URL1=https://download.microsoft.com/download/3/8/d/38de7036-2433-4207-8eae-06e247e17b25/SqlLocalDB.msi"
set "URL2=https://download.microsoft.com/download/7/c/1/7c14e92e-bdcb-4f89-b7cf-93543e7112d1/SqlLocalDB.msi"
if exist "%MSI%" del /q "%MSI%"
echo     Downloading LocalDB installer...
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; try { Invoke-WebRequest -Uri '%URL1%' -OutFile '%MSI%' } catch { Invoke-WebRequest -Uri '%URL2%' -OutFile '%MSI%' }"
if not exist "%MSI%" (
    echo [X] Could not download LocalDB automatically ^(no internet, or the link moved^).
    echo     Install it manually from Microsoft's "SQL Server 2022 Express" download page
    echo     ^(choose the "LocalDB" option^), then re-run this file:
    echo     https://www.microsoft.com/en-us/download/details.aspx?id=104781
    pause
    exit /b 1
)
echo     Installing ^(silent^)...
msiexec /i "%MSI%" /qn IACCEPTSQLLOCALDBLICENSETERMS=YES
set "PATH=%LOCALDB_BINN%;%PATH%"
where sqllocaldb >nul 2>&1
if errorlevel 1 if not exist "%LOCALDB_BINN%\SqlLocalDB.exe" (
    echo [X] LocalDB install did not complete. Re-run this file, or install manually:
    echo     https://www.microsoft.com/en-us/download/details.aspx?id=104781
    pause
    exit /b 1
)

:localdb_ready
set "PATH=%LOCALDB_BINN%;%PATH%"
echo [+] SQL Server LocalDB present.
echo [ ] Creating + starting LocalDB instance "MSSQLLocalDB"...
sqllocaldb create MSSQLLocalDB >nul 2>&1
sqllocaldb start  MSSQLLocalDB >nul 2>&1

rem ---- 4. Clean stale cross-OS build output ---------------------------------
rem  Copying the folder from macOS/Linux leaves bin/obj/dist (wrong arch) and a
rem  node_modules with non-Windows native binaries. Remove them so they rebuild
rem  cleanly. (run.ps1 rebuilds the backend and reinstalls npm packages.)
echo [ ] Removing stale build output ^(bin, obj, dist, node_modules^)...
powershell -NoProfile -Command ^
  "Get-ChildItem -Path '%~dp0' -Include bin,obj,dist,node_modules -Recurse -Directory -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue"

rem ---- 5. Build, migrate, seed, run (delegated to run.ps1) -------------------
echo.
echo ================================================================
echo    Prerequisites ready - building and starting DevTracker
echo ================================================================
echo.
set "DEVTRACKER_CS=Server=(LocalDb)\MSSQLLocalDB;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True"

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run.ps1" -ConnectionString "!DEVTRACKER_CS!" -TrustCert

echo.
echo DevTracker has stopped.
pause
endlocal
