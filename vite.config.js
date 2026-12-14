import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => {
  const local = mode === "localfile";
  return {
    base: "./",
    plugins: [
      react(),
      ...(local
        ? [
            {
              name: "classic",
              enforce: "post",
              transformIndexHtml(html) {
                return html
                  .replace('type="module" crossorigin', "defer")
                  .replaceAll(" crossorigin", "");
              },
            },
          ]
        : []),
    ],
    build: {
      outDir: local ? "offline" : "dist",
      cssCodeSplit: !local,
      modulePreload: !local,
      assetsInlineLimit: local ? 150000 : 4096,
      rolldownOptions: {
        onwarn(warn, defaultHandler) {
          if (warn.code !== "MODULE_LEVEL_DIRECTIVE") defaultHandler(warn);
        },
        output: local ? { codeSplitting: false, format: "iife" } : {},
      },
    },
  };
});
