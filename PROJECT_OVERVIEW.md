# 🎵 YouTube to MP3 Converter - Project Overview

## ✨ What This Application Does

This is a full-stack web application that allows users to:
1. Paste a YouTube public playlist URL
2. Extract all video information from the playlist
3. Download any video from the playlist as an MP3 file

## 🏗️ Architecture

### Single Docker Container
- **Base**: Python 3.12 slim image
- **Runtime**: Node.js 22 installed on top of Python
- **Converter**: yt-dlp binary with ffmpeg

### Frontend (Next.js 16 + React 19)
- Modern, responsive UI built with TailwindCSS 4
- Real-time download progress feedback
- Client-side state management

### Backend (Next.js API Routes)
- `/api/playlist` - Extracts video information from playlist URLs
- `/api/download` - Converts and streams MP3 files
- `/api/health` - Health check endpoint for monitoring

## 📁 Project Structure

```
y-mp3/
├── app/
│   ├── api/
│   │   ├── playlist/
│   │   │   └── route.ts      # Playlist extraction endpoint
│   │   ├── download/
│   │   │   └── route.ts      # MP3 download endpoint
│   │   └── health/
│   │       └── route.ts      # Health check endpoint
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page with UI
├── public/                   # Static assets
├── .dockerignore            # Docker build exclusions
├── .env.example             # Environment variables template
├── Dockerfile               # Single container definition
├── build.ps1                # PowerShell build script
├── build.sh                 # Bash build script
├── next.config.ts           # Next.js configuration
├── package.json             # Node.js dependencies
├── README.md                # Main documentation
├── SETUP.md                 # Detailed setup instructions
└── tsconfig.json            # TypeScript configuration
```

## 🚀 Quick Start

### 1. Build the Docker Image
```bash
# Windows PowerShell
.\build.ps1

# Linux/Mac
chmod +x build.sh && ./build.sh

# Or manually
docker build -t y-mp3 .
```

### 2. Run the Container
```bash
docker run -p 3000:3000 y-mp3
```

### 3. Access the Application
Open browser: http://localhost:3000

## 🔧 How It Works

### Step 1: Playlist Extraction
```
User Input → /api/playlist → yt-dlp --flat-playlist → JSON Response
```
- User pastes YouTube playlist URL
- API calls `yt-dlp --flat-playlist --dump-json`
- Extracts: video ID, title, thumbnail, duration
- Returns array of video objects

### Step 2: MP3 Conversion
```
User Click → /api/download?videoId=XXX → yt-dlp -x → Stream MP3
```
- User clicks "Download MP3" button
- API calls `yt-dlp -x --audio-format mp3`
- Converts video to MP3 using ffmpeg
- Streams file to client
- Cleans up temporary file

## 🛠️ Technical Details

### Docker Image Layers
1. Python 3.12 base (OS + Python runtime)
2. System packages (curl, wget, ffmpeg)
3. Node.js 22 installation
4. yt-dlp installation via pip
5. Application dependencies (npm ci)
6. Application build (npm run build)

### API Route Configuration
- **Dynamic Routes**: Force dynamic rendering for real-time processing
- **Buffer Size**: 50MB max buffer for large playlists
- **File Handling**: Temporary files in `/tmp` with auto-cleanup
- **Error Handling**: Comprehensive try-catch with user-friendly messages

### Security Considerations
- No user data storage
- Temporary files only (auto-deleted)
- Input validation for URLs
- Process isolation in Docker
- Read-only file system compatible (except /tmp)

## 📊 Performance

### Build Time
- First build: ~5-10 minutes
- Cached builds: ~1-2 minutes

### Runtime
- Playlist extraction: 2-5 seconds
- MP3 conversion: 10-60 seconds per video
- Memory usage: ~200-500MB
- CPU usage: Varies with conversion

## 🔍 Monitoring

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Docker Health Status
```bash
docker ps
# Shows health status in STATUS column
```

### Container Logs
```bash
docker logs -f y-mp3-app
```

## 🐛 Troubleshooting

### Common Issues

**1. Port 3000 already in use**
```bash
docker run -p 8080:3000 y-mp3
```

**2. yt-dlp fails to download**
- Video might be private/restricted
- Rate limiting by YouTube
- Invalid URL format
- Network connectivity issues

**3. Out of memory**
```bash
docker run -p 3000:3000 --memory="2g" y-mp3
```

**4. Slow downloads**
- Server bandwidth limitation
- Video length/quality
- YouTube throttling

## 🔄 Updates

### Update yt-dlp in running container
```bash
docker exec y-mp3-app pip install --upgrade yt-dlp
```

### Rebuild with latest versions
```bash
docker build --no-cache -t y-mp3 .
```

## 📝 Development Notes

### Why Single Container?
- Simpler deployment
- Reduced complexity
- Lower resource overhead
- Easier to manage
- No network communication overhead

### Why Python Base + Node.js?
- yt-dlp requires Python
- Next.js requires Node.js
- Both needed in same container
- Python base is smaller
- Node.js easily installs on top

### Technology Choices
- **Next.js 16**: Latest version, App Router, API routes
- **React 19**: Latest features, better performance
- **TailwindCSS 4**: Modern styling, smaller bundle
- **TypeScript**: Type safety, better DX
- **yt-dlp**: Most reliable YouTube downloader
- **ffmpeg**: Industry standard audio conversion

## 🎯 Future Enhancements (Optional)

- [ ] Batch download all videos
- [ ] Quality selection (128kbps, 320kbps)
- [ ] Progress bars for downloads
- [ ] Queue system for multiple downloads
- [ ] Download history
- [ ] Single video URL support
- [ ] Format selection (M4A, OGG, etc.)
- [ ] Metadata preservation
- [ ] Cover art embedding

## 📄 License

MIT - Feel free to use and modify as needed.

## 🙏 Credits

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) - Video downloading
- [Next.js](https://nextjs.org) - Framework
- [FFmpeg](https://ffmpeg.org) - Audio conversion
- [TailwindCSS](https://tailwindcss.com) - Styling
