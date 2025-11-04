# 🔨 Build Scripts Usage

## Available Build Scripts

### PowerShell (Windows)
```powershell
# Build for x86_64/AMD64 (default)
.\build.ps1

# Build for Raspberry Pi
.\build.ps1 -Architecture pi
```

### Bash (Linux/Mac)
```bash
# Make executable (first time only)
chmod +x build.sh

# Build for x86_64/AMD64 (default)
./build.sh

# Build for Raspberry Pi
./build.sh pi
```

## Build Script Features

✅ Automatically selects correct Dockerfile
✅ Tags images appropriately
✅ Provides run instructions after build
✅ Shows estimated build times
✅ Error handling with exit codes

## Manual Docker Commands

### x86_64/AMD64

```bash
# Basic build
docker build -t y-mp3:latest .

# No-cache build (force fresh)
docker build --no-cache -t y-mp3:latest .

# With custom tag
docker build -t y-mp3:v1.0 .

# View build progress
docker build --progress=plain -t y-mp3:latest .
```

### Raspberry Pi

```bash
# Basic build
docker build -f Dockerfile.pi -t y-mp3:pi .

# No-cache build
docker build --no-cache -f Dockerfile.pi -t y-mp3:pi .

# With custom tag
docker build -f Dockerfile.pi -t y-mp3:pi-v1.0 .

# View build progress
docker build --progress=plain -f Dockerfile.pi -t y-mp3:pi .
```

## Build Options

### Reduce Build Output
```bash
docker build -q -t y-mp3:latest .
```

### Build with Specific Memory Limit
```bash
docker build --memory=2g -t y-mp3:latest .
```

### Save Build Cache
```bash
# Build with cache export
docker build --cache-to=type=local,dest=/tmp/cache -t y-mp3:latest .

# Build with cache import
docker build --cache-from=type=local,src=/tmp/cache -t y-mp3:latest .
```

## Optimization Tips

### 1. Speed Up Rebuilds
The Dockerfiles are optimized with layer caching:
- System packages are installed first
- Dependencies are copied before source code
- Build happens after all dependencies

To maximize cache usage:
- Don't modify Dockerfile unless necessary
- Don't change package.json unless adding dependencies

### 2. Reduce Image Size
Already optimized:
- ✅ Using slim base images
- ✅ Cleaning apt cache
- ✅ Single RUN commands where possible
- ✅ Multi-stage not needed (single runtime)

### 3. Faster Pi Builds

**Option A: Cross-compile on PC**
```bash
docker buildx create --use
docker buildx build \
  --platform linux/arm/v7 \
  -f Dockerfile.pi \
  -t y-mp3:pi \
  --load \
  .
```

**Option B: Build on PC, transfer to Pi**
```bash
# On PC: Build and save
docker buildx build \
  --platform linux/arm/v7 \
  -f Dockerfile.pi \
  -t y-mp3:pi \
  -o type=docker,dest=y-mp3-pi.tar \
  .

# Transfer to Pi (via scp, USB, etc.)
scp y-mp3-pi.tar pi@192.168.1.100:/home/pi/

# On Pi: Load image
docker load < y-mp3-pi.tar
```

**Option C: Pre-build Next.js on PC**
```bash
# On PC with Node.js installed
npm ci
npm run build

# Transfer .next folder to Pi
# Then build Docker image on Pi (will skip build step)
```

## Troubleshooting Builds

### Build Fails at npm ci
**Problem:** Network timeout or registry issues

**Solution:**
```bash
# Use different registry
docker build --build-arg NPM_REGISTRY=https://registry.npmmirror.com -t y-mp3:latest .
```

Or add to Dockerfile before `npm ci`:
```dockerfile
RUN npm config set registry https://registry.npmmirror.com
```

### Build Fails at yt-dlp Download (Pi)
**Problem:** GitHub release URL changed or network issue

**Solution:**
```bash
# Check latest release
curl -I https://github.com/yt-dlp/yt-dlp/releases/latest

# Update Dockerfile.pi with correct version
```

### Build Fails at ffmpeg Download (Pi)
**Problem:** johnvansickle.com unavailable

