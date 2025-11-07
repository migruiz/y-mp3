# 🚀 Quick Start Guide

## For the Impatient

```bash
# Build
docker build -t y-mp3 .

# Run
docker run -p 3000:3000 y-mp3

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

- See `README.md` for full documentation
- See `SETUP.md` for detailed setup instructions
- See `PROJECT_OVERVIEW.md` for technical details
