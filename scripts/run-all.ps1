param(
    [switch]$RestartEmulator,
    [ValidatePattern('^webcam[0-9]+$')][string]$CameraOverride
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $root
. (Join-Path $PSScriptRoot "emulator-camera.ps1")

function Test-Port([int]$Port) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $connect = $client.BeginConnect('127.0.0.1', $Port, $null, $null)
        if (!$connect.AsyncWaitHandle.WaitOne(300)) { return $false }
        $client.EndConnect($connect)
        return $true
    } catch { return $false }
    finally { $client.Close() }
}

function Wait-Port([int]$Port, [int]$Seconds = 45) {
    $until = (Get-Date).AddSeconds($Seconds)
    while ((Get-Date) -lt $until) {
        if (Test-Port $Port) { return $true }
        Start-Sleep -Seconds 1
    }
    return $false
}

function Start-LoggedProcess {
    param(
        [string]$FilePath,
        [string[]]$Arguments,
        [string]$WorkingDirectory,
        [string]$OutLog,
        [string]$ErrLog
    )
    Start-Process -FilePath $FilePath -ArgumentList $Arguments -WorkingDirectory $WorkingDirectory `
        -WindowStyle Hidden -PassThru -RedirectStandardOutput $OutLog -RedirectStandardError $ErrLog
}

function Test-Jdk17OrLater([string]$JavaHome) {
    $java = Join-Path $JavaHome 'bin/java.exe'
    if (!(Test-Path $java)) { return $false }
    $release = Join-Path $JavaHome 'release'
    if (!(Test-Path $release)) { return $false }
    $releaseText = Get-Content -LiteralPath $release -Raw
    if ($releaseText -match 'JAVA_VERSION="(?:1\.)?(\d+)') { return ([int]$Matches[1] -ge 17) }
    return $false
}

Write-Host ''
Write-Host 'Dose Rehearsal launcher' -ForegroundColor Cyan
Write-Host '-----------------------'

$python = Join-Path $root '.venv/Scripts/python.exe'
$webIndex = Join-Path $root 'frontend/web/dist/index.html'
$expoCli = Join-Path $root 'frontend/android/node_modules/expo/bin/cli'
$cameraModule = Join-Path $root 'frontend/android/node_modules/expo-camera/package.json'
$voiceModule = Join-Path $root 'frontend/android/node_modules/expo-speech-recognition/package.json'
$missingFiles = @($python, $webIndex, $expoCli, $cameraModule, $voiceModule) |
    Where-Object { !(Test-Path -LiteralPath $_) }
if ($missingFiles) {
    Write-Host 'Project dependencies or the web build are missing. Running one-time setup...' -ForegroundColor Yellow
    & (Join-Path $root 'scripts/setup.ps1')
    $setupSucceeded = $?
    if (!$setupSucceeded) { throw 'Setup did not complete successfully.' }
}

$configPath = Join-Path $root 'frontend/android/src/authConfig.ts'
$googleConfigured = (Get-Content -LiteralPath $configPath -Raw) -match "GOOGLE_WEB_CLIENT_ID\s*=\s*'[^']+\.apps\.googleusercontent\.com'"
if (!(Test-Path (Join-Path $root '.env'))) {
    Write-Host 'Missing .env. Copy .env.example to .env and configure MongoDB/admin login.' -ForegroundColor Yellow
}
if (!$googleConfigured) {
    Write-Host 'Google OAuth is not configured yet. Set GOOGLE_WEB_CLIENT_ID in frontend/android/src/authConfig.ts.' -ForegroundColor Yellow
}
if (Test-Path (Join-Path $root '.env')) {
    $mongoSetting = Get-Content -LiteralPath (Join-Path $root '.env') | Where-Object { $_ -match '^\s*MONGODB_URI\s*=' } | Select-Object -First 1
    if ($mongoSetting -match 'mongodb://(127\.0\.0\.1|localhost)(:27017)?' -and !(Test-Port 27017)) {
        Write-Host 'Local MongoDB is not listening on port 27017. Start MongoDB before using account login.' -ForegroundColor Yellow
    }
}

$privateDir = Join-Path $root '.private'
$logsDir = Join-Path $privateDir 'logs'
New-Item -ItemType Directory -Path $logsDir -Force | Out-Null
$backendLog = Join-Path $logsDir 'launcher-backend.log'
$backendErr = Join-Path $logsDir 'launcher-backend-error.log'
$metroLog = Join-Path $logsDir 'launcher-metro.log'
$metroErr = Join-Path $logsDir 'launcher-metro-error.log'

if (Test-Port 8766) {
    Write-Host 'Backend/web server already responds on port 8766.' -ForegroundColor Green
} else {
    Write-Host 'Starting FastAPI backend and web dashboard...'
    $backendProcess = Start-LoggedProcess -FilePath $python -Arguments @('-m', 'scripts.serve') `
        -WorkingDirectory $root -OutLog $backendLog -ErrLog $backendErr
    if (Wait-Port 8766) {
        Write-Host "Backend/web started (PID $($backendProcess.Id))." -ForegroundColor Green
    } else {
        Write-Host "Backend did not open port 8766. See $backendErr" -ForegroundColor Red
    }
}

