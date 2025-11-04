# YouTube to MP3 Converter - Setup Guide

## Prerequisites

- Docker installed on your system
- Internet connection (for building the image and downloading videos)

## Building the Docker Image

### On Windows (PowerShell):
```powershell
.\build.ps1
```

### On Linux/Mac:
```bash
chmod +x build.sh
./build.sh
```

### Manual Build:
```bash
docker build -t y-mp3:latest .
```

## Running the Application

### Basic Run:
```bash
docker run -p 3000:3000 y-mp3:latest
```

### Detached Mode (Background):
```bash
docker run -d -p 3000:3000 --name y-mp3-app y-mp3:latest
```

### With Volume for Logs:
```bash
docker run -d -p 3000:3000 -v $(pwd)/logs:/app/logs --name y-mp3-app y-mp3:latest
```

## Managing the Container

### Stop the container:
```bash
docker stop y-mp3-app
```

### Start the container:
```bash
docker start y-mp3-app
```

### Remove the container:
```bash
docker rm -f y-mp3-app
```

### View logs:
```bash
docker logs y-mp3-app
```

### Follow logs in real-time:
```bash
docker logs -f y-mp3-app
```

## Accessing the Application

Once the container is running, open your browser and navigate to:
```
http://localhost:3000
```

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, you can map to a different port:
```bash
docker run -p 8080:3000 y-mp3:latest
```
Then access at `http://localhost:8080`

### Container Won't Start
Check the logs:
```bash
docker logs y-mp3-app
```

### Out of Disk Space
The application downloads videos temporarily to `/tmp`. Make sure you have sufficient disk space available.

### yt-dlp Errors
If you encounter errors downloading videos:
1. The video might be private or restricted
2. The playlist URL might be invalid
3. YouTube might have rate-limited your IP
4. The video format might not be supported

## Docker Image Details

- **Base Image**: python:3.12-slim
- **Node.js Version**: 22.x
- **Python Version**: 3.12
- **Key Tools**: yt-dlp, ffmpeg
- **Working Directory**: /app
- **Exposed Port**: 3000

## Performance Considerations

- Building the image takes 5-10 minutes depending on your internet connection
- Each MP3 conversion takes 10-60 seconds depending on video length
- Temporary files are automatically cleaned up after download
- The container uses streaming for downloads to minimize memory usage

## Security Notes

- This application downloads content from YouTube - ensure you comply with YouTube's Terms of Service
- The application does not store any user data
- Downloaded files are temporary and deleted after transfer
- Consider running behind a reverse proxy (nginx) for production use

## Production Deployment

For production deployment, consider:

1. **Using a reverse proxy**:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

2. **Adding resource limits**:
```bash
docker run -d \
  -p 3000:3000 \
  --memory="2g" \
  --cpus="2" \
  --name y-mp3-app \
  y-mp3:latest
```

3. **Using Docker Compose** (even though not required):
```yaml
version: '3.8'
services:
  y-mp3:
    build: .
    ports:
      - "3000:3000"
    restart: unless-stopped
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
```

## Support

For issues or questions, check:
- yt-dlp documentation: https://github.com/yt-dlp/yt-dlp
- Next.js documentation: https://nextjs.org/docs
