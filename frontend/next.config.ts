import type { NextConfig } from "next";

// Renderização dinâmica para rotas autenticadas.
const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
};

export default nextConfig;
