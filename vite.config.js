import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const srcDirectory = fileURLToPath(new URL("./src", import.meta.url));
const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];

export default defineConfig({
  base:
    process.env.GITHUB_ACTIONS && repositoryName
      ? `/${repositoryName}/`
      : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": srcDirectory,
    },
  },
});
