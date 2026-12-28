import { defineConfig, loadEnv } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  process.env.SUPABASE_URL = env.SUPABASE_URL;
  process.env.SUPABASE_PUBLISHABLE_KEY =
    env.SUPABASE_PUBLISHABLE_KEY;
  process.env.SUPABASE_SERVICE_ROLE_KEY =
    env.SUPABASE_SERVICE_ROLE_KEY;

  return {
    plugins: [
      tsconfigPaths(),
      tailwindcss(),
      tanstackStart(),
      nitro({
    preset: "vercel",
    externals: {
      inline: ["tslib"],
    },
  }),
      react(),
    ],

    server: {
      host: "0.0.0.0",
      port: 8080,
    },
  };
});


