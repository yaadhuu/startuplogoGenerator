import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { conceptsRoute } from "./api/concepts.js";

export default defineConfig(({ mode }) => {
  const { GROQ_API_KEY } = loadEnv(mode, process.cwd(), "GROQ_");
  const handler = conceptsRoute(() => GROQ_API_KEY);
  const route = (server) => {
    server.middlewares.use("/api/concepts", handler);
  };
  return {
    plugins: [react(), { name: "ozilly-concepts-api", configureServer: route, configurePreviewServer: route }],
  };
});
