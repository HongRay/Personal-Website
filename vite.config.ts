import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { headTags, PAGES, sitemap } from "./src/lib/seo";

const PLACEHOLDER = "<!--page-tags-->";

/** Gives every page its own HTML file, because link previews and some search engines never run the site's code. */
const pageFiles = (): Plugin => {
  const [home, ...others] = PAGES;
  let building = false;
  return {
    name: "page-files",
    enforce: "post",
    configResolved: (config) => { building = config.command === "build"; },
    transformIndexHtml: (html) => building ? html : html.replace(PLACEHOLDER, headTags(home)),
    generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (index?.type !== "asset") return this.error("index.html is missing from the build");
      const html = String(index.source);
      if (!html.includes(PLACEHOLDER)) this.error(`index.html has lost its ${PLACEHOLDER}`);
      index.source = html.replace(PLACEHOLDER, () => headTags(home));
      others.forEach((page) => this.emitFile({
        type: "asset",
        fileName: `${page.path.slice(1)}/index.html`,
        source: html.replace(PLACEHOLDER, () => headTags(page)),
      }));
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), pageFiles()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
