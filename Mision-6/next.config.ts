import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components (lo trae create-next-app en Next 16): lo estático se
  // prerenderiza, lo que depende de la petición va en <Suspense> y lo que
  // se puede cachear lleva 'use cache'.
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // next/image solo optimiza fotos de los dominios que se declaran aquí.
    remotePatterns: [{ protocol: "https", hostname: "www.themealdb.com", pathname: "/images/**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
