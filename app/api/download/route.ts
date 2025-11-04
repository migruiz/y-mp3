import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { unlink } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { randomBytes } from 'crypto';

const execAsync = promisify(exec);

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const videoId = searchParams.get('videoId');

  if (!videoId) {
    return NextResponse.json(
      { error: 'Video ID is required' },
      { status: 400 }
    );
  }

  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const tempFileName = `${randomBytes(16).toString('hex')}.mp3`;
  const outputPath = path.join('/tmp', tempFileName);

  try {
    // Download and convert to MP3 using yt-dlp
    const command = `yt-dlp -x --audio-format mp3 --audio-quality 0 -o "${outputPath}" "${videoUrl}"`;
    
    console.log(`Downloading: ${videoUrl}`);
    
    await execAsync(command, {
      maxBuffer: 50 * 1024 * 1024, // 50MB buffer
    });

    // Check if file exists
    if (!existsSync(outputPath)) {
      throw new Error('Downloaded file not found');
    }

    // Read the file
    const fs = require('fs');
    const fileBuffer = fs.readFileSync(outputPath);

    // Get video title for filename
    let title = videoId;
    try {
      const titleCommand = `yt-dlp --get-title "${videoUrl}"`;
      const { stdout } = await execAsync(titleCommand);
      title = stdout.trim().replace(/[^a-z0-9]/gi, '_').substring(0, 100);
    } catch (e) {
      console.error('Failed to get video title:', e);
    }

    // Clean up temp file
    try {
      await unlink(outputPath);
    } catch (e) {
      console.error('Failed to delete temp file:', e);
    }

    // Return the MP3 file
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Disposition': `attachment; filename="${title}.mp3"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    });

  } catch (error) {
    console.error('Error downloading video:', error);
    
    // Clean up temp file if it exists
    try {
      if (existsSync(outputPath)) {
        await unlink(outputPath);
      }
    } catch (e) {
      console.error('Failed to delete temp file:', e);
    }

    return NextResponse.json(
      { error: 'Failed to download and convert video' },
      { status: 500 }
    );
  }
}
