const fs = require("node:fs"),
  config = require("./config.json");
const code = require("esbuild").buildSync({
  entryPoints: ["main.tsx"],
  bundle: true,
  minify: true,
  write: false,
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"' },
}).outputFiles[0].text;
fs.writeFileSync(
  "index.html",
  '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    config.name +
    "</title><style>" +
    fs.readFileSync("style.css") +
    '</style><div id="root"></div><script>' +
    code.replaceAll("</script", "<\\/script") +
    "</script></html>",
);
