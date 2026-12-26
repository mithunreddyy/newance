import type { NextConfig } from 'next';

// Pinned because a lockfile higher up the disk can make Next pick the wrong root.
const config: NextConfig = { turbopack: { root: import.meta.dirname } };
export default config;
