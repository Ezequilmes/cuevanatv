$ip = "192.168.0.227"
$ports = @(5555, 5554, 5556, 5557, 5037, 8008, 8009, 9000, 37233, 41235, 55555)

Write-Host "Escaneando puertos en $ip ..." -ForegroundColor Cyan
foreach ($p in $ports) {
    $c = New-Object System.Net.Sockets.TcpClient
    try {
        $async = $c.BeginConnect($ip, $p, $null, $null)
        $wait = $async.AsyncWaitHandle.WaitOne(200, $false)
        if ($wait -and $c.Connected) {
            Write-Host "--> PUERTO ABIERTO: $p" -ForegroundColor Green
        }
    } catch {} finally {
        $c.Close()
    }
}
Write-Host "Escaneo completado." -ForegroundColor Cyan
