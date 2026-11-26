/* Générateur de site statique — sans dépendance externe.
   Agrège la configuration, la mise en page et les pages, puis écrit dist/. */
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { layout } from "./src/layout.mjs";
import { site, nav, zones, methodes } from "./src/config.mjs";

/* La page d'erreur sort du lot : GitHub Pages attend un fichier `404.html`
   à la racine, pas un dossier. Son chemin le dit, `out()` s'en charge. */
const PAGES = [
  "accueil", "services", "drone", "cordes",
  "secteurs", "realisations", "zones", "apropos", "parrainage", "contact", "404",
  "mentions-legales", "confidentialite", "cookies", "plan-du-site",
];

const out = (p) => "dist" + (p === "/" ? "/index.html" : p.endsWith(".html") ? p : p + "index.html");

const pages = [];
for (const name of PAGES) {
  const mod = await import(`./src/pages/${name}.mjs`);
  pages.push(mod.default);
}

/* Contrôle : chaque image d'aperçu social doit exister dans le manifeste. */
const DIMS = JSON.parse(await readFile(new URL("./scripts/image-dims.json", import.meta.url), "utf8"));
const badOg = pages.filter(p => p.ogImage && !DIMS[p.ogImage]).map(p => `${p.path} -> ${p.ogImage}`);
if (badOg.length) throw new Error("Image d'aperçu introuvable :\n  " + badOg.join("\n  "));

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
/* Les fichiers préfixés d'un souligné sont des outils de développement :
   ils n'ont rien à faire dans le site publié. */
await cp("public", "dist", {
  recursive: true,
  filter: (src) => !basename(src).startsWith("_"),
});

/* Sans ce fichier, GitHub Pages passe le dossier à Jekyll, qui écarte
   notamment tout ce dont le nom commence par un souligné. */
await writeFile("dist/.nojekyll", "");

for (const page of pages) {
  const file = out(page.path);
  await mkdir(file.slice(0, file.lastIndexOf("/")), { recursive: true });
  await writeFile(file, layout(page));
}

/* ---- sitemap.xml ---- */
const today = new Date().toISOString().slice(0, 10);
const prio = (p) => p === "/" ? "1.0"
  : ["/contact/", "/services/", "/nettoyage-par-drone/"].includes(p) ? "0.9"
  : p.startsWith("/mentions") || p.startsWith("/politique") || p.startsWith("/gestion") || p.startsWith("/plan") ? "0.2" : "0.7";
await writeFile("dist/sitemap.xml",
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter(p => !p.path.endsWith(".html")).map(p => `  <url>
    <loc>${site.origin}${p.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.path === "/" ? "weekly" : "monthly"}</changefreq>
    <priority>${prio(p.path)}</priority>
  </url>`).join("\n")}
</urlset>
`);

/* ---- robots.txt ----
   Tant que `site.indexable` vaut false, l'exploration est refusée et le plan
   du site n'est pas annoncé : le site reste invisible des moteurs. */
await writeFile("dist/robots.txt", site.indexable
? `User-agent: *
Allow: /

Sitemap: ${site.origin}/sitemap.xml
`
: `# Site en préparation : exploration interdite jusqu'au lancement.
User-agent: *
Disallow: /
`);

/* ---- CNAME ----
   Ce fichier, à la racine du dossier publié, indique à GitHub Pages le
   domaine personnalisé à servir. */
if (site.customDomain) await writeFile("dist/CNAME", site.customDomain + "\n");

/* ---- favicon ----
   Le pictogramme officiel sert d'icône : plus de monogramme inventé.
   Il est déjà publié dans assets/img ; on en place une copie à la racine
   pour les clients qui réclament /favicon.ico ou /favicon.png. */
await cp("public/assets/img/logo-cvs-icone-192.png", "dist/favicon.png");

console.log(`✓ ${pages.length} pages générées`);
console.log(`  ${pages.map(p => p.path).join("  ")}`);
