# Running DevTracker on Windows (with native Microsoft SQL Server)

On Windows you do **not** need Docker — connect directly to your local SQL Server.

## 1. After copying the folder, delete platform-specific build output
These are OS/arch-specific and must be regenerated (they're normally git-ignored;
if you copied the raw folder from macOS, remove them):

```powershell
Get-ChildItem -Path . -Include bin,obj,node_modules,dist -Recurse -Directory | Remove-Item -Recurse -Force
```

## 2. Prerequisites
- **.NET 9 SDK** — `winget install Microsoft.DotNet.SDK.9`
- **Node.js 20+** — `winget install OpenJS.NodeJS.LTS`
- **Microsoft SQL Server** running locally (any edition: Developer, Express, or LocalDB)

## 3. Connect to your SQL Server (no file edits needed)
The app reads the connection string from the environment variable
`ConnectionStrings__Default`, which overrides `appsettings.json`. The `run.ps1`
launcher sets this for you from `-ConnectionString`. Pick the form that matches
your server:

| Your SQL Server setup | Connection string |
|---|---|
| Default instance, **Windows Auth** (default in run.ps1) | `Server=localhost;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True` |
| **SQLEXPRESS** instance, Windows Auth | `Server=.\SQLEXPRESS;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True` |
| **LocalDB** | `Server=(LocalDb)\MSSQLLocalDB;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True` |
| **SQL Auth** (sa / user) | `Server=localhost;Database=DevTracker;User Id=sa;Password=YourStrong!Pass;TrustServerCertificate=True;Encrypt=False` |

Notes:
- The **DevTracker database is created automatically** by the DbMigrator on first run
  (the login you use needs permission to create a database, or pre-create an empty
  `DevTracker` DB and grant db_owner).
- `TrustServerCertificate=True` avoids dev TLS-cert issues on a local box.
- SQL Auth requires "SQL Server and Windows Authentication mode" enabled on the server.

## 4. Run everything
```powershell
# from the DEv folder, in PowerShell:
.\run.ps1                                  # Windows Auth default
# or specify your server explicitly:
.\run.ps1 -ConnectionString "Server=.\SQLEXPRESS;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True"
# first time only, to trust the HTTPS dev cert so the browser doesn't warn:
.\run.ps1 -TrustCert
```

Then open **http://localhost:5173** and sign in with **admin / 1q2w3E\***.
API + Swagger: **https://localhost:44305/swagger**.

Flags: `-BackendOnly`, `-FrontendOnly`, `-NoBuild`, `-SkipMigrate`, `-TrustCert`.

## 5. If PowerShell blocks the script
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## Alternative: don't use the launcher
```powershell
$env:ConnectionStrings__Default = "Server=localhost;Database=DevTracker;Trusted_Connection=True;TrustServerCertificate=True"
dotnet build aspnet-core\DevTracker.sln
dotnet run --project aspnet-core\src\DevTracker.DbMigrator
dotnet run --project aspnet-core\src\DevTracker.HttpApi.Host --urls https://localhost:44305
# in a second terminal:
cd web; npm install; npm run dev
```
The Vite dev proxy already targets `https://localhost:44305`, so the SPA needs no
changes. (To point the SPA at a different API URL, set `VITE_API_URL` in `web\.env`.)
