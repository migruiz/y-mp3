# 🏗️ Architecture Comparison

## Quick Reference

| Feature | x86_64/AMD64 | Raspberry Pi ARMv7 |
|---------|--------------|---------------------|
| **Dockerfile** | `Dockerfile` | `Dockerfile.pi` |
| **Build Command** | `./build.sh` | `./build.sh pi` |
| **Image Tag** | `y-mp3:latest` | `y-mp3:pi` |
| **Container Name** | `y-mp3-app` | `y-mp3-pi` |
| **yt-dlp Source** | pip install | Binary download |
| **ffmpeg Source** | apt package | Static binary |
| **Build Time** | 5-10 minutes | 20-30 minutes |
| **Conversion Speed** | Very Fast | Moderate |
| **Recommended RAM** | 1GB+ | 2GB+ |

## Build Commands

### x86_64/AMD64
```bash
# Bash
./build.sh

# PowerShell
.\build.ps1

# Docker directly
docker build -t y-mp3:latest .
```

### Raspberry Pi
```bash
# Bash
./build.sh pi

# PowerShell
.\build.ps1 -Architecture pi

# Docker directly
docker build -f Dockerfile.pi -t y-mp3:pi .
```

## Run Commands

### x86_64/AMD64
```bash
# Basic
docker run -p 3000:3000 y-mp3:latest

# Detached with auto-restart
docker run -d -p 3000:3000 --name y-mp3-app --restart unless-stopped y-mp3:latest
```

### Raspberry Pi
```bash
# Basic
docker run -p 3000:3000 y-mp3:pi

# Detached with auto-restart and resource limits
docker run -d -p 3000:3000 \
  --name y-mp3-pi \
  --restart unless-stopped \
  --memory="1g" \
  --cpus="2" \
  y-mp3:pi
```

## Binary Sources

### Raspberry Pi ARMv7

**yt-dlp:**
- URL: https://github.com/yt-dlp/yt-dlp/releases/download/2025.05.22/yt-dlp_linux_armv7l
- Version: 2025.05.22
- Architecture: ARMv7l

**ffmpeg:**
- URL: https://johnvansickle.com/ffmpeg/builds/ffmpeg-git-armhf-static.tar.xz
- Type: Static build (armhf)
- Architecture: ARMv7/ARM hard float

### x86_64/AMD64

**yt-dlp:**
- Installed via pip from PyPI
- Always latest stable version

**ffmpeg:**
- Installed via apt from Debian repositories
- Version from Debian stable

## Updating Binaries

### Update yt-dlp (Raspberry Pi)

1. Check latest version: https://github.com/yt-dlp/yt-dlp/releases
2. Update URL in `Dockerfile.pi`:
   ```dockerfile
   RUN wget -q https://github.com/yt-dlp/yt-dlp/releases/download/YYYY.MM.DD/yt-dlp_linux_armv7l -O /usr/local/bin/yt-dlp
   ```
3. Rebuild image

### Update ffmpeg (Raspberry Pi)

1. Check latest build: https://johnvansickle.com/ffmpeg/
2. URL in `Dockerfile.pi` should work (latest build)
3. Rebuild image if needed

### Update yt-dlp/ffmpeg (x86_64)

```bash
# Update during build (always gets latest)
docker build --no-cache -t y-mp3:latest .

# Or update in running container
docker exec y-mp3-app pip install --upgrade yt-dlp
docker exec y-mp3-app apt-get update && apt-get upgrade ffmpeg
```

## Performance Comparison

### Playlist Extraction (20 videos)
- **x86_64**: 1-2 seconds
- **Pi 4**: 2-3 seconds
- **Pi 3**: 3-5 seconds

### MP3 Conversion (4-minute video)
- **x86_64**: 5-15 seconds
- **Pi 4**: 20-30 seconds
- **Pi 3**: 45-60 seconds

### Memory Usage
- **x86_64**: 200-400MB
- **Pi 4**: 300-600MB
- **Pi 3**: 300-700MB

### Concurrent Downloads
- **x86_64**: 4-6 recommended
- **Pi 4**: 2-3 possible
- **Pi 3**: 1-2 recommended

## When to Use Which

### Use x86_64/AMD64 when:
- ✅ Running on cloud servers (AWS, DigitalOcean, etc.)
- ✅ Running on desktop/laptop Linux
- ✅ Need fast conversion times
- ✅ Want to handle multiple concurrent downloads
- ✅ Have x86_64 architecture

### Use Raspberry Pi when:
- ✅ Running on Raspberry Pi hardware
- ✅ Want low power consumption
- ✅ Need compact form factor
- ✅ Building home server
- ✅ Learning/hobby projects
- ✅ Have ARM architecture

## Troubleshooting by Architecture

### x86_64 Issues

**Build fails:**
- Check Docker is running
- Check internet connection
- Try `docker build --no-cache`

**Container crashes:**
- Check logs: `docker logs y-mp3-app`
- Check memory: `docker stats`
- Try increasing limits

### Raspberry Pi Issues

**Build takes forever:**
- Normal! 20-30 minutes expected
- Consider cross-compilation
- Ensure good SD card/SSD

**Slow conversions:**
- Normal for Pi hardware
- Add cooling (heatsink/fan)
- Don't download multiple simultaneously
- Consider Pi 4 over Pi 3

**Out of memory:**
- Increase swap space
- Use Pi 4 with 4GB+ RAM
- Limit concurrent downloads
- Add `--memory="1g"` limit

## Cross-Platform Notes

### Can't run x86_64 on Pi
❌ The standard `Dockerfile` won't work on Raspberry Pi
✅ Must use `Dockerfile.pi` on ARM hardware

### Can't run Pi image on x86_64
❌ The `Dockerfile.pi` won't work on x86_64
✅ Must use standard `Dockerfile` on x86_64

### Multi-architecture builds
For advanced users, you can use Docker buildx:
```bash
docker buildx build --platform linux/amd64,linux/arm/v7 -t y-mp3:multi .
```

But this requires a multi-arch Dockerfile (not included).

## Quick Commands Reference

```bash
# Build for your current architecture
./build.sh              # Auto-detect (defaults to amd64)
./build.sh pi           # Force Raspberry Pi build

# Check what's running
docker ps

# View logs
docker logs -f y-mp3-app        # x86_64
docker logs -f y-mp3-pi         # Raspberry Pi

# Stop
docker stop y-mp3-app           # x86_64
docker stop y-mp3-pi            # Raspberry Pi

# Remove
docker rm y-mp3-app             # x86_64
docker rm y-mp3-pi              # Raspberry Pi

# Cleanup images
docker image rm y-mp3:latest    # x86_64
docker image rm y-mp3:pi        # Raspberry Pi
```

## Documentation

- **[README.md](README.md)** - Main documentation
- **[RASPBERRY_PI.md](RASPBERRY_PI.md)** - Detailed Raspberry Pi guide
- **[SETUP.md](SETUP.md)** - General setup instructions
- **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)** - Technical architecture
- **[QUICKSTART.md](QUICKSTART.md)** - Get started fast

Choose the right architecture and happy converting! 🎵
