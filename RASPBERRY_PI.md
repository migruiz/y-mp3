# 🥧 Raspberry Pi Deployment Guide

## Overview

This project includes a dedicated Dockerfile optimized for Raspberry Pi (ARMv7 architecture) with pre-built binaries for better performance.

## Supported Raspberry Pi Models

- ✅ Raspberry Pi 3 Model B/B+
- ✅ Raspberry Pi 4 Model B
- ✅ Raspberry Pi Zero 2 W
- ✅ Any Raspberry Pi with ARMv7 processor

## Prerequisites

1. **Raspberry Pi OS** (32-bit or 64-bit)
2. **Docker** installed on your Pi
3. **At least 2GB RAM** recommended
4. **At least 4GB free disk space**

## Installing Docker on Raspberry Pi

If you don't have Docker installed:

```bash
# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add your user to docker group
sudo usermod -aG docker $USER

# Reboot to apply changes
sudo reboot
```

After reboot, verify Docker installation:
```bash
docker --version
```

## Building for Raspberry Pi

### Method 1: Build on Raspberry Pi (Recommended)

On your Raspberry Pi, clone the repository and build:

```bash
# Clone the repository
git clone <your-repo-url>
cd y-mp3

# Build using the Pi-specific Dockerfile
./build.sh pi

# Or using PowerShell (if available)
# .\build.ps1 -Architecture pi
```

**Note:** Building on Raspberry Pi will take **20-30 minutes** depending on your model.

### Method 2: Cross-compile from x86_64 (Advanced)

If you want to build on your PC and deploy to Pi:

```bash
# Enable buildx
docker buildx create --use

# Build for ARM
docker buildx build \
  --platform linux/arm/v7 \
  -f Dockerfile.pi \
  -t y-mp3:pi \
  --load \
  .
```

## Running on Raspberry Pi

### Basic Run
```bash
docker run -p 3000:3000 y-mp3:pi
```

### Recommended Production Run
```bash
docker run -d \
  -p 3000:3000 \
  --name y-mp3-pi \
  --restart unless-stopped \
  --memory="1g" \
  --cpus="2" \
  y-mp3:pi
```

### With Volume for Persistence
```bash
docker run -d \
  -p 3000:3000 \
  --name y-mp3-pi \
  --restart unless-stopped \
  -v /home/pi/y-mp3-logs:/app/logs \
  y-mp3:pi
```

## Accessing the Application

1. **On the Pi itself:**
   - Open browser to `http://localhost:3000`

2. **From another device on your network:**
   - Find your Pi's IP address: `hostname -I`
   - Open browser to `http://<pi-ip-address>:3000`
   - Example: `http://192.168.1.100:3000`

## Performance Considerations

### Raspberry Pi 3
- MP3 conversion: 30-90 seconds per video
- Memory usage: 300-600MB
- Concurrent downloads: 1 recommended

### Raspberry Pi 4 (4GB+)
- MP3 conversion: 15-45 seconds per video
- Memory usage: 300-800MB
- Concurrent downloads: 2-3 possible

## Optimization Tips

### 1. Increase Swap Space
```bash
sudo dphys-swapfile swapoff
sudo nano /etc/dphys-swapfile
# Change CONF_SWAPSIZE=100 to CONF_SWAPSIZE=2048
sudo dphys-swapfile setup
sudo dphys-swapfile swapon
```

### 2. Overclock (Raspberry Pi 4)
Edit `/boot/config.txt`:
```bash
sudo nano /boot/config.txt
```

Add:
```
over_voltage=2
arm_freq=1750
```

**Warning:** Ensure proper cooling!

### 3. Use Quality Power Supply
- Raspberry Pi 3: 5V/2.5A minimum
- Raspberry Pi 4: 5V/3A minimum (USB-C)

### 4. Run from SSD Instead of SD Card
- Much faster I/O for downloads
- Longer lifespan than SD cards
- Boot from USB SSD for best performance

## Monitoring

### Check Container Status
```bash
docker ps
docker stats y-mp3-pi
```

### View Logs
```bash
docker logs -f y-mp3-pi
```

### Check Temperature
```bash
vcgencmd measure_temp
```

If temperature exceeds 80°C, consider:
- Adding heatsinks
- Adding a fan
- Reducing overclock

## Troubleshooting

### Build Takes Too Long
- **Normal:** 20-30 minutes on Pi 3, 15-20 minutes on Pi 4
- **Solution:** Be patient or use cross-compilation on PC

### Out of Memory During Build
```bash
# Increase swap space (see optimization tips above)
# Or build with limited parallelism
docker build -f Dockerfile.pi -t y-mp3:pi --build-arg JOBS=1 .
```

