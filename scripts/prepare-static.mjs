/**
 * Prepares a copy of the project for the static GitHub Pages build.
 * Removes the parts that need a server (API routes, proxy, catch-all 404, sitemap/robots route handlers).
 * Run it only in a throwaway checkout (CI does this), never in your working copy:
 *   node scripts/prepare-static.mjs --yes
 */
import { rmSync, existsSync } from "node:fs";

if (!process.argv.includes("--yes")) {
  console.error("This deletes server-only files. Run it in a throwaway checkout with --yes.");
  process.exit(1);
}
const remove = ["src/app/api", "src/proxy.ts", "src/app/[lang]/[...rest]", "src/app/sitemap.ts", "src/app/robots.ts"];
for (const p of remove) {
  if (existsSync(p)) {
    rmSync(p, { recursive: true, force: true });
    console.log("removed", p);
  }
}
