import type { NextConfig } from "next";

// Force-disable Turbopack for architectures (like armv7) where wasm bindings
// don't implement required APIs (turbo.createProject). We rely on the classic
// webpack build which is stable and works under wasm swc.
// The 'turbo' flag isn't fully typed yet; we suppress TS check.
const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    // @ts-expect-error: disable turbopack explicitly
    turbo: { enabled: false },
  },
};

export default nextConfig;
