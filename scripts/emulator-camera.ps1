function Select-EmulatorCamera {
    param(
        [string[]]$Listing,
        [object[]]$WindowsCameras = @(),
        [string]$Override
    )

    $cameras = foreach ($line in $Listing) {
        if ($line -notmatch "^\s*Camera\s+['""]?(webcam\d+)['""]?(?=\s|:|$)") { continue }
        $id = $Matches[1]
        $devicePath = $line.Replace('#', '\')
        $names = foreach ($device in $WindowsCameras) {
            if ($device.InstanceId -and $devicePath.IndexOf($device.InstanceId, [StringComparison]::OrdinalIgnoreCase) -ge 0) {
                $device.FriendlyName
            }
        }
        $description = (@($line) + @($names)) -join ' '
        [pscustomobject]@{ Id = $id; Description = $description }
    }
    $cameras = @($cameras | Sort-Object { [int]($_.Id -replace '^webcam', '') } -Unique)
    if ($Override) {
        $selected = $cameras | Where-Object { $_.Id -eq $Override } | Select-Object -First 1
        if (!$selected) { throw "Camera $Override was not found. Check the emulator's -webcam-list output." }
        return $selected
    }
    $selected = $cameras | Where-Object { $_.Description -match '\biriun\b' } | Select-Object -First 1
    if (!$selected) {
        $selected = $cameras | Where-Object { $_.Description -match 'integrated|built[ -]?in|internal|laptop|facetime|usb2\.0.*camera' } | Select-Object -First 1
    }
    if (!$selected) {
        $selected = $cameras | Where-Object { $_.Description -notmatch 'virtual|\bobs\b|manycam|droidcam' } | Select-Object -First 1
    }
    return $selected
}
