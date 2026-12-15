$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$repoRoot = Get-Location
$localJdk17 = Join-Path $repoRoot '.tools/jdk17/zulu17.70.201-ca-jdk17.0.21.1-win_x64'
if (Test-Path (Join-Path $localJdk17 'bin/java.exe')) { $env:JAVA_HOME = $localJdk17 }
if (!$env:JAVA_HOME -or !(Test-Path (Join-Path $env:JAVA_HOME 'bin/java.exe'))) {
    $installedJdk17 = Get-ChildItem 'C:\Program Files\Eclipse Adoptium\jdk-17*' -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($installedJdk17) { $env:JAVA_HOME = $installedJdk17.FullName }
}
if (!$env:JAVA_HOME -or !(Test-Path (Join-Path $env:JAVA_HOME 'bin/java.exe'))) { throw 'Install JDK 17 to build the React Native Android app.' }
if (!$env:ANDROID_HOME) { $env:ANDROID_HOME="$env:LOCALAPPDATA/Android/Sdk" }
if (Test-Path $env:ANDROID_HOME) { $env:ANDROID_SDK_ROOT = $env:ANDROID_HOME; $env:PATH = "$env:JAVA_HOME/bin;$env:ANDROID_HOME/platform-tools;$env:PATH" }
& .venv/Scripts/python.exe -m scripts.provision
if ($LASTEXITCODE) { throw 'Provisioning failed' }
& .venv/Scripts/python.exe -m scripts.walking
if ($LASTEXITCODE) {throw 'Isolated contract fixture failed'}
Push-Location frontend/android/android
try { .\gradlew.bat assembleDebug testDebugUnitTest --console=plain
if ($LASTEXITCODE) {throw 'Android build failed'} } finally {Pop-Location}
Copy-Item frontend/android/android/app/build/outputs/apk/debug/app-debug.apk artifacts/Dose-Rehearsal.apk