$node = (Get-Command node.exe -ErrorAction Stop).Source
if (Test-Port 8081) {
    Write-Host 'Metro is already running on port 8081.' -ForegroundColor Green
} else {
    Write-Host 'Starting Expo development server...'
    $metroProcess = Start-LoggedProcess -FilePath $node -Arguments @(('"' + $expoCli + '"'), 'start', '--dev-client', '--host', 'lan') `
        -WorkingDirectory (Join-Path $root 'frontend/android') -OutLog $metroLog -ErrLog $metroErr
    if (Wait-Port 8081) {
        Write-Host "Metro started (PID $($metroProcess.Id))." -ForegroundColor Green
    } else {
        Write-Host "Metro did not open port 8081. See $metroErr" -ForegroundColor Red
    }
}

$jdk = Get-ChildItem -LiteralPath (Join-Path $root '.tools/jdk17') -Directory -ErrorAction SilentlyContinue |
    Where-Object { Test-Jdk17OrLater $_.FullName } | Select-Object -First 1
if ($jdk) { $env:JAVA_HOME = $jdk.FullName }
elseif ($env:JAVA_HOME -and !(Test-Jdk17OrLater $env:JAVA_HOME)) { $env:JAVA_HOME = $null }
if (!$env:JAVA_HOME) {
    foreach ($base in @('C:/Program Files/Eclipse Adoptium', 'C:/Program Files/Microsoft', 'C:/Program Files/Java')) {
        $jdk = Get-ChildItem -Path (Join-Path $base 'jdk-*') -Directory -ErrorAction SilentlyContinue |
            Where-Object { Test-Jdk17OrLater $_.FullName } | Select-Object -First 1
        if ($jdk) { $env:JAVA_HOME = $jdk.FullName; break }
    }
}

$sdkCandidates = @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT, (Join-Path $env:LOCALAPPDATA 'Android/Sdk')) |
    Where-Object { $_ } | Select-Object -Unique
$sdk = $null
foreach ($candidate in $sdkCandidates) {
    if ((Test-Path (Join-Path $candidate 'platform-tools/adb.exe')) -and
        (Test-Path (Join-Path $candidate 'platforms')) -and
        (Test-Path (Join-Path $candidate 'build-tools'))) {
        $sdk = $candidate
        break
    }
}
if ($sdk) {
    $env:ANDROID_HOME = $sdk
    $env:ANDROID_SDK_ROOT = $sdk
    Write-Host "Using Android SDK: $sdk" -ForegroundColor Green
} else {
    Write-Host 'A complete Android SDK was not found. Set ANDROID_HOME to the SDK folder containing platforms, build-tools, and platform-tools.' -ForegroundColor Red
}
$adb = if ($sdk) { Join-Path $sdk 'platform-tools/adb.exe' } else { $null }

$apk = Join-Path $root 'frontend/android/android/app/build/outputs/apk/debug/app-debug.apk'
$apkReady = $false
$deviceSerial = $null
if ($sdk -and $env:JAVA_HOME) {
    $env:PATH = (Join-Path $env:JAVA_HOME 'bin') + ';' + (Join-Path $sdk 'platform-tools') + ';' + $env:PATH
    $ndkLicense = Join-Path $sdk 'licenses/android-ndk-license'
    $sdkManager = Join-Path $sdk 'cmdline-tools/latest/bin/sdkmanager.bat'
    if (!(Test-Path $ndkLicense) -and (Test-Path $sdkManager)) {
        Write-Host 'Android SDK NDK license is not accepted. Review and accept it in this window to continue.' -ForegroundColor Yellow
        & $sdkManager "--sdk_root=$sdk" --licenses
        if ($LASTEXITCODE -ne 0) { Write-Host 'SDK license step did not complete; Android build may fail.' -ForegroundColor Red }
    }
}

if ($adb -and (Test-Path $adb)) {
    & $adb start-server | Out-Null
    $connected = @(& $adb devices | Select-Object -Skip 1 | Where-Object { $_ -match '^\S+\s+device$' })
    $emulator = Join-Path $sdk 'emulator/emulator.exe'
    $avd = $null
    $runningEmulators = @($connected | Where-Object { $_ -match '^emulator-\d+\s' })
    if ($RestartEmulator -and $runningEmulators.Count -gt 1) {
        throw 'Close the extra emulators before using -RestartEmulator.'
    }
    if ($RestartEmulator -and $runningEmulators.Count -eq 1 -and !(Test-Path $emulator)) {
        throw 'Install Android Emulator in Android Studio before restarting the running emulator.'
    }
    if ($RestartEmulator -and $runningEmulators.Count -eq 1) {
        $serial = ($runningEmulators[0] -split '\s+')[0]
        $avd = & $adb -s $serial emu avd name | Where-Object { $_.Trim() -and $_.Trim() -ne 'OK' } | Select-Object -First 1
        if ($LASTEXITCODE -ne 0 -or !$avd) { throw 'Could not identify the running emulator AVD.' }
        $avd = $avd.Trim()
        & $adb -s $serial emu kill | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'Could not shut down the emulator.' }
        for ($attempt = 0; $attempt -lt 30; $attempt++) {
            if (!(& $adb devices | Where-Object { $_ -match "^$serial\s" })) { break }
            Start-Sleep -Seconds 1
        }
        if (& $adb devices | Where-Object { $_ -match "^$serial\s" }) { throw 'The emulator did not shut down.' }
    }
    if (($avd -or !$connected.Count) -and (Test-Path $emulator)) {
        if (!$avd) { $avd = & $emulator -list-avds | Where-Object { $_.Trim() } | Select-Object -First 1 }
        if ($avd) {
            $previousErrorAction = $ErrorActionPreference
            try {
                $ErrorActionPreference = 'Continue'
                $cameraLines = @(& $emulator -avd $avd -webcam-list 2>&1 | ForEach-Object { [string]$_ })
            } finally {
                $ErrorActionPreference = $previousErrorAction
            }
            $windowsCameras = @()
            if (Get-Command Get-PnpDevice -ErrorAction SilentlyContinue) {
                $windowsCameras = @(Get-PnpDevice -PresentOnly -ErrorAction SilentlyContinue | Where-Object {
                    $_.Class -in @('Camera', 'Image') -or $_.FriendlyName -match 'iriun'
                })
            }
            $camera = Select-EmulatorCamera -Listing $cameraLines -WindowsCameras $windowsCameras -Override $CameraOverride
            $arguments = @('-avd', ('"' + $avd + '"'), '-no-snapshot-load')
            if ($camera) {
                Write-Host "Rear camera: $($camera.Id) ($($camera.Description))" -ForegroundColor Green
                $arguments += @('-camera-back', $camera.Id, '-camera-front', 'none')
            } else {
                Write-Host 'No usable host webcam was reported. Check Windows camera access, then rerun with -RestartEmulator. You can choose an image in the app.' -ForegroundColor Yellow
                $arguments += @('-camera-back', 'none', '-camera-front', 'none')
            }
            Write-Host "Starting Android emulator '$avd'..."
            $emulatorProcess = Start-Process -FilePath $emulator -ArgumentList $arguments -PassThru
            $connected = @()
            for ($attempt = 0; $attempt -lt 90; $attempt++) {
                if ($emulatorProcess.HasExited) { break }
                $connected = @(& $adb devices | Select-Object -Skip 1 | Where-Object { $_ -match '^emulator-\d+\s+device$' })
                if ($connected.Count) {
                    $serial = ($connected[0] -split '\s+')[0]
                    if ((& $adb -s $serial shell getprop sys.boot_completed) -eq '1') { break }
                }
                Start-Sleep -Seconds 2
            }
        }
    } elseif ($runningEmulators.Count) {
        Write-Host 'Reusing the running emulator. Run run-app.cmd -RestartEmulator to apply webcam selection.' -ForegroundColor Yellow
    }
    if ($connected.Count) { $deviceSerial = ($connected[0] -split '\s+')[0] }
}

if (!$env:JAVA_HOME) {
    Write-Host 'Java 17 was not found; Android build skipped. Install JDK 17 and rerun.' -ForegroundColor Red
} elseif (!$sdk) {
    Write-Host 'Android build skipped because a complete Android SDK was not found.' -ForegroundColor Red
} else {
    Write-Host "Using Java: $env:JAVA_HOME" -ForegroundColor Green
    Write-Host 'Building the Android debug app...'
    Push-Location (Join-Path $root 'frontend/android/android')
    try {
        & .\gradlew.bat assembleDebug --console=plain
        $gradleExit = $LASTEXITCODE
    } finally { Pop-Location }
    if ($gradleExit -ne 0) {
        Write-Host 'Android build failed. Check JDK/Android SDK setup and Gradle output above.' -ForegroundColor Red
    } elseif ($deviceSerial) {
        $apkReady = Test-Path $apk
        & $adb -s $deviceSerial reverse tcp:8081 tcp:8081 | Out-Null
        & $adb -s $deviceSerial install -r $apk
        if ($LASTEXITCODE -eq 0) {
            & $adb -s $deviceSerial shell am start -n 'org.techphantoms.dose/.MainActivity' | Out-Null
            Write-Host "Android app installed and launched on $deviceSerial." -ForegroundColor Green
        } else { Write-Host "APK built, but installation failed. APK: $apk" -ForegroundColor Yellow }
    } else {
        $apkReady = Test-Path $apk
        Write-Host 'No Android emulator or USB device is available. Android APK built, but cannot be launched yet.' -ForegroundColor Yellow
        Write-Host 'Install Android Emulator in Android Studio, create/start a virtual device, then rerun this launcher.' -ForegroundColor Yellow
    }
}

Write-Host ''
Write-Host 'Local services' -ForegroundColor Cyan
Write-Host '  Web dashboard: http://127.0.0.1:8766/#counter'
Write-Host '  Web walkthrough: http://127.0.0.1:8766/'
Write-Host '  FastAPI backend: http://127.0.0.1:8766 (API routes under /api)'
Write-Host '  Expo Metro bundler: http://127.0.0.1:8081'
Write-Host '  Android adb: 127.0.0.1:5037'
Write-Host "  Logs: $logsDir"
if ($apkReady) { Write-Host "  Android debug APK: $apk" }
Write-Host ''
Write-Host 'The web dashboard and API share port 8766. Metro and backend logs are saved under .private/logs.'
