import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow long-running API routes for agent pipeline
  serverExternalPackages: ['@langchain/langgraph', '@langchain/google-genai', '@langchain/core'],
};

export default nextConfig;
