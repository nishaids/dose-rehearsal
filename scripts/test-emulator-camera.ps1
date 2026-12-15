$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'emulator-camera.ps1')

function Assert-Camera($Expected, $Actual, $Case) {
    if ($Expected -ne $Actual.Id) { throw "$Case failed: expected '$Expected', got '$($Actual.Id)'." }
    Write-Host "PASS $Case"
}

$builtIn = "Camera 'webcam0' is connected to device 'Integrated HD Camera' on channel 0"
$iriun = "Camera 'webcam3' is connected to device 'Iriun Webcam' on channel 3"
$virtual = "Camera 'webcam1' is connected to device 'OBS Virtual Camera' on channel 1"

Assert-Camera 'webcam3' (Select-EmulatorCamera -Listing @($builtIn, $iriun, $virtual)) 'Iriun takes priority'
Assert-Camera 'webcam0' (Select-EmulatorCamera -Listing @($virtual, $builtIn)) 'built-in camera fallback'
Assert-Camera 'webcam0' (Select-EmulatorCamera -Listing @($iriun, $builtIn) -Override 'webcam0') 'manual override'
Assert-Camera $null (Select-EmulatorCamera -Listing @('no webcams')) 'no webcams'
Assert-Camera $null (Select-EmulatorCamera -Listing @($virtual)) 'unrelated virtual source excluded'

$opaque = "Camera 'webcam7' is connected to device '\\?\root#media#0001#{guid}' on channel 7"
$windows = [pscustomobject]@{ InstanceId = 'ROOT\MEDIA\0001'; FriendlyName = 'Iriun Webcam' }
Assert-Camera 'webcam7' (Select-EmulatorCamera -Listing @($builtIn, $opaque) -WindowsCameras @($windows)) 'Windows device path resolves Iriun'
