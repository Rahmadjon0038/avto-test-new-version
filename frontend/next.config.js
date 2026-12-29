/** @type {import('next').NextConfig} */
const path = require("path");

const backendUrl =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:4001";

const staticAssetHeaders = [
  { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }
];

const immutableHeaders = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=uz.roadtest.app";
const APP_STORE_URL = "https://apps.apple.com/us/app/topshirdi/id6781198005";

// /download — reklamadagi bitta havola: server qurilmaga qarab yo'naltiradi.
const userAgent = (pattern) => ({ type: "header", key: "user-agent", value: `.*(${pattern}).*` });
const ANDROID = userAgent("Android");
const IOS = userAgent("iPhone|iPad|iPod");
const META_IN_APP = userAgent("Instagram|FBAN|FBAV");

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname, "..")
  },
  // public/ ichidagi o'zgarmas rasmlar (default.png, way.webp...) avval max-age=0 bilan berilib,
  // har safar qayta yuklanardi.
  async headers() {
    return [
      { source: "/default.png", headers: staticAssetHeaders },
      { source: "/way.webp", headers: staticAssetHeaders },
      { source: "/placeholder.svg", headers: staticAssetHeaders },
      // Belgilarning kichik nusxalari: nomi R2 dagi noyob nom, hech qachon o'zgarmaydi.
      { source: "/img/signs/:file*", headers: immutableHeaders },
      // Qoidalar matni: so'rov ?v=<versiya> bilan keladi, matn yangilansa versiya o'zgaradi.
      { source: "/data/rules/:file*", headers: immutableHeaders }
    ];
  },
  async redirects() {
    return [
      // Android'dagi Instagram/Facebook ichki brauzeri bundan mustasno: u Play havolasini veb-sahifa
      // qilib ochadi, shuning uchun unga download.html beriladi va u Play Market ilovasini chaqiradi.
      { source: "/download", has: [ANDROID], missing: [META_IN_APP], destination: PLAY_STORE_URL, permanent: false },
      { source: "/download", has: [IOS], destination: APP_STORE_URL, permanent: false },
      // Telefon bo'lmasa (kompyuter) — bosh sahifa.
      { source: "/download", missing: [userAgent("Android|iPhone|iPad|iPod")], destination: "/app", permanent: false }
    ];
  },
  async rewrites() {
    return [
      // Yuqoridagi yo'naltirishlardan o'tib qolganlar uchun: React'siz statik HTML, telefonda tez ochiladi.
      { source: "/download", destination: "/download.html" },
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`
      },
      {
        source: "/health",
        destination: `${backendUrl}/health`
      },
      {
        source: "/openapi.json",
        destination: `${backendUrl}/openapi.json`
      },
      {
        source: "/docs/:path*",
        destination: `${backendUrl}/docs/:path*`
      },
      {
        source: "/img",
        destination: `${backendUrl}/img`
      }
    ];
  }
};

module.exports = nextConfig;
