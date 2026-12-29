import type { NextConfig } from 'next';
import { networkInterfaces } from 'node:os';

// Let phones load the dev client from this machine's private IPv4 addresses.
const config: NextConfig = {
  allowedDevOrigins: Object.values(networkInterfaces()).flatMap(entries =>
    (entries ?? []).filter(entry => entry.family === 'IPv4' && !entry.internal &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address)
    ).map(entry => entry.address)
  ),
  // Pinned because a lockfile higher up the disk can make Next pick the wrong root.
  turbopack: { root: import.meta.dirname },
};
export default config;
