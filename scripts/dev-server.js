import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Liquid } from "liquidjs";
import * as yaml from "js-yaml";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const valueAfter = (flag, fallback) => {
  const index = args.indexOf(flag);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const host = valueAfter("--host", "0.0.0.0");
const port = Number(valueAfter("--port", process.env.PORT || "4173"));

const read = (relativePath) => fs.readFileSync(path.join(projectRoot, relativePath), "utf8");
const parseDocument = (source) => {
  const match = source.match(/^---\s*\n(?:([\s\S]*?)\n)?---\s*\n?([\s\S]*)$/);
  return match ? { data: (match[1] ? yaml.load(match[1]) : {}) || {}, body: match[2] } : { data: {}, body: source };
};
const slugFromFilename = (filename) => filename.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.md$/, "");
const posts = fs.readdirSync(path.join(projectRoot, "_posts"), { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
  .map((entry) => {
    const { data, body } = parseDocument(read(path.join("_posts", entry.name)));
    const slug = data.slug || slugFromFilename(entry.name);
    return { ...data, slug, body, url: `/${slug}/`, date: new Date(data.date || entry.name.slice(0, 10)) };
  })
  .filter((post) => post.status !== "draft")
  .sort((a, b) => b.date - a.date);

const findPost = (fragment) => posts.find((post) => String(post.title || "").includes(fragment));
const guidePosts = posts
  .filter((post) => ["guia-de-compra", "guias-de-compra", "guia-tecnico"].includes(post.category))
  .slice(0, 4);
const config = yaml.load(read("_config.yml"));
const carousels = fs.existsSync(path.join(projectRoot, "_data", "carousels.yml"))
  ? yaml.load(read(path.join("_data", "carousels.yml"))) || {}
  : {};
const readJsonIfExists = (relativePath, fallback) => {
  const fullPath = path.join(projectRoot, relativePath);
  return fs.existsSync(fullPath) ? JSON.parse(fs.readFileSync(fullPath, "utf8")) : fallback;
};
const data = {
  "race-events": readJsonIfExists(path.join("_data", "race-events.json"), []),
  "countries-pt": readJsonIfExists(path.join("_data", "countries-pt.json"), {}),
  "catalog-public": readJsonIfExists(path.join("_data", "catalog-public.json"), { bikes: [] }),
  "comparison-duels": readJsonIfExists(path.join("_data", "comparison-duels.json"), { duels: [] }),
  affiliates: { "affiliates-config": readJsonIfExists(path.join("_data", "affiliates", "affiliates-config.json"), { commerceEnabled: false, partners: [] }) },
  carousels
};
const site = { ...config, baseurl: "", posts, data, time: new Date() };
const page = { ...parseDocument(read("index.html")).data, url: "/" };
const context = {
  site,
  page,
  recent_posts: posts.slice(0, 4),
  guide_posts: guidePosts,
  hero_post: findPost("Tendências em Bikes"),
  carbon_post: findPost("Carbono vs Alumínio"),
  wheels_post: findPost("Rodas de Carbono Custo-Benefício"),
  routes_post: findPost("Melhores Estradas e Rotas"),
  pedals_post: findPost("Pedais Clipless para Iniciantes"),
  groups_post: findPost("Shimano 105 vs Ultegra"),
  helmets_post: findPost("Melhores Capacetes"),
  maintenance_post: findPost("Manutenção Básica")
};

const engine = new Liquid({
  strictVariables: false,
  strictFilters: false,
  jekyllInclude: true,
  root: [path.join(projectRoot, "_includes")],
  extname: ".html"
});
engine.registerFilter("date_to_xmlschema", (value) => new Date(value).toISOString());
engine.registerFilter("jsonify", (value) => JSON.stringify(value === undefined ? null : value));
engine.registerFilter("relative_url", (value) => {
  const s = String(value || "");
  return s.startsWith("/") ? s : `/${s}`;
});
engine.registerFilter("absolute_url", (value) => {
  const s = String(value || "");
  if (/^https?:\/\//.test(s)) return s;
  return `http://127.0.0.1:${port}${s.startsWith("/") ? s : `/${s}`}`;
});
engine.registerFilter("slugify", (value) =>
  String(value || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
);
engine.registerFilter("number_of_words", (value) =>
  String(value || "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length
);
engine.registerFilter("divided_by", (value, divisor) => {
  const d = Number(divisor) || 1;
  return Math.floor(Number(value || 0) / d);
});

function markdownToHtml(md) {
  const inline = (s) => s
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inList = false;
  let inTable = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (inList) { out.push("</ul>"); inList = false; }
      if (inTable) { out.push("</tbody></table>"); inTable = false; }
      continue;
    }
    if (/^###\s+/.test(line)) { out.push(`<h3>${inline(line.slice(4))}</h3>`); continue; }
    if (/^##\s+/.test(line)) { out.push(`<h2>${inline(line.slice(3))}</h2>`); continue; }
    if (/^#\s+/.test(line)) { out.push(`<h1>${inline(line.slice(2))}</h1>`); continue; }
    if (/^\|/.test(line)) {
      if (/^\|[\s:|-]+\|$/.test(line)) continue;
      const cells = line.split("|").slice(1, -1).map((c) => inline(c.trim()));
      if (!inTable) {
        out.push(`<table><thead><tr>${cells.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>`);
        inTable = true;
      } else {
        out.push(`<tr>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`);
      }
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${inline(line.slice(2))}</li>`);
      continue;
    }
    if (/^<(?:div|section|table|ul|ol|p|img|h\d)/.test(line)) {
      out.push(line);
      continue;
    }
    out.push(`<p>${inline(line)}</p>`);
  }
  if (inList) out.push("</ul>");
  if (inTable) out.push("</tbody></table>");
  return out.join("\n");
}

async function renderPost(post) {
  const htmlContent = markdownToHtml(post.body);
  const currentPage = { ...post, layout: "post" };
  let postLayout = expandIncludes(read("_layouts/post.html"));
  postLayout = postLayout.replace(/^---[\s\S]*?---\s*/, "");
  const postHtml = await engine.parseAndRender(postLayout, { ...context, page: currentPage, content: htmlContent });
  let defaultLayout = expandIncludes(read("_layouts/default.html"));
  defaultLayout = defaultLayout.replace(/{%\s*seo\s*%}/g, "");
  return engine.parseAndRender(defaultLayout, { ...context, page: currentPage, content: postHtml });
}

function expandIncludes(source) {
  return source.replace(/{%\s*include\s+([^\s%]+)[^%]*%}/g, (_, includeName) => {
    const includePath = path.join("_includes", includeName);
    return fs.existsSync(path.join(projectRoot, includePath)) ? expandIncludes(read(includePath)) : "";
  });
}

async function renderHome() {
  let homeSource = parseDocument(read("index.html")).body;
  homeSource = homeSource.replace(/^{%\s*assign[^%]*%}\s*$/gm, "");
  const content = await engine.parseAndRender(homeSource, context);
  let layout = expandIncludes(read("_layouts/default.html"));
  layout = layout.replace(/{%\s*seo\s*%}/g, "");
  return engine.parseAndRender(layout, { ...context, content });
}

async function renderPage(relativePath, url) {
  const document = parseDocument(read(relativePath));
  const currentPage = { ...document.data, url };
  const content = await engine.parseAndRender(document.body, { ...context, page: currentPage });
  let layout = expandIncludes(read("_layouts/default.html"));
  layout = layout.replace(/{%\s*seo\s*%}/g, "");
  return engine.parseAndRender(layout, { ...context, page: currentPage, content });
}

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

const homeHtml = await renderHome();
const compararHtml = await renderPage("comparar.html", "/comparar/");
const catalogJs = await engine.parseAndRender(parseDocument(read("assets/js/catalog.js")).body, context);
const pageRoutes = new Map([
  ["/calculadoras/", await renderPage("calculadoras.html", "/calculadoras/")],
  ["/calculadoras/tamanho-road-bike/", await renderPage("calculadora-tamanho.html", "/calculadoras/tamanho-road-bike/")],
  ["/calculadoras/relacao-marchas/", await renderPage("calculadora-marchas.html", "/calculadoras/relacao-marchas/")],
  ["/calculadoras/pressao-pneus/", await renderPage("calculadora-pneus.html", "/calculadoras/pressao-pneus/")],
  ["/comparar/", compararHtml],
  ["/comparar", compararHtml],
]);
const compararDir = path.join(projectRoot, "comparar");
if (fs.existsSync(compararDir)) {
  for (const entry of fs.readdirSync(compararDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const rel = path.join("comparar", entry.name, "index.html");
    if (!fs.existsSync(path.join(projectRoot, rel))) continue;
    const html = await renderPage(rel, `/comparar/${entry.name}/`);
    pageRoutes.set(`/comparar/${entry.name}/`, html);
    pageRoutes.set(`/comparar/${entry.name}`, html);
  }
}
const postByUrl = new Map(posts.map((p) => [p.url, p]));
const server = http.createServer(async (request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
  if (requestPath === "/assets/js/catalog.js") {
    response.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    response.end(catalogJs);
    return;
  }
  if (requestPath === "/" || requestPath === "/index.html") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(homeHtml);
    return;
  }
  if (pageRoutes.has(requestPath)) {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(pageRoutes.get(requestPath));
    return;
  }
  const normalizedUrl = requestPath.endsWith("/") ? requestPath : `${requestPath}/`;
  if (postByUrl.has(normalizedUrl)) {
    try {
      const html = await renderPost(postByUrl.get(normalizedUrl));
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(html);
    } catch (err) {
      response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      response.end(`Erro ao renderizar post: ${err.message}`);
    }
    return;
  }
  const absolutePath = path.resolve(projectRoot, `.${requestPath}`);
  if (!absolutePath.startsWith(`${projectRoot}${path.sep}`) || !fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Página não encontrada");
    return;
  }
  response.writeHead(200, { "content-type": mimeTypes[path.extname(absolutePath).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(absolutePath).pipe(response);
});

server.listen(port, host, () => {
  process.stdout.write(`TheBiker Blog preview running at http://${host}:${port}\n`);
});
