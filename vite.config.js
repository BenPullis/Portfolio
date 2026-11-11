import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Vite only understands plain .json out of the box, so this lets us `import data from "./x.jsonc"`.
// It removes // and /* */ comments plus trailing commas, then hands the result over as a normal
// JSON module. The regex skips over quoted strings first so URLs like "https://..." survive.
function jsonc() {
  const STRING_OR_COMMENT = /("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g;
  const STRING_OR_TRAILING_COMMA = /("(?:\\.|[^"\\])*")|,(?=\s*[\]}])/g;

  return {
    name: "jsonc",
    transform(code, id) {
      if (!id.split("?")[0].endsWith(".jsonc")) return null;
      const clean = code
        .replace(STRING_OR_COMMENT, (_, str) => str ?? "")
        .replace(STRING_OR_TRAILING_COMMA, (_, str) => str ?? "");
      // Parsing here means a typo in the file gives a clear error pointing at that file.
      const data = JSON.parse(clean);
      return { code: `export default ${JSON.stringify(data)};`, map: null };
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  // Relative paths so the build works from any host or subfolder (e.g. GitHub Pages).
  base: "./",
  plugins: [react(), jsonc()],
});
