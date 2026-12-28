import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Why: Next.js otherwise writes its own agent rules, and AGENTS.md already has them.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
