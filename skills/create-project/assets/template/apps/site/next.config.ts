import type { NextConfig } from "next";

// Why: Next.js otherwise writes its own agent rules, and AGENTS.md already has them.
const config: NextConfig = { agentRules: false, experimental: { agentUpgrade: false } };

export default config;
