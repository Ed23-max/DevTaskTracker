#!/usr/bin/env bash
# Source this to get the DevTracker toolchain on PATH.
#   source env.sh
export DOTNET_ROOT="$HOME/.dotnet"
export PATH="$HOME/.dotnet:$HOME/.dotnet/tools:$PATH"
export ASPNETCORE_ENVIRONMENT="Development"
# Local SQL Server (Docker) connection used by the app.
export DEVTRACKER_DB="Server=localhost,1433;Database=DevTracker;User Id=sa;Password=DevTracker!Pass2026;TrustServerCertificate=True;Encrypt=False"
