// Stall Crawl is retired (12 Dec 2026): it moved into Rondom (ndubaz/ToDoNL) as the Markets section.
// This build ships a "moved" page that carries saved markets across, and a service worker that removes the old offline copy.
//   node scripts/build.mjs            -> public/index.html + public/sw.js
//   node scripts/build.mjs --artifact -> dist/artifact.html
// The old app source stays in src/index.template.html and in git history.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const root = new URL("..", import.meta.url);
const page = readFileSync(new URL("src/moved.html", root), "utf8");
if (process.argv.includes("--artifact")) {
  mkdirSync(new URL("dist/", root), { recursive: true });
  writeFileSync(new URL("dist/artifact.html", root), page);
  console.log("Built dist/artifact.html (moved page)");
} else {
  writeFileSync(new URL("public/index.html", root), page);
  writeFileSync(new URL("public/sw.js", root), `// Retired: clear every cache, unregister, and reload open pages onto the moved page.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url);
})()));
self.addEventListener("fetch", () => {});
`);
  console.log("Built public/index.html (moved page) and a retiring service worker");
}
