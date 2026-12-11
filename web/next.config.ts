import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Required for Next.js SSR on Amplify. Netlify's own Next.js runtime breaks
  // with it (every route answers 404), and Netlify sets NETLIFY=true in builds.
  output: process.env.NETLIFY ? undefined : "standalone",

  // Thunk Box was removed; its old addresses go to the booking page.
  async redirects() {
    return [
      { source: "/thunkbox", destination: "/talk", permanent: true },
      { source: "/thunkbox/:path*", destination: "/talk", permanent: true },
      { source: "/:locale(en|es)/thunkbox", destination: "/:locale/talk", permanent: true },
      { source: "/:locale(en|es)/thunkbox/:path*", destination: "/:locale/talk", permanent: true },
    ];
  },

  // Experimental features
  experimental: {
    // Enable server actions
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default withNextIntl(nextConfig);
