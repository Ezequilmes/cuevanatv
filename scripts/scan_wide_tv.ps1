$ip = "192.168.0.227"
Write-Host "Buscando puerto ADB Inalámbrico dinámico en $ip ..." -ForegroundColor Cyan

# Rango común de puertos dinámicos de Android 11/12/13 (30000 - 45000)
$ports = 30000..45000

$found = $false
foreach ($p in $ports) {
    if ($p % 2500 -eq 0) { Write-Host "Escaneando cerca de puerto $p ..." -ForegroundColor Gray }
    $c = New-Object System.Net.Sockets.TcpClient
    try {
        $async = $c.BeginConnect($ip, $p, $null, $null)
        if ($async.AsyncWaitHandle.WaitOne(35, $false) -and $c.Connected) {
            Write-Host "===> ¡PUERTO ABIERTO ENCONTRADO!: $p" -ForegroundColor Green
            $found = $true
            break
        }
    } catch {} finally { $c.Close() }
}

if (-not $found) {
    Write-Host "No se encontraron puertos abiertos en el rango 30000-45000." -ForegroundColor Yellow
}
