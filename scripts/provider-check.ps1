param([ValidateSet('check','gemini','elevenlabs','adaption','samples','clips')][string]$Action='check',[switch]$ConfirmedZeroCash)
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
. "$PSScriptRoot/provider-env.ps1"
if ($Action -eq 'elevenlabs') {$Action='samples'}
if ($ConfirmedZeroCash -and $Action -ne 'check') {
    $provider=if ($Action -in @('samples','clips')) {'ELEVENLABS'} else {$Action.ToUpperInvariant()}
    [Environment]::SetEnvironmentVariable(('DOSE_'+$provider+'_ZERO_CASH'),'confirmed','Process')
}
if ($Action -eq 'check') { & .venv/Scripts/python.exe -m scripts.access }
elseif ($Action -eq 'gemini') { & .venv/Scripts/python.exe -m scripts.pair }
elseif ($Action -in @('samples','clips')) { & .venv/Scripts/python.exe -m scripts.tamil $Action }
else { & .venv/Scripts/python.exe -m scripts.smoke $Action }
exit $LASTEXITCODE
