import { btn, tlink, esc, ar } from "../layout.mjs";
import { contact, prestations, methodesPages } from "../config.mjs";

/* Page d'erreur 404.
   Servie par GitHub Pages pour toute adresse inconnue du domaine. Elle est
   donc atteinte depuis n'importe quel chemin : tous les liens et toutes les
   ressources y sont absolus, jamais relatifs.

   Le parti pris est le même que partout ailleurs : dire ce qui s'est passé
   sans détour, puis remettre le visiteur en route. Un visiteur égaré sur un
   site de devis est un devis perdu. */

const body = `
<section class="phero phero--flat" style="background:var(--ink)">
  <div class="phero__in">
    <p class="eyebrow">Erreur 404</p>
    <h1 style="max-width:18ch">Cette page n'existe pas, ou plus.</h1>
    <p class="phero__sub">L'adresse est peut-être mal recopiée, ou la page a changé de nom. Le reste du site, lui, est bien là.</p>
    <div class="btn-row" style="margin-top:var(--s-7)">
      ${btn("Retour à l'accueil", "/", "", true)}
      <a class="btn btn--on-dark btn--lg" href="tel:${contact.phoneHref}">Nous appeler · ${esc(contact.phoneLabel)}${ar()}</a>
    </div>
  </div>
</section>

<section class="sec" aria-labelledby="e404-t">
  <div class="wrap">
    <div class="shead rv">
      <div>
        <p class="eyebrow">Où aller</p>
        <h2 id="e404-t">Les pages les plus consultées.</h2>
      </div>
      <div class="shead__aside">
        <p class="lead">Si vous cherchiez un devis, c'est le premier lien ci-dessous. Nous répondons sous 30 minutes, selon disponibilité.</p>
      </div>
    </div>
    <div class="e404 rv">
      <a class="e404__it" href="/contact/">
        <span class="e404__n">01</span>
        <span class="e404__t">Demander un devis gratuit</span>
        <span class="e404__d">Six étapes courtes, sans engagement.</span>
      </a>
      <a class="e404__it" href="/services/">
        <span class="e404__n">02</span>
        <span class="e404__t">Nos prestations</span>
        <span class="e404__d">${prestations.map(p => esc(p.titre)).join(" · ")}</span>
      </a>
      ${methodesPages.map((m, i) => `
      <a class="e404__it" href="/${m.slug}/">
        <span class="e404__n">0${i + 3}</span>
        <span class="e404__t">${esc(m.nom)}</span>
        <span class="e404__d">${esc(m.court)}</span>
      </a>`).join("")}
      <a class="e404__it" href="/zones-intervention/">
        <span class="e404__n">05</span>
        <span class="e404__t">Zones d'intervention</span>
        <span class="e404__d">Bolbec, la Normandie, et la France selon le projet.</span>
      </a>
      <a class="e404__it" href="/parrainage/">
        <span class="e404__n">06</span>
        <span class="e404__t">Parrainage</span>
        <span class="e404__d">20 % pour la personne que vous recommandez.</span>
      </a>
    </div>
    <p class="note" style="margin-top:var(--s-7)">Vous pensez être arrivé ici par un lien cassé de notre part ? Dites-le-nous : ${tlink(contact.emailLabel, "mailto:" + contact.emailHref)}</p>
    <div style="margin-top:var(--s-5)">${tlink("Voir le plan du site complet", "/plan-du-site/")}</div>
  </div>
</section>
`;

export default {
  path: "/404.html",
  title: "Page introuvable | CleanVitreService",
  description: "Cette page n'existe pas ou a changé d'adresse. Retrouvez nos prestations de nettoyage de vitres et de façades, nos zones d'intervention et notre formulaire de devis.",
  darkHeader: false,
  body,
};
