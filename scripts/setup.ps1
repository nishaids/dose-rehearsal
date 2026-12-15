$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
if (!(Test-Path .venv/Scripts/python.exe)) { py -3.10 -m venv .venv }
& .venv/Scripts/python.exe -m pip install -r requirements.lock
if ($LASTEXITCODE) { throw 'Python setup failed' }
npm.cmd ci --prefix frontend/web --no-audit --no-fund
if ($LASTEXITCODE) { throw 'Node setup failed' }
npm.cmd run build --prefix frontend/web
if ($LASTEXITCODE) { throw 'Workstation build failed' }
npm.cmd ci --prefix frontend/android --no-audit --no-fund
if ($LASTEXITCODE) { throw 'Android JavaScript dependencies failed' }
& .venv/Scripts/python.exe -m scripts.provision
if ($LASTEXITCODE) { throw 'Provisioning failed' }
Write-Host 'Local credentials are in .private/demo-logins.json and .private/device-pin.txt'
