$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
. "$PSScriptRoot/provider-env.ps1"
# Read-only refresh for the single recorded run, whose credit-only approval is on file.
$env:DOSE_ADAPTION_ZERO_CASH='confirmed'
& .venv/Scripts/python.exe -u -m scripts.watch_adaption
exit $LASTEXITCODE
