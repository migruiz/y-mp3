import type { NextConfig } from "next";

// NOTE: Removed experimental serverActions config for ARMv7 compatibility.
// The presence of serverActions experimental settings was triggering a Turbopack
// build path that relies on native bindings not available for armv7, causing:
//   Error: `turbo.createProject` is not supported by the wasm bindings.
// We fall back to the stable webpack production build which works cross-arch.
// If you need a higher body size limit for actions/endpoints, implement it
// directly in the API route handlers instead of relying on experimental config.

const nextConfig: NextConfig = {
  // Standalone output for lean Docker image layering
  output: 'standalone',
  // Future: if arm64 (aarch64) support for Turbopack improves you can re‑enable
  // experimental features conditionally.
};

export default nextConfig;
