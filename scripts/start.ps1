param([switch]$Restart,[switch]$ConfirmedZeroCash)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
if (!(Test-Path 'apps/workstation/dist/index.html')) { throw 'Run scripts/setup.ps1 first.' }
. "$PSScriptRoot/provider-env.ps1"
if ($ConfirmedZeroCash) {
    foreach ($name in $providerNames) {
        [Environment]::SetEnvironmentVariable(('DOSE_'+$name+'_ZERO_CASH'),'confirmed','Process')
    }
}
$launchOptions=@()
if ($Restart) { $launchOptions+='--restart' }
& .venv/Scripts/python.exe -m scripts.serve @launchOptions
exit $LASTEXITCODE
