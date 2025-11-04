'use client';

import { useState } from 'react';

interface VideoInfo {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  duration: string;
}

export default function Home() {
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [videos, setVideos] = useState<VideoInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState<Set<string>>(new Set());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setVideos([]);
    setLoading(true);

    try {
      const response = await fetch('/api/playlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ playlistUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch playlist');
      }

      setVideos(data.videos);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (videoId: string) => {
    setDownloading(prev => new Set(prev).add(videoId));

    try {
      const response = await fetch(`/api/download?videoId=${videoId}`);

      if (!response.ok) {
        throw new Error('Failed to download video');
      }

      // Create a blob from the response
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      // Create a temporary link and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = `video_${videoId}.mp3`;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setDownloading(prev => {
        const newSet = new Set(prev);
        newSet.delete(videoId);
        return newSet;
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 font-sans text-white">
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
            YouTube to MP3 Converter
          </h1>
          <p className="text-zinc-400 text-lg">
            Paste a YouTube playlist URL to extract and download videos as MP3 files
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mb-12">
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={playlistUrl}
              onChange={(e) => setPlaylistUrl(e.target.value)}
              placeholder="https://www.youtube.com/playlist?list=..."
              className="flex-1 px-6 py-4 bg-zinc-800 border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-white placeholder-zinc-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !playlistUrl}
              className="px-8 py-4 bg-red-600 hover:bg-red-700 disabled:bg-zinc-700 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors"
            >
              {loading ? 'Loading...' : 'Extract Videos'}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Videos List */}
        {videos.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">
              Found {videos.length} video{videos.length !== 1 ? 's' : ''}
            </h2>
            <div className="grid gap-4">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center hover:bg-zinc-750 transition-colors"
                >
                  {/* Thumbnail */}
                  {video.thumbnail && (
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full sm:w-40 h-24 object-cover rounded"
                    />
                  )}
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg mb-1 truncate">
                      {video.title}
                    </h3>
                    <p className="text-zinc-400 text-sm">
                      Duration: {video.duration}
                    </p>
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={() => handleDownload(video.id)}
                    disabled={downloading.has(video.id)}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-zinc-600 disabled:cursor-not-allowed rounded-lg font-medium transition-colors whitespace-nowrap"
                  >
                    {downloading.has(video.id) ? 'Downloading...' : 'Download MP3'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && videos.length === 0 && !error && (
          <div className="text-center py-16 text-zinc-500">
            <svg
              className="mx-auto mb-4 w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
            <p>Enter a YouTube playlist URL above to get started</p>
          </div>
        )}
      </main>
    </div>
  );
}
