/* Contrôle de l'état DNS avant de basculer le site sur son domaine.
   N'écrit rien, ne publie rien : il dit seulement si la bascule peut se faire.

   Usage :  node scripts/check-dns.mjs

   Les valeurs attendues viennent de la documentation GitHub Pages
   (« Managing a custom domain for your GitHub Pages site »). Elles ne sont
   pas devinées : les modifier sans vérifier la source casserait le site. */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { site } from "../src/config.mjs";

const run = promisify(execFile);
const DOMAINE = site.customDomain;
const COMPTE = "youssefde143-collab";          // propriétaire du dépôt GitHub Pages
const RESOLVEUR = "@1.1.1.1";                  // résolveur public, pour éviter un cache local

const A_ATTENDUS = ["185.199.108.153", "185.199.109.153", "185.199.110.153", "185.199.111.153"];
const AAAA_ATTENDUS = ["2606:50c0:8000::153", "2606:50c0:8001::153", "2606:50c0:8002::153", "2606:50c0:8003::153"];
const CNAME_ATTENDU = `${COMPTE}.github.io.`;

const dig = async (type, nom) => {
  try {
    const { stdout } = await run("dig", ["+short", type, nom, RESOLVEUR]);
    return stdout.trim().split("\n").filter(Boolean);
  } catch { return []; }
};

const ligne = (etat, texte) => console.log(`  ${etat}  ${texte}`);
const OK = "✓", KO = "✗", INFO = "·";
let bloquant = 0;

console.log(`\nContrôle DNS — ${DOMAINE}\n`);

/* 1. Vérification de propriété GitHub (niveau compte) */
const txt = await dig("TXT", `_github-pages-challenge-${COMPTE}.${DOMAINE}`);
if (txt.length) ligne(OK, `vérification de propriété : enregistrement présent (${txt[0].slice(0, 28)}…)`);
else { ligne(KO, `vérification de propriété : _github-pages-challenge-${COMPTE} absent`); bloquant++; }

/* 2. Apex : A puis AAAA */
const a = await dig("A", DOMAINE);
const manquantsA = A_ATTENDUS.filter(x => !a.includes(x));
const intrusA = a.filter(x => !A_ATTENDUS.includes(x));
if (!manquantsA.length && !intrusA.length) ligne(OK, `apex A : les 4 adresses GitHub sont en place`);
else {
  if (manquantsA.length) { ligne(KO, `apex A : manque ${manquantsA.join(", ")}`); bloquant++; }
  if (intrusA.length) { ligne(KO, `apex A : adresse étrangère ${intrusA.join(", ")}`); bloquant++; }
}

const aaaa = await dig("AAAA", DOMAINE);
const manquantsAAAA = AAAA_ATTENDUS.filter(x => !aaaa.includes(x));
if (!aaaa.length) ligne(INFO, `apex AAAA : absent — facultatif, mais recommandé`);
else if (manquantsAAAA.length) ligne(INFO, `apex AAAA : incomplet, manque ${manquantsAAAA.join(", ")}`);
else ligne(OK, `apex AAAA : les 4 adresses IPv6 sont en place`);

/* 3. www */
const cname = await dig("CNAME", `www.${DOMAINE}`);
if (cname.includes(CNAME_ATTENDU)) ligne(OK, `www : pointe sur ${CNAME_ATTENDU}`);
else if (!cname.length) { ligne(KO, `www : aucun CNAME`); bloquant++; }
else { ligne(KO, `www : pointe sur ${cname.join(", ")} au lieu de ${CNAME_ATTENDU}`); bloquant++; }

/* 4. Points de vigilance */
const caa = await dig("CAA", DOMAINE);
if (caa.length && !caa.some(c => /letsencrypt\.org/.test(c)))
  ligne(KO, `CAA : présent sans letsencrypt.org — le certificat HTTPS ne pourra pas être émis`), bloquant++;
else if (caa.length) ligne(OK, `CAA : letsencrypt.org autorisé`);

const spf = (await dig("TXT", DOMAINE)).filter(t => t.includes("v=spf1"));
if (spf.length) ligne(INFO, `SPF présent (redirection d'e-mails Namecheap) — à conserver`);

console.log(bloquant
  ? `\n${KO} ${bloquant} point(s) bloquant(s). Ne pas publier le fichier CNAME tant qu'ils subsistent.\n`
  : `\n${OK} DNS prêt. La bascule peut être publiée.\n`);
process.exit(bloquant ? 1 : 0);
