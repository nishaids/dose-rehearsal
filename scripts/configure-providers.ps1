param([ValidateSet('GEMINI','ADAPTION','ELEVENLABS')][string]$Replace)
$ErrorActionPreference='Stop'
$providerFolder = Join-Path $env:LOCALAPPDATA 'DoseRehearsal'
New-Item -ItemType Directory -Path $providerFolder -Force | Out-Null
Write-Host 'Dose Rehearsal | Save API keys for this Windows user only. Enter skips. No billing changes.'
foreach ($service in @('ELEVENLABS','GEMINI','ADAPTION')) {
    $name=$service + '_API_KEY'
    $path=Join-Path $providerFolder ($name+'.dpapi')
    if ($Replace -and $Replace -ne $service) {continue}
    if (!$Replace -and ((Test-Path -LiteralPath $path) -or [Environment]::GetEnvironmentVariable($name,'Process'))) {
        Write-Host "$service already configured"
        continue
    }
    $value=Read-Host "$service API key (masked)" -AsSecureString
    try {
        if ($value.Length -gt 0) {
            [IO.File]::WriteAllText($path,(ConvertFrom-SecureString -SecureString $value))
            Write-Host "$service saved with Windows DPAPI"
        }
    } finally {if ($value) {$value.Dispose()}}
}
Write-Host 'Complete. The workstation must restart to load changes.'
