import { withSentryConfig } from "@sentry/nextjs";

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Document-Policy",
            value: "js-profiling",
          },
        ],
      },
    ];
  },
};

const sentryWebpackOptions = {
  authToken: process.env.SENTRY_AUTH_TOKEN,
  org: "ledgera-global-inc",
  project: "javascript-nextjs",
  silent: true,
};

export default withSentryConfig(nextConfig, sentryWebpackOptions);
