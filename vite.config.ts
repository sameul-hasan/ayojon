import { defineConfig, loadEnv } from "vite";
import path from "path";
import { aayojonApiPlugin } from "./src/server/api-middleware";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  for (const key of [
    "GEMINI_API_KEY",
    "GROQ_API_KEY",
    "FIREBASE_PROJECT_ID",
    "VITE_FIREBASE_PROJECT_ID",
    "FIREBASE_SERVICE_ACCOUNT",
    "FIREBASE_WEB_API_KEY",
    "SSO_SECRET",
  ]) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key];
    }
  }

  const firebaseApiKey = env.VITE_FIREBASE_API_KEY || "";
  const firebaseAuthDomain = env.VITE_FIREBASE_AUTH_DOMAIN || "";
  const firebaseProjectId = env.VITE_FIREBASE_PROJECT_ID || "";
  const firebaseStorageBucket = env.VITE_FIREBASE_STORAGE_BUCKET || "";
  const firebaseMessagingSenderId = env.VITE_FIREBASE_MESSAGING_SENDER_ID || "";
  const firebaseAppId = env.VITE_FIREBASE_APP_ID || "";
  const firebaseMeasurementId = env.VITE_FIREBASE_MEASUREMENT_ID || "";

  return {
    esbuild: {
      jsx: "automatic",
    },
    define: {
      "process.env.VITE_FIREBASE_API_KEY": JSON.stringify(firebaseApiKey),
      "process.env.VITE_FIREBASE_AUTH_DOMAIN": JSON.stringify(firebaseAuthDomain),
      "process.env.VITE_FIREBASE_PROJECT_ID": JSON.stringify(firebaseProjectId),
      "process.env.VITE_FIREBASE_STORAGE_BUCKET": JSON.stringify(firebaseStorageBucket),
      "process.env.VITE_FIREBASE_MESSAGING_SENDER_ID": JSON.stringify(firebaseMessagingSenderId),
      "process.env.VITE_FIREBASE_APP_ID": JSON.stringify(firebaseAppId),
      "process.env.VITE_FIREBASE_MEASUREMENT_ID": JSON.stringify(firebaseMeasurementId),
    },
    plugins: [aayojonApiPlugin()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/firebase")) return "vendor-firebase";
            if (id.includes("node_modules/lucide-react")) return "vendor-icons";
            if (
              id.includes("node_modules/react/") ||
              id.includes("node_modules/react-dom/") ||
              id.includes("node_modules/react-router")
            ) {
              return "vendor-react";
            }
          },
        },
      },
    },
    server: {
      port: 5173,
      host: true,
      allowedHosts: true,
    },
    preview: {
      port: 5173,
      host: true,
      allowedHosts: true,
    },
  };
});
