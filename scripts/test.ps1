$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
& .venv/Scripts/python.exe -m pytest -q server
if ($LASTEXITCODE) {throw 'Backend tests failed'}
& ./scripts/test-web.ps1
& ./scripts/build-android.ps1
