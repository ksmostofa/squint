// Minimal static server (dev/preview/OG rendering). Mirrors Cloudflare Pages:
// "/r/20-15/" serves "/r/20-15/index.html"; unknown paths fall back to 404.html.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json",
};

export function serve(dir, port = 0) {
  const root = resolve(dir);
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://x");
      let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
      let file = join(root, p);
      if (!file.startsWith(root)) throw new Error("bad path");
      let s = await stat(file).catch(() => null);
      if (s && s.isDirectory()) { file = join(file, "index.html"); s = await stat(file).catch(() => null); }
      if (!s) {
        const nf = await readFile(join(root, "404.html")).catch(() => Buffer.from("not found"));
        res.writeHead(404, { "content-type": TYPES[".html"] });
        return res.end(nf);
      }
      res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
      res.end(await readFile(file));
    } catch {
      res.writeHead(400);
      res.end();
    }
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir = "dist", port = "4173"] = process.argv.slice(2);
  const s = await serve(dir, Number(port));
  console.log(`serving ${dir} at http://127.0.0.1:${s.address().port}`);
}
