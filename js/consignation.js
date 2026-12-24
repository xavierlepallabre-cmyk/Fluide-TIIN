/* Fluide TIIN — Consignation des fluides : accueil, quatre opérations et niveaux d'isolement.
   Référence : INRS ED 6109 « Consignations et déconsignations », 3e éd., 2020.
   La presse hydraulique est dans consignation-fluides.js. Aucun résultat n'est enregistré. */
(function(){
"use strict";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const tete=(titre,lead,retour)=>`${retour?`<a class="retour" href="${retour}">← Sécurité</a>`:""}
  <div class="page-head"><div>${retour?"":`<p class="tag"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>Consignation</p>`}
  <h1>${esc(titre)}</h1>${lead?`<p class="lead">${lead}</p>`:""}</div>`;

const FLUIDES={
    etapes:[
      ["Séparation","Fermer toutes les arrivées de fluide (vannes), y compris les circuits auxiliaires, après avoir arrêté ce qui met le fluide en mouvement : pompe, compresseur, ventilateur."],
      ["Dissipation","Vidanger pour évacuer le fluide, purger pour ramener à la pression atmosphérique. Purge en partie basse pour un fluide plus lourd que l'air, en partie haute pour un fluide plus léger. Le jet est dirigé vers une zone sans personne."],
      ["Condamnation","Cadenasser les vannes de séparation en position fermée et les purges en position ouverte, avec une signalisation visible."],
      ["Vérification","Contrôler l'absence de pression et de fluide. L'absence d'écoulement ne suffit pas : on vérifie que la purge n'est pas bouchée (manomètre, purge témoin)."]
    ],
    niveaux:[
      {id:"R0",titre:"Une vanne fermée",verdict:"insuffisant",
       txt:"Une vanne seule peut fuir. Le fluide sous pression arrive alors dans la zone de travail. Ce n'est acceptable que si une légère fuite ne présente aucun risque."},
      {id:"R1",titre:"Deux vannes et une purge intermédiaire ouverte",verdict:"isolement renforcé",
       txt:"Si la vanne amont fuit, le fluide s'échappe par la purge ouverte au lieu de passer la seconde vanne. La purge doit être condamnée ouverte et ne pas se boucher."},
      {id:"R2",titre:"Vanne, purge et joint plein",verdict:"isolement renforcé",
       txt:"Un joint plein (type « queue de poêle », visible de l'extérieur) ferme la conduite : rien ne peut passer, même si la vanne fuit."},
      {id:"R3",titre:"Tronçon démonté",verdict:"séparation franche",
       txt:"La conduite est physiquement interrompue (tronçon déposé ou décalé). Le fluide ne peut plus atteindre l'équipement."}
    ],
    nucleaire:"Sur un site nucléaire, la consignation des fluides suit en plus les règles de l'exploitant (régime de consignation, autorisation de travail, gestion des effluents vidangés vers les réseaux prévus). Applique toujours la procédure du site."
  };

function accueil(main){
  const cartes=[
    ["presse-guidee","Presse hydraulique · procédure guidée","Intervenir sous l'outil : béquille, séparation électrique et hydraulique, purge de l'accumulateur et du vérin, vérification, puis remise en service.","Fluides et mécanique · pas à pas"],
    ["presse-erreurs","Presse hydraulique · mode erreurs","Ordre libre. Un redémarrage, un levier manœuvré sur un accumulateur encore chargé et un clapet qui fuit testent ta consignation.","Fluides et mécanique · mise à l'épreuve"],
    ["fluides","Consignation des fluides","Vannes, purges, joint plein : comment isoler une conduite sous pression, avec un schéma interactif.","INRS ED 6109"]
  ];
  const grille=(l)=>`<div class="niveaux">${l.map(([id,t,r,n])=>`<a class="niveau" href="#/consignation/${id}"><span class="num">${esc(n)}</span><h2>${esc(t)}</h2><p class="lead" style="margin:0">${esc(r)}</p><span style="font-weight:600;color:var(--brand-text);font-size:14px">Ouvrir →</span></a>`).join("")}</div>`;
  main.innerHTML=`<div class="page-head"><div><p class="tag"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>Sécurité</p>
    <h1>Consigner les fluides</h1><p class="lead">Avant de travailler sur un équipement, on maîtrise toutes ses énergies : la pression, le poids des parties mobiles et l'alimentation électrique.</p></div></div>
    ${grille(cartes)}
    <p class="astuce" style="margin-top:16px">Référence : INRS ED 6109 « Consignations et déconsignations », 3e édition, 2020. Ces activités entraînent au raisonnement : elles ne remplacent ni la formation, ni la procédure de ton entreprise. Consignation électrique : dans <a href="../elec-tiin/index.html#/consignation">Élec TIIN</a>.</p>`;
  return ()=>{};
}

function fluides(main){
  const Fd=FLUIDES;let niv="R0",fuite=false;
  main.innerHTML=tete("Consignation des fluides","Eau, vapeur, air comprimé, huile, gaz : un fluide sous pression peut blesser, brûler ou contaminer. La démarche ressemble à la consignation électrique, avec une étape en plus : dissiper l'énergie et le fluide restants.","#/consignation")+`</div>
    <section class="bloc" style="margin-bottom:16px"><h2>Les quatre opérations (INRS ED 6109)</h2>
      <ol class="etapes-fl">${Fd.etapes.map(([t,x],i)=>`<li><span class="n">${i+1}</span><div><b>${esc(t)}</b><p>${esc(x)}</p></div></li>`).join("")}</ol>
      <p class="astuce">L'ordre peut être adapté après analyse des risques, selon l'installation. Seul le chargé de consignation peut déclarer l'équipement déconsigné.</p></section>
    <section class="bloc" style="margin-bottom:16px"><h2>Choisir le bon isolement</h2>
      <div class="filtres" role="group" aria-label="Niveau d'isolement">${Fd.niveaux.map(n=>`<button type="button" data-n="${n.id}" aria-pressed="${n.id===niv}">${esc(n.titre)}</button>`).join("")}</div>
      <div class="feuille" style="padding:8px"><svg id="conduite" viewBox="0 40 640 180" role="img" aria-label="Conduite isolée"></svg></div>
      <div class="actions" style="margin-top:10px"><button type="button" class="btn btn-danger" id="fuite">Simuler une fuite de la vanne amont</button></div>
      <div class="verdict" id="verdictFl"></div></section>
    <section class="bloc"><h2>Sur un site nucléaire</h2><p>${esc(Fd.nucleaire)}</p></section>`;
  const svg=main.querySelector("#conduite");
  const el=(t,a)=>window.ElecFluide.el(t,a,svg);
  function dessiner(){
    svg.innerHTML="";
    const n=Fd.niveaux.find(x=>x.id===niv);
    const purge=niv!=="R0",v2=niv==="R1",joint=niv==="R2",demonte=niv==="R3";
    // états des tronçons
    const B=fuite?(purge?"purge":"plein"):"vide";       // entre V1 et l'aval
    const Cq=fuite&&!purge?"plein":"vide";                // vers l'équipement
    const col=s=>s==="plein"?"var(--neutre)":s==="purge"?"var(--neutre)":"var(--paper)";
    // source
    el("rect",{x:14,y:70,width:80,height:70,rx:8,class:"fl-cuve"});
    el("text",{x:54,y:100,"text-anchor":"middle",class:"fl-txt"}).textContent="Réseau";
    el("text",{x:54,y:118,"text-anchor":"middle",class:"fl-txt"}).textContent="6 bar";
    // tronçon A (toujours sous pression)
    el("rect",{x:94,y:96,width:96,height:18,class:"fl-tube",style:"fill:var(--neutre)"});
    // V1
    vanne(200,105,"V1",true,fuite);
    // tronçon B
    const finB=demonte?380:(joint?400:400);
    el("rect",{x:218,y:96,width:(demonte?370:finB)-218,height:18,class:"fl-tube",style:`fill:${col(B)}`});
    if(purge){ // purge intermédiaire ouverte
      el("rect",{x:286,y:114,width:12,height:46,class:"fl-tube",style:`fill:${col(B==="purge"?"plein":"vide")}`});
      vanneV(292,168,"Purge ouverte");
      if(B==="purge")el("path",{d:"M292 186 q-4 12 0 22 M286 190 q-6 10 -2 20 M298 190 q6 10 2 20",class:"fl-goutte"});
    }
    if(v2)vanne(410,105,"V2",true,false);
    if(joint){el("rect",{x:401,y:84,width:9,height:42,class:"fl-joint"});el("rect",{x:398,y:58,width:15,height:28,rx:3,class:"fl-joint"});
      el("text",{x:405,y:52,"text-anchor":"middle",class:"fl-txt petit"}).textContent="joint plein";}
    if(demonte){el("text",{x:420,y:86,"text-anchor":"middle",class:"fl-txt petit"}).textContent="tronçon déposé";
      el("path",{d:"M372 92v26M468 92v26",class:"fl-bride"});}
    // tronçon C vers l'équipement
    const dC=demonte?470:(v2?428:410);
    el("rect",{x:dC,y:96,width:520-dC,height:18,class:"fl-tube",style:`fill:${col(Cq)}`});
    // équipement et zone de travail
    el("rect",{x:520,y:62,width:100,height:86,rx:10,class:"fl-equip"+(Cq==="plein"?" danger":"")});
    el("text",{x:570,y:98,"text-anchor":"middle",class:"fl-txt"}).textContent="Équipement";
    el("text",{x:570,y:116,"text-anchor":"middle",class:"fl-txt petit"}).textContent=Cq==="plein"?"SOUS PRESSION":"zone de travail";
    const v=main.querySelector("#verdictFl");
    const danger=Cq==="plein";
    v.className="verdict "+(fuite?(danger?"ko":"ok"):"");
    v.innerHTML=`<b>${esc(n.titre)} · ${esc(n.verdict)}</b><span>${esc(n.txt)}</span>${fuite?`<span><b>${danger?"Avec la fuite, le fluide sous pression atteint la zone de travail.":"Avec la fuite, la zone de travail reste hors pression."}</b></span>`:""}`;
    main.querySelector("#fuite").textContent=fuite?"Arrêter la fuite":"Simuler une fuite de la vanne amont";
  }
  function vanne(x,y,lab,fermee,fuit){ // vanne en « nœud papillon », cadenas si fermée
    el("path",{d:`M${x-16} ${y-14}L${x+16} ${y+14}V${y-14}L${x-16} ${y+14}Z`,class:"fl-vanne"+(fermee?" fermee":"")});
    el("line",{x1:x,y1:y,x2:x,y2:y-28,class:"fl-tige"});el("line",{x1:x-10,y1:y-28,x2:x+10,y2:y-28,class:"fl-tige"});
    el("text",{x:x,y:y+34,"text-anchor":"middle",class:"fl-txt petit"}).textContent=lab+(fermee?" fermée, cadenassée":"");
    if(fuit)el("path",{d:`M${x+18} ${y-4}l10 -6M${x+18} ${y+4}l10 6`,class:"fl-goutte"});
  }
  function vanneV(x,y,lab){
    el("path",{d:`M${x-12} ${y-10}L${x+12} ${y+10}H${x-12}L${x+12} ${y-10}Z`,class:"fl-vanne"});
    el("text",{x:x+18,y:y+4,class:"fl-txt petit"}).textContent=lab+", cadenassée";
  }
  main.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{niv=b.dataset.n;main.querySelectorAll("[data-n]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));dessiner();});
  main.querySelector("#fuite").onclick=()=>{fuite=!fuite;dessiner();};
  dessiner();
  return ()=>{};
}

window.ElecConsignation={accueil,fluides};
})();