### Container Crashes
```bash
# Check logs
docker logs y-mp3-pi

# Check memory
free -h

# Increase container memory limit
docker run -d -p 3000:3000 --memory="1.5g" --name y-mp3-pi y-mp3:pi
```

### Slow Downloads
- **Normal:** Pi has limited CPU for ffmpeg conversion
- **Solutions:**
  - Use Pi 4 with 4GB+ RAM
  - Don't download multiple videos simultaneously
  - Ensure good cooling for sustained performance

### Network Issues
```bash
# Check if port 3000 is open
sudo netstat -tulpn | grep 3000

# Allow port in firewall
sudo ufw allow 3000
```

## Auto-Start on Boot

### Using Docker Restart Policy
```bash
docker run -d \
  -p 3000:3000 \
  --name y-mp3-pi \
  --restart unless-stopped \
  y-mp3:pi
```

### Using Systemd Service
Create `/etc/systemd/system/y-mp3.service`:

```ini
[Unit]
Description=YouTube to MP3 Converter
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/bin/docker start y-mp3-pi
ExecStop=/usr/bin/docker stop y-mp3-pi

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable y-mp3.service
sudo systemctl start y-mp3.service
```

## Remote Access

### Using Tailscale (Recommended)
```bash
# Install Tailscale on Pi
curl -fsSL https://tailscale.com/install.sh | sh

# Connect to your network
sudo tailscale up

# Access from anywhere: http://<pi-tailscale-ip>:3000
```

### Using ngrok
```bash
# Install ngrok
wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-arm.tgz
tar xvzf ngrok-v3-stable-linux-arm.tgz
sudo mv ngrok /usr/local/bin/

# Expose port 3000
ngrok http 3000
```

## Security Recommendations

1. **Change Default Pi Password**
   ```bash
   passwd
   ```

2. **Enable Firewall**
   ```bash
   sudo apt-get install ufw
   sudo ufw allow 22
   sudo ufw allow 3000
   sudo ufw enable
   ```

3. **Keep System Updated**
   ```bash
   sudo apt-get update
   sudo apt-get upgrade
   ```

4. **Use Reverse Proxy (nginx)**
   ```bash
   sudo apt-get install nginx
   ```

   Configure nginx as reverse proxy with rate limiting.

## Differences from x86_64 Version

| Feature | x86_64 | Raspberry Pi |
|---------|--------|--------------|
| yt-dlp | pip install | Pre-built binary |
| ffmpeg | apt package | Static binary |
| Build time | 5-10 min | 20-30 min |
| Conversion speed | Fast | Moderate |
| Memory usage | Similar | Similar |
| Docker image | Dockerfile | Dockerfile.pi |

## Updating

### Update Docker Image
```bash
# Stop container
docker stop y-mp3-pi

# Remove container
docker rm y-mp3-pi

# Rebuild image
./build.sh pi

# Start new container
docker run -d -p 3000:3000 --name y-mp3-pi --restart unless-stopped y-mp3:pi
```

### Update yt-dlp Binary
```bash
# Get latest version from https://github.com/yt-dlp/yt-dlp/releases
# Update URL in Dockerfile.pi
# Rebuild image
```

## Getting Help

- Check logs: `docker logs y-mp3-pi`
- Check temperature: `vcgencmd measure_temp`
- Check memory: `free -h`
- Check disk: `df -h`

## Performance Benchmarks

### Raspberry Pi 3B+
- Cold start: ~30 seconds
- Playlist extraction (20 videos): 3-5 seconds
- MP3 conversion (4-min song): 45-60 seconds
- Max concurrent: 1-2 downloads

### Raspberry Pi 4 (4GB)
- Cold start: ~20 seconds
- Playlist extraction (20 videos): 2-3 seconds
- MP3 conversion (4-min song): 20-30 seconds
- Max concurrent: 2-3 downloads

## Known Limitations

1. ⚠️ Building on Pi takes significant time
2. ⚠️ Limited concurrent downloads due to CPU
3. ⚠️ May thermal throttle without cooling
4. ⚠️ SD card may wear out with heavy use (use SSD)

## Recommended Setup

For best experience on Raspberry Pi:
- ✅ Raspberry Pi 4 (4GB or 8GB)
- ✅ Boot from USB SSD
- ✅ Active cooling (heatsink + fan)
- ✅ Quality power supply (5V/3A USB-C)
- ✅ Wired Ethernet connection
- ✅ Swap space increased to 2GB

Happy downloading! 🎵
