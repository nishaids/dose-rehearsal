# Dot source only inside a launcher. Windows DPAPI is scoped to this user.
$providerFolder = Join-Path $env:LOCALAPPDATA 'DoseRehearsal'
$providerNames = @('ELEVENLABS','GEMINI','ADAPTION')
foreach ($service in $providerNames) {
    $name = $service + '_API_KEY'
    $path = Join-Path $providerFolder ($name + '.dpapi')
    if (![Environment]::GetEnvironmentVariable($name,'Process') -and (Test-Path -LiteralPath $path)) {
        try {
            $secure = ConvertTo-SecureString -String ([IO.File]::ReadAllText($path))
            [Environment]::SetEnvironmentVariable($name, ([Net.NetworkCredential]::new('', $secure)).Password, 'Process')
            $secure.Dispose()
        } catch { throw "Cannot unlock $service credential. Reconfigure with -Replace $service." }
    }
    # A paste from an environment file can include the assignment itself.
    # Only accept the matching provider's prefix and a single key token.
    $entry = [Environment]::GetEnvironmentVariable($name,'Process')
    if ($entry) {
        $wrapped = [regex]::Match($entry.Trim(), ('(?i)^' + [regex]::Escape($name) + '\s*=\s*([A-Za-z0-9_.-]+)$'))
        if ($wrapped.Success) {
            [Environment]::SetEnvironmentVariable($name,$wrapped.Groups[1].Value,'Process')
        }
    }
    $entry=$null
    $wrapped=$null
}
