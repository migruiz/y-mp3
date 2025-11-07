# YouTube to MP3 Converter

A Next.js application that allows you to convert YouTube playlist videos to MP3 files using yt-dlp.

## Features

- 🎵 Extract all videos from a YouTube playlist
- 📥 Download videos as MP3 files with high quality
- 🐳 Single Docker container deployment
- 🚀 Built with Next.js 16 and yt-dlp

## Quick Start with Docker

### Build the Docker image:

```bash
docker build -t y-mp3 .
```

### Run the container:

```bash
docker run -p 3000:3000 y-mp3
```

### Access the application:

Open your browser and navigate to `http://localhost:3000`

## Usage

1. Copy a YouTube playlist URL (e.g., `https://www.youtube.com/playlist?list=...`)
2. Paste it into the input field
3. Click "Extract Videos" to fetch all videos from the playlist
4. Click "Download MP3" on any video to convert and download it

## Tech Stack

- **Frontend**: Next.js 16, React 19, TailwindCSS 4
- **Backend**: Node.js 22, Python 3.12
- **Converter**: yt-dlp (with ffmpeg)
- **Deployment**: Docker (single container)

## Docker Details

The Dockerfile uses:
- **Base Image**: Python 3.12 slim
- **Node.js**: Version 22
- **Tools**: yt-dlp, ffmpeg
- **Port**: 3000

## Development

To run locally without Docker:

1. Install dependencies:
```bash
npm install
```

2. Make sure Python 3 and yt-dlp are installed:
```bash
pip install yt-dlp
```

3. Install ffmpeg on your system

4. Run the development server:
```bash
npm run dev
```

## Notes

- Downloads are processed server-side and streamed to the client
- Temporary files are stored in `/tmp` and cleaned up after download
- The application requires ffmpeg for audio conversion
- Make sure you have sufficient disk space for temporary file storage

## License

MIT
