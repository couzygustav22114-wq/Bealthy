/**
 * Finishes the static export in ./out for GitHub Pages:
 * - index.html at the root that sends visitors to /mn/ or /en/ (cookie, then browser language);
 * - 404.html that does the same for unknown paths without a language prefix, else shows a simple page;
 * - .nojekyll so GitHub Pages serves the _next folder.
 */
import { existsSync, writeFileSync } from "node:fs";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
if (!existsSync("out")) {
  console.error("No ./out folder. Run the static build first.");
  process.exit(1);
}

const pickLang = `
  var m = document.cookie.match(/(?:^|; )bealthy-locale=(mn|en)/);
  var lang = m ? m[1] : ((navigator.languages || [navigator.language || ""]).map(function (l) { return String(l).slice(0, 2).toLowerCase(); }).filter(function (l) { return l === "mn" || l === "en"; })[0] || "mn");`;

const index = `<!doctype html>
<html lang="mn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>BEALTHY</title>
<script>${pickLang}
  location.replace("${base}/" + lang + "/");
</script>
<noscript><meta http-equiv="refresh" content="0; url=${base}/mn/"></noscript>
</head>
<body style="font-family:system-ui,sans-serif;padding:2rem">
<p><a href="${base}/mn/">BEALTHY (Монгол)</a> · <a href="${base}/en/">BEALTHY (English)</a></p>
</body>
</html>
`;

const notFound = `<!doctype html>
<html lang="mn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>404 · BEALTHY</title>
<script>
  // Paths without a language prefix (e.g. /bealthy/tests/) get one, like the server version does.
  (function () {
    var base = "${base}";
    var path = location.pathname.slice(base.length);
    if (!/^\\/(mn|en)(\\/|$)/.test(path)) {${pickLang}
      location.replace(base + "/" + lang + path + location.search + location.hash);
    }
  })();
</script>
</head>
<body style="font-family:system-ui,sans-serif;padding:2rem;max-width:40rem;margin:auto">
<h1>404</h1>
<p>Хуудас олдсонгүй. / Page not found.</p>
<p><a href="${base}/mn/">Нүүр хуудас</a> · <a href="${base}/en/">Home</a></p>
</body>
</html>
`;

writeFileSync("out/index.html", index);
writeFileSync("out/404.html", notFound);
writeFileSync("out/.nojekyll", "");
console.log("wrote out/index.html, out/404.html, out/.nojekyll (base path: " + (base || "/") + ")");
