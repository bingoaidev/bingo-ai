// Server local pentru teste end-to-end: servește app/ și rulează codul real al Worker-ului
// (worker/src/index.js) pentru /api/*, cu binding-ul AI SIMULAT (fără Cloudflare, fără cost).
// Utilizare: node teste/server_worker.mjs [port]
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import worker from "../worker/src/index.js";

const RAD = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.argv[2] || 8787);

const env = {
  AI: {
    run: async (model, { messages }) => {
      const sistem = messages[0].content;
      const ultim = messages.at(-1).content;
      const masina = (sistem.match(/Mașina utilizatorului: ([^.]+)\./) || [])[1] || "necunoscută";
      return { response: `Ecou: ${ultim} | mașina: ${masina} | istoric: ${messages.length - 2}` };
    },
  },
};

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    if (url.pathname.startsWith("/api/")) {
      const corp = await new Promise((ok) => {
        const b = [];
        req.on("data", (c) => b.push(c)).on("end", () => ok(Buffer.concat(b)));
      });
      const r = await worker.fetch(
        new Request(url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : corp }),
        env,
      );
      res.writeHead(r.status, Object.fromEntries(r.headers));
      return res.end(Buffer.from(await r.arrayBuffer()));
    }
    const fisier = path.join(RAD, "app", url.pathname === "/" ? "index.html" : path.normalize(url.pathname));
    if (!fisier.startsWith(path.join(RAD, "app"))) return res.writeHead(403).end();
    try {
      const date = await readFile(fisier);
      const tipuri = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".webmanifest": "application/manifest+json",
        ".png": "image/png", ".webp": "image/webp", ".json": "application/json" };
      res.writeHead(200, { "Content-Type": tipuri[path.extname(fisier)] || "application/octet-stream" });
      res.end(date);
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(PORT, "127.0.0.1", () => console.log(`server_worker pe ${PORT}`));
