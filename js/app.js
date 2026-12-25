/* Fluide TIIN — navigation, thème, état réseau, mises à jour. */
(function(){
"use strict";
const VERSION="1.1.0";
const main=document.getElementById("main");
let quitter=()=>{};

function infos(){
  main.innerHTML=`
    <div class="page-head"><div>
      <p class="tag"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>Informations</p>
      <h1>À propos de Fluide TIIN</h1>
      <p class="lead">Simulateurs de circuits pneumatiques et hydrauliques pour les apprentis du Bac Pro TIIN, Lycée Alexis de Tocqueville.</p>
    </div></div>
    <div class="infos">
      <section class="bloc"><h2>Ce que fait la simulation</h2>
        <p>Chaque conduite est classée « sous pression », « à l'échappement » ou « isolée » selon la position des distributeurs. Ce n'est pas un calcul complet de débit ni de pertes de charge.</p>
        <ul>
          <li>Le vérin se déplace quand une chambre reçoit la pression et que l'autre peut se vider.</li>
          <li>Une chambre isolée qui porte une charge garde une pression piégée.</li>
          <li>Les réducteurs de débit règlent la vitesse, le limiteur règle la pression maximale.</li>
        </ul></section>
      <section class="bloc"><h2>Références</h2>
        <ul>
          <li>Symboles graphiques : ISO 1219-1. Repérage des composants : ISO 1219-2.</li>
          <li>Repérage des orifices pneumatiques : ISO 5599 et ISO 11727.</li>
          <li>Consignation : INRS ED 6109, 3e édition, 2020.</li>
        </ul></section>
      <section class="bloc"><h2>Confidentialité</h2>
        <p>Aucun compte, aucune note, aucun historique. L'application n'enregistre sur l'appareil que le choix du thème clair ou sombre.</p></section>
      <section class="bloc"><h2>Version et mise à jour</h2>
        <p>Version ${VERSION}. L'application fonctionne hors connexion après la première ouverture.</p>
        <div class="actions"><button type="button" class="btn" id="checkUpdate">Rechercher une mise à jour</button></div>
        <p id="updateStatus" class="astuce" aria-live="polite"></p></section>
      <section class="bloc"><h2>Auteur et droits</h2>
        <p>Conception originale : Xavier Le Pallabre</p><p>Ressource pédagogique développée à titre personnel, avec l’assistance d’outils d’intelligence artificielle.</p><p>© 2026 Xavier Le Pallabre — Attribution de l’auteur original à conserver lors des réutilisations et adaptations, conformément à la licence applicable. Licence <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" rel="license noopener" target="_blank">CC BY-NC-SA 4.0</a>.</p><p>Police Lexend, licence SIL Open Font License (assets/fonts/OFL.txt).</p></section>
    </div>`;
  const b=document.getElementById("checkUpdate");
  b.addEventListener("click",()=>{
    const st=document.getElementById("updateStatus");
    if(!("serviceWorker" in navigator)){st.textContent="Mise à jour automatique indisponible dans ce navigateur.";return;}
    navigator.serviceWorker.getRegistration().then(reg=>{
      if(!reg){st.textContent="Mise à jour indisponible ici : ouvre l'application depuis son adresse en ligne.";return;}
      return reg.update().then(()=>{st.textContent=reg.waiting?"Une mise à jour est disponible.":"Vérification effectuée : aucune mise à jour en attente.";});
    }).catch(()=>{st.textContent="Vérification indisponible hors connexion.";});
  });
  return ()=>{};
}

function route(){
  quitter();
  const h=(location.hash||"#/fluidique").replace(/^#\/?/,"").split("/");
  const onglet=h[0]||"fluidique";
  document.querySelectorAll("[data-onglet]").forEach(a=>{
    if(a.dataset.onglet===onglet)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  });
  try{
    if(onglet==="consignation"){const C=window.ElecConsignation;
      quitter=h[1]==="presse-guidee"||h[1]==="presse-erreurs"?window.ElecConsFluides.scene(main,h[1]==="presse-guidee"?"guidee":"erreurs"):h[1]==="fluides"?C.fluides(main):C.accueil(main);}
    else if(onglet==="symboles"){const S=window.ElecSymbolesFluides;quitter=h[1]==="fluides-jeu"||h[1]==="jeu"?S.jeu(main):S.imagier(main);}
    else if(onglet==="infos")quitter=infos();
    else quitter=h[1]?window.ElecFluidique.ouvrir(main,h[1]):window.ElecFluidique.liste(main);
  }catch(err){
    console.error(err);
    main.innerHTML=`<p class="lead">Cette page n'a pas pu s'afficher. <a href="#/fluidique">Retour aux circuits</a></p>`;
    quitter=()=>{};
  }
  const titres={fluidique:"Circuits",consignation:"Sécurité",symboles:"Symboles",infos:"Informations"};
  const circuit=onglet==="fluidique"&&h[1]?(window.ELEC_FLUIDIQUE.find(c=>c.id===h[1])||{}).titre:null;
  document.title=(circuit||titres[onglet]?(circuit||titres[onglet])+" · ":"")+"Fluide TIIN";
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
route();

/* thème */
document.getElementById("themeToggle").addEventListener("click",()=>{
  const r=document.documentElement;
  const sombre=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
  r.dataset.theme=sombre?"light":"dark";
  try{localStorage.setItem("fluide-theme",r.dataset.theme);}catch(e){}
});

/* état du réseau */
const net=document.getElementById("netStatus");
const majNet=()=>{net.hidden=navigator.onLine;};
addEventListener("online",majNet);addEventListener("offline",majNet);majNet();

/* service worker et proposition de mise à jour */
if("serviceWorker" in navigator&&location.protocol!=="file:"){
  const bar=document.createElement("aside");bar.className="update-bar";bar.hidden=true;bar.setAttribute("aria-live","polite");
  bar.innerHTML='<span>Une mise à jour de Fluide TIIN est prête.</span><button type="button" class="btn btn-primary">Mettre à jour</button><button type="button" class="btn btn-ghost">Plus tard</button>';
  document.body.append(bar);
  let attente=null,accepte=false;
  bar.querySelectorAll("button")[0].onclick=()=>{if(!attente)return;accepte=true;attente.postMessage({type:"ACTIVATE_UPDATE"});};
  bar.querySelectorAll("button")[1].onclick=()=>bar.hidden=true;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(accepte)location.reload();});
  navigator.serviceWorker.register("sw.js").then(reg=>{
    const proposer=()=>{if(reg.waiting&&navigator.serviceWorker.controller){attente=reg.waiting;bar.hidden=false;}};
    proposer();
    reg.addEventListener("updatefound",()=>{const i=reg.installing;i&&i.addEventListener("statechange",()=>{if(i.state==="installed")proposer();});});
  }).catch(()=>{});
}
})();
