import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  // Keep local development independent from Cloudflare API access.
  // Production deployment still uses wrangler.jsonc bindings.
  plugins: [cloudflare({ remoteBindings: false })],
});
