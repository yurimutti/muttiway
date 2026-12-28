import type { NextConfig } from "next";

const API_TARGET = process.env["VITE_API_TARGET"] ?? "http://localhost:3000";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  // Why: the site's product screenshot is captured from this dev server, and the indicator would be in the frame.
  devIndicators: false,
  typedRoutes: true,
  transpilePackages: ["@acme/ui"],
  experimental: {
    swcPlugins: [["@lingui/swc-plugin", {}]],
  },
  turbopack: {
    rules: {
      "*.po": { loaders: ["@lingui/loader"], as: "*.js" },
    },
  },
  webpack(config) {
    config.module.rules.push({ test: /\.po$/, use: "@lingui/loader" });
    return config;
  },
  // Why: the browser only talks to this origin, so /api is rewritten onto the API at its root.
  rewrites() {
    return [{ source: "/api/:path*", destination: `${API_TARGET}/:path*` }];
  },
};

export default nextConfig;
