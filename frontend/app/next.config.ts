import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // output: 'export',
    distDir: "out",
    /* config options here */
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "*",
                pathname: "**",
            },
            {
                protocol: "http",
                hostname: "*",
                pathname: "**",
            },
        ],
    },
};

export default nextConfig;
