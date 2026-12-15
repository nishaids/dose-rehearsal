$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
if (!(Test-Path .venv/Scripts/python.exe)) {
    & py -3.10 -c "import sys" 2>$null
    if ($LASTEXITCODE -eq 0) { & py -3.10 -m venv .venv }
    else { & py -3.11 -m venv .venv }
    if ($LASTEXITCODE) { throw 'Python 3.10 or 3.11 is required.' }
}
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
Write-Host 'Configure .env for admin/MongoDB/Google login.'
