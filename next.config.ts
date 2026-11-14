import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "books.google.com" },
      { protocol: "http", hostname: "books.google.com" },
      { protocol: "https", hostname: "covers.openlibrary.org" },
      { protocol: "http", hostname: "covers.openlibrary.org" },
      { protocol: "https", hostname: "www.googleapis.com" },
    ],
  },
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {},
  // Allow socket.io to work
  webpack: (config) => {
    config.externals.push({
      "utf-8-validate": "commonjs utf-8-validate",
      bufferutil: "commonjs bufferutil",
    });
    return config;
  },
};

export default nextConfig;
