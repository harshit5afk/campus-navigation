$projectRoot = Split-Path -Parent $PSScriptRoot
$backendPath = Join-Path $projectRoot 'backend'
$frontendPath = Join-Path $projectRoot 'frontend'
$mavenPath = 'C:\Users\harshit vishwakarma\.maven\maven-3.9.16\bin\mvn.cmd'
if (-not (Test-Path $mavenPath)) {
    $mavenPath = Join-Path $backendPath 'mvnw.cmd'
}
$javaHome = 'C:\tools'

if (-not (Test-Path (Join-Path $javaHome 'bin\java.exe'))) {
    throw "Java was not found at $javaHome"
}

$env:JAVA_HOME = $javaHome
$env:Path = "$javaHome\bin;$env:Path"

if (-not (Test-Path $mavenPath)) {
    throw "Maven was not found at $mavenPath"
}

$dbUsername = if ($env:DB_USERNAME) { $env:DB_USERNAME } else { 'root' }
$dbPassword = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { 'senpai004' }
$adminKey = if ($env:ADMIN_KEY) { $env:ADMIN_KEY } else { 'campus@admin123' }
$backendCommand = "`$env:JAVA_HOME='$javaHome'; `$env:DB_USERNAME='$dbUsername'; `$env:DB_PASSWORD='$dbPassword'; `$env:ADMIN_KEY='$adminKey'; & '$mavenPath' clean spring-boot:run"
$frontendCommand = 'python -m http.server 5500'

$backendProcess = $null
$backendListening = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue
if ($backendListening) {
    Write-Host 'Backend already running on http://localhost:8080; skipping duplicate startup.'
} else {
    $backendProcess = Start-Process powershell.exe -ArgumentList @('-NoExit', '-Command', $backendCommand) -WorkingDirectory $backendPath -PassThru
}
$frontendProcess = Start-Process powershell.exe -ArgumentList @('-NoExit', '-Command', $frontendCommand) -WorkingDirectory $frontendPath -PassThru

Write-Host 'Backend:  http://localhost:8080'
Write-Host 'Frontend: http://localhost:5500'
Write-Host 'Close this window to stop both services.'

$frontendReady = $false
for ($attempt = 0; $attempt -lt 100 -and -not $frontendReady; $attempt++) {
    try {
        Invoke-WebRequest -Uri 'http://localhost:5500' -UseBasicParsing -TimeoutSec 1 | Out-Null
        $frontendReady = $true
    } catch {
    }
}
if ($frontendReady) {
    Start-Process -FilePath 'explorer.exe' -ArgumentList 'http://localhost:5500'
} else {
    Write-Warning 'Frontend did not respond on http://localhost:5500.'
}

try {
    $processIds = @($frontendProcess.Id)
    if ($backendProcess) {
        $processIds += $backendProcess.Id
    }
    Wait-Process -Id $processIds
}
finally {
    foreach ($process in @($backendProcess, $frontendProcess)) {
        if ($process -and -not $process.HasExited) {
            Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
        }
    }
}
