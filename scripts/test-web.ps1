$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
if (& .venv/Scripts/python.exe -c "from scripts.serve import owner; print(owner() or '')"){
    # Reuse the live frontend. Staff calls run inside a disposable ASGI clinic.
    $actual = Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:8766/'
    $expected = Get-Content -Raw -LiteralPath 'apps/workstation/dist/index.html'
    if ($actual.Content.Trim() -ne $expected.Trim()) {throw 'The active listener does not match this build.'}
    node apps/workstation/browser-test.mjs
    if ($LASTEXITCODE){throw 'Browser scenario failed'}
    return
}
$root=(Get-Location).Path
New-Item -ItemType Directory -Force .cache | Out-Null
$priorEngineering=$env:DOSE_ENGINEERING
$env:DOSE_ENGINEERING='1'
$priorGemini=$env:DOSE_GEMINI_ZERO_CASH
$env:DOSE_GEMINI_ZERO_CASH='disabled'
$env:DOSE_TEST_DATA=Join-Path $root (".cache/browser-"+[guid]::NewGuid().ToString('N'))
$env:DOSE_DATA=$env:DOSE_TEST_DATA
$env:DOSE_TEST_URL='http://127.0.0.1:8766'
$p=Start-Process -PassThru -WindowStyle Hidden .venv/Scripts/python.exe -ArgumentList '-m uvicorn server.app:app --host 127.0.0.1 --port 8766 --no-access-log' -RedirectStandardError "$env:DOSE_TEST_DATA.err" -RedirectStandardOutput "$env:DOSE_TEST_DATA.log"
try {
 for($i=0;$i -lt 40;$i++){try {if ((Invoke-WebRequest "$env:DOSE_TEST_URL/" -UseBasicParsing).StatusCode -eq 200){break}}catch{Start-Sleep -Milliseconds 300}}
 if($p.HasExited){throw 'Isolated test server failed to start'}
 node apps/workstation/browser-test.mjs
 if ($LASTEXITCODE){throw 'Browser scenario failed'}
} finally {$env:DOSE_ENGINEERING=$priorEngineering
$env:DOSE_GEMINI_ZERO_CASH=$priorGemini
if(!$p.HasExited){taskkill.exe /PID $p.Id /T /F | Out-Null};Remove-Item Env:DOSE_DATA,Env:DOSE_TEST_DATA,Env:DOSE_TEST_URL}
