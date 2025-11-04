# 🚀 Quick Start Guide

## For the Impatient

### x86_64/AMD64 (Linux/Mac/PC)
```bash
# Build
docker build -t y-mp3 .

# Run
docker run -p 3000:3000 y-mp3

# Open
# http://localhost:3000
```

### Raspberry Pi (ARMv7)
```bash
# Build (takes 20-30 minutes!)
docker build -f Dockerfile.pi -t y-mp3:pi .

# Run
docker run -p 3000:3000 y-mp3:pi

# Open
# http://localhost:3000
```

Done! 🎉

## What You Get

A web interface where you:
1. Paste a YouTube playlist URL
2. See all videos from that playlist
3. Click to download any video as MP3

## Example Usage

1. **Go to YouTube** and copy a playlist URL like:
   ```
   https://www.youtube.com/playlist?list=PLxxxxxxxxxxxxxx
   ```

2. **Open your browser** to `http://localhost:3000`

3. **Paste the URL** in the input field

4. **Click "Extract Videos"** to see all videos

5. **Click "Download MP3"** on any video you want

## That's It!

No Python virtual environments.
No Node version managers.
No complex setup.
Just Docker and done.

## Stop the Container

```bash
# Find the container
docker ps

# Stop it
docker stop <container-id>
```

## Need Help?

- **Raspberry Pi?** See [RASPBERRY_PI.md](RASPBERRY_PI.md) for detailed Pi setup
- **Architecture info?** See [ARCHITECTURE.md](ARCHITECTURE.md) for platform comparison
- **Full docs?** See [README.md](README.md) for complete documentation
- **Detailed setup?** See [SETUP.md](SETUP.md) for step-by-step instructions
- **Technical details?** See [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) for architecture
