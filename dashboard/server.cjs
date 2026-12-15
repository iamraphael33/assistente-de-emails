const http = require("node:http"),
  fs = require("node:fs");
const port = Number(process.env.PORT || 4173);
http
  .createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (
      req.headers.host !== "127.0.0.1:" + port ||
      req.method !== "GET" ||
      req.headers["sec-fetch-site"] === "cross-site"
    )
      return res.writeHead(403).end();
    if (req.url === "/")
      return res
        .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
        .end(fs.readFileSync("index.html"));
    if (req.url !== "/api/rows") return res.writeHead(404).end();
    try {
      const url = new URL(process.env.N8N_URL);
      if (
        !process.env.N8N_KEY ||
        !(url.protocol === "https:" || url.hostname === "127.0.0.1")
      )
        throw Error();
      const r = await fetch(url, {
        headers: { "X-Dashboard-Key": process.env.N8N_KEY },
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw Error();
      const rows = await r.json();
      if (
        !Array.isArray(rows) ||
        !rows.every(
          (x) =>
            ["id", "title", "group", "detail", "sub"].every(
              (k) => typeof x[k] === "string",
            ) &&
            Number.isInteger(x.day) &&
            x.day >= 0 &&
            Number.isFinite(x.value),
        )
      )
        throw Error();
      res
        .writeHead(200, { "Content-Type": "application/json" })
        .end(JSON.stringify(rows));
    } catch {
      res.writeHead(503).end();
    }
  })
  .listen(port, "127.0.0.1");