**Solution:**
Use alternative source in Dockerfile.pi:
```dockerfile
# Alternative: Install from apt (larger but more reliable)
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*
```

### Out of Disk Space
**Problem:** Docker images taking too much space

**Solution:**
```bash
# Clean up unused images
docker image prune -a

# Remove build cache
docker builder prune

# Check disk usage
docker system df
```

### Build Stops on Raspberry Pi
**Problem:** SD card corruption, overheating, or power issues

**Solution:**
- Check temperature: `vcgencmd measure_temp`
- Use quality power supply
- Monitor build: `docker build --progress=plain ...`
- Build during cooler hours
- Add cooling (fan/heatsink)

## Build Time Expectations

### x86_64 (Modern PC/Server)
| Step | Time |
|------|------|
| Base image | 30s |
| System packages | 1-2 min |
| Node.js install | 1-2 min |
| npm ci | 1-2 min |
| npm build | 1-2 min |
| **Total** | **5-10 min** |

### Raspberry Pi 4 (4GB)
| Step | Time |
|------|------|
| Base image | 1 min |
| System packages | 2-3 min |
| yt-dlp download | 30s |
| ffmpeg download | 1-2 min |
| Node.js install | 3-5 min |
| npm ci | 5-8 min |
| npm build | 8-12 min |
| **Total** | **20-30 min** |

### Raspberry Pi 3
| Step | Time |
|------|------|
| Base image | 1-2 min |
| System packages | 3-5 min |
| yt-dlp download | 1 min |
| ffmpeg download | 2-3 min |
| Node.js install | 5-8 min |
| npm ci | 8-12 min |
| npm build | 12-20 min |
| **Total** | **30-50 min** |

## CI/CD Integration

### GitHub Actions

```yaml
name: Build Docker Images

on:
  push:
    branches: [ main ]

jobs:
  build-amd64:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build AMD64 image
        run: docker build -t y-mp3:latest .
      - name: Push to registry
        run: docker push y-mp3:latest

  build-arm:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up QEMU
        uses: docker/setup-qemu-action@v2
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      - name: Build ARM image
        run: docker buildx build --platform linux/arm/v7 -f Dockerfile.pi -t y-mp3:pi .
```

### GitLab CI

```yaml
build:amd64:
  image: docker:latest
  services:
    - docker:dind
  script:
    - docker build -t y-mp3:latest .
    - docker push y-mp3:latest

build:arm:
  image: docker:latest
  services:
    - docker:dind
  script:
    - docker run --rm --privileged multiarch/qemu-user-static --reset -p yes
    - docker buildx build --platform linux/arm/v7 -f Dockerfile.pi -t y-mp3:pi .
```

## Image Registry

### Push to Docker Hub
```bash
# Tag for Docker Hub
docker tag y-mp3:latest username/y-mp3:latest
docker tag y-mp3:pi username/y-mp3:pi

# Login
docker login

# Push
docker push username/y-mp3:latest
docker push username/y-mp3:pi
```

### Push to GitHub Container Registry
```bash
# Tag for GHCR
docker tag y-mp3:latest ghcr.io/username/y-mp3:latest
docker tag y-mp3:pi ghcr.io/username/y-mp3:pi

# Login
echo $GITHUB_TOKEN | docker login ghcr.io -u username --password-stdin

# Push
docker push ghcr.io/username/y-mp3:latest
docker push ghcr.io/username/y-mp3:pi
```

## Quick Reference

```bash
# Build scripts
./build.sh              # x86_64 (Linux/Mac)
./build.sh pi           # Raspberry Pi (Linux/Mac)
.\build.ps1             # x86_64 (Windows)
.\build.ps1 -Architecture pi  # Raspberry Pi (Windows)

# Manual builds
docker build -t y-mp3:latest .                    # x86_64
docker build -f Dockerfile.pi -t y-mp3:pi .       # Pi

# Run after build
docker run -p 3000:3000 y-mp3:latest             # x86_64
docker run -p 3000:3000 y-mp3:pi                 # Pi

# View images
docker images | grep y-mp3

# Remove images
docker rmi y-mp3:latest
docker rmi y-mp3:pi
```

Happy building! 🏗️
