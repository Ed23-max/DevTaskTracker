<#
.SYNOPSIS
  DevTracker — single entrypoint for Windows (PowerShell). Connects to a LOCAL
  Microsoft SQL Server (no Docker), builds the backend, migrates/seeds the DB,
  and starts the API host + React SPA.

.DESCRIPTION
  Prereqs on the Windows machine:
    - .NET 9 SDK        (winget install Microsoft.DotNet.SDK.9)
    - Node.js 20+       (winget install OpenJS.NodeJS.LTS)
    - Microsoft SQL Server running locally (any edition, incl. Express/LocalDB)

  The connection string is supplied WITHOUT editing any file, via the standard
  .NET env-var override  ConnectionStrings__Default. Pass -ConnectionString, or
  set $env:DEVTRACKER_DB, or accept the Windows-Auth default below.

.EXAMPLE
  # Windows Authentication, default local instance (most common)
  .\run.ps1

.EXAMPLE
  # SQL Server Express named instance, Windows Auth
  .\run.ps1 -ConnectionString "Server=.\SQLEXPRESS;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True"

.EXAMPLE
  # SQL Authentication (sa)
  .\run.ps1 -ConnectionString "Server=localhost;Database=DevTracker;User Id=sa;Password=YourStrong!Pass;TrustServerCertificate=True;Encrypt=False"

.EXAMPLE
  .\run.ps1 -BackendOnly            # API only
  .\run.ps1 -NoBuild -SkipMigrate   # fast restart
  .\run.ps1 -TrustCert              # also trust the ASP.NET dev HTTPS cert
#>
param(
  [string]$ConnectionString = $(if ($env:DEVTRACKER_DB) { $env:DEVTRACKER_DB } else {
      "Server=localhost;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True" }),
  [switch]$BackendOnly,
  [switch]$FrontendOnly,
  [switch]$NoBuild,
  [switch]$SkipMigrate,
  [switch]$TrustCert
)

$ErrorActionPreference = 'Stop'
$root   = $PSScriptRoot
$aspnet = Join-Path $root 'aspnet-core'
$web    = Join-Path $root 'web'
$apiUrl = 'https://localhost:44305'
$webPort = 5173

function Step($m) { Write-Host "==> $m" -ForegroundColor Blue }
function Ok($m)   { Write-Host "  + $m" -ForegroundColor Green }
function Warn($m) { Write-Host "  ! $m" -ForegroundColor Yellow }
function Die($m)  { Write-Host "  x $m" -ForegroundColor Red; exit 1 }

# --- config via env override (no file edits) ---------------------------------
$env:ConnectionStrings__Default = $ConnectionString
$env:ASPNETCORE_ENVIRONMENT     = 'Development'
Ok "Using connection: $($ConnectionString -replace 'Password=[^;]+','Password=***')"

# --- prereq checks -----------------------------------------------------------
Step "Checking prerequisites..."
if (-not (Get-Command dotnet -ErrorAction SilentlyContinue)) { Die ".NET SDK not found. Install .NET 9 SDK." }
Ok "dotnet $(dotnet --version)"
if (-not $BackendOnly) {
  if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Die "npm not found. Install Node.js 20+." }
  Ok "node $(node --version)"
}

if ($TrustCert) {
  Step "Trusting ASP.NET Core dev HTTPS certificate..."
  dotnet dev-certs https --trust | Out-Null
  Ok "Dev cert trusted"
}

$procs = @()
function Stop-All {
  Step "Shutting down..."
  foreach ($p in $procs) { if ($p -and -not $p.HasExited) { try { $p.Kill($true) } catch {} } }
  # Belt-and-suspenders for wrapper child processes.
  Get-Process -Name 'DevTracker.HttpApi.Host' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Ok "API + SPA stopped (SQL Server untouched)"
}

try {
  if (-not $FrontendOnly) {
    if (-not $NoBuild) {
      Step "Building backend..."
      dotnet build (Join-Path $aspnet 'DevTracker.sln') -v quiet --nologo
      if ($LASTEXITCODE -ne 0) { Die "Backend build failed" }
      Ok "Backend built"
    }
    if (-not $SkipMigrate) {
      Step "Applying migrations + seeding (creates the DevTracker database if missing)..."
      Push-Location (Join-Path $aspnet 'src\DevTracker.DbMigrator')
      dotnet run --no-build
      $mig = $LASTEXITCODE
      Pop-Location
      if ($mig -ne 0) { Die "DbMigrator failed - check the connection string / SQL Server is reachable" }
      Ok "Database migrated & seeded"
    }
    Step "Starting API host -> $apiUrl"
    $procs += Start-Process dotnet -ArgumentList "run --no-build --urls $apiUrl" `
      -WorkingDirectory (Join-Path $aspnet 'src\DevTracker.HttpApi.Host') -PassThru -NoNewWindow
    # wait for readiness
    for ($i=0; $i -lt 60; $i++) {
      try { Invoke-WebRequest "$apiUrl/swagger/v1/swagger.json" -SkipCertificateCheck -TimeoutSec 3 -UseBasicParsing | Out-Null; break } catch { Start-Sleep 2 }
    }
    Ok "API up (Swagger: $apiUrl/swagger)"
  }

  if (-not $BackendOnly) {
    if (-not (Test-Path (Join-Path $web 'node_modules'))) {
      Step "Installing frontend dependencies (first run)..."
      Push-Location $web; npm install; Pop-Location
    }
    Step "Starting SPA dev server -> http://localhost:$webPort"
    $procs += Start-Process npm.cmd -ArgumentList "run dev -- --port $webPort" `
      -WorkingDirectory $web -PassThru -NoNewWindow
  }

  Write-Host ""
  Write-Host "------------------------------------------------" -ForegroundColor Green
  Write-Host " DevTracker is running" -ForegroundColor Green
  if (-not $FrontendOnly) { Write-Host "   API     : $apiUrl/swagger" }
  if (-not $BackendOnly)  { Write-Host "   Web app : http://localhost:$webPort" }
  Write-Host "   Login   : admin / 1q2w3E*"
  Write-Host "   Press Ctrl+C to stop." -ForegroundColor DarkGray
  Write-Host "------------------------------------------------" -ForegroundColor Green

  while ($true) {
    Start-Sleep 2
    if ($procs | Where-Object { $_.HasExited }) { break }
  }
}
finally {
  Stop-All
}
