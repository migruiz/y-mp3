# Build and run the Docker container (PowerShell)

Write-Host "Building Docker image..." -ForegroundColor Green
docker build -t y-mp3:latest .

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nBuild successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "To run the container, use:" -ForegroundColor Yellow
    Write-Host "  docker run -p 3000:3000 y-mp3:latest" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Or run it in detached mode:" -ForegroundColor Yellow
    Write-Host "  docker run -d -p 3000:3000 --name y-mp3-app y-mp3:latest" -ForegroundColor Cyan
} else {
    Write-Host "`nBuild failed!" -ForegroundColor Red
    exit 1
}
