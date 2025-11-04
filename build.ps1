# Build and run the Docker container (PowerShell)
# Supports both x86_64 and Raspberry Pi (ARMv7) builds

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("amd64", "pi", "arm")]
    [string]$Architecture = "amd64"
)

if ($Architecture -eq "pi" -or $Architecture -eq "arm") {
    Write-Host "Building Docker image for Raspberry Pi (ARMv7)..." -ForegroundColor Green
    docker build -f Dockerfile.pi -t y-mp3:pi .
    $imageName = "y-mp3:pi"
    $containerName = "y-mp3-pi"
} else {
    Write-Host "Building Docker image for x86_64/AMD64..." -ForegroundColor Green
    docker build -t y-mp3:latest .
    $imageName = "y-mp3:latest"
    $containerName = "y-mp3-app"
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nBuild successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Image built: $imageName" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "To run the container, use:" -ForegroundColor Yellow
    Write-Host "  docker run -p 3000:3000 $imageName" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Or run it in detached mode:" -ForegroundColor Yellow
    Write-Host "  docker run -d -p 3000:3000 --name $containerName $imageName" -ForegroundColor Cyan
    Write-Host ""
    if ($Architecture -eq "pi" -or $Architecture -eq "arm") {
        Write-Host "Note: This image is built for ARM/Raspberry Pi" -ForegroundColor Yellow
        Write-Host "Build time on Raspberry Pi can take 20-30 minutes" -ForegroundColor Yellow
    }
} else {
    Write-Host "`nBuild failed!" -ForegroundColor Red
    exit 1
}
