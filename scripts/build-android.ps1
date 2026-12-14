$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
if (!$env:ANDROID_HOME) { $env:ANDROID_HOME="$env:LOCALAPPDATA/Android/Sdk" }
& .venv/Scripts/python.exe -m scripts.provision
if ($LASTEXITCODE) { throw 'Provisioning failed' }
& .venv/Scripts/python.exe -m scripts.walking
if ($LASTEXITCODE) {throw 'Isolated contract fixture failed'}
Push-Location apps/android
try { .\gradlew.bat assembleDebug testDebugUnitTest --console=plain
if ($LASTEXITCODE) {throw 'Android build failed'} } finally {Pop-Location}
Copy-Item apps/android/app/build/outputs/apk/debug/app-debug.apk artifacts/Dose-Rehearsal.apk
