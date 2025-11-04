import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export const dynamic = 'force-dynamic';

interface VideoInfo {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  duration: string;
}

export async function POST(request: NextRequest) {
  try {
    const { playlistUrl } = await request.json();

    if (!playlistUrl) {
      return NextResponse.json(
        { error: 'Playlist URL is required' },
        { status: 400 }
      );
    }

    // Validate YouTube playlist URL
    const isValidPlaylist = playlistUrl.includes('youtube.com') && 
                           (playlistUrl.includes('playlist?list=') || playlistUrl.includes('&list='));
    
    if (!isValidPlaylist) {
      return NextResponse.json(
        { error: 'Invalid YouTube playlist URL' },
        { status: 400 }
      );
    }

    // Extract playlist information using yt-dlp
    const command = `yt-dlp --flat-playlist --dump-json "${playlistUrl}"`;
    
    const { stdout, stderr } = await execAsync(command, {
      maxBuffer: 10 * 1024 * 1024, // 10MB buffer
    });

    if (stderr && !stdout) {
      console.error('yt-dlp error:', stderr);
      return NextResponse.json(
        { error: 'Failed to fetch playlist information' },
        { status: 500 }
      );
    }

    // Parse JSON output (each line is a separate JSON object)
    const videos: VideoInfo[] = stdout
      .trim()
      .split('\n')
      .filter(line => line.trim())
      .map(line => {
        try {
          const data = JSON.parse(line);
          return {
            id: data.id || '',
            title: data.title || 'Unknown Title',
            url: data.url || `https://www.youtube.com/watch?v=${data.id}`,
            thumbnail: data.thumbnail || data.thumbnails?.[0]?.url || '',
            duration: data.duration_string || 'Unknown',
          };
        } catch (e) {
          console.error('Failed to parse video data:', e);
          return null;
        }
      })
      .filter((video): video is VideoInfo => video !== null);

    return NextResponse.json({
      success: true,
      videos,
      count: videos.length,
    });

  } catch (error) {
    console.error('Error processing playlist:', error);
    return NextResponse.json(
      { error: 'Failed to process playlist URL' },
      { status: 500 }
    );
  }
}
