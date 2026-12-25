"""Tests de non-régression de Fluide TIIN dans un vrai navigateur (Playwright + Chromium).

Usage, depuis le dossier du projet :
    python -m http.server 8000          (dans un premier terminal)
    python tests/test_app.py            (dans un second terminal)
Option : python tests/test_app.py --captures   enregistre des captures dans tests/captures/
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get("FLUIDE_URL", "http://localhost:8000/")
CAPTURES = "--captures" in sys.argv
resultats = []

def verifie(cond, nom):
    resultats.append((bool(cond), nom))
    print(("  OK  " if cond else "  ÉCHEC ") + nom)

async def etat(pg):
    return (await pg.inner_text("#etat")).strip().lower()

async def appui(pg, texte, duree=150):
    b = pg.locator(".bp", has_text=texte).first
    await b.hover()
    await pg.mouse.down(); await pg.wait_for_timeout(duree); await pg.mouse.up()
    await pg.wait_for_timeout(150)

async def capture(pg, nom):
    if CAPTURES:
        os.makedirs("tests/captures", exist_ok=True)
        await pg.screenshot(path=f"tests/captures/{nom}.png", full_page=True)

async def main():
    async with async_playwright() as p:
        nav = await p.chromium.launch()
        pg = await nav.new_page(viewport={"width": 1280, "height": 860}, accept_downloads=True)
        erreurs = []
        pg.on("pageerror", lambda e: erreurs.append(str(e)))
        pg.on("console", lambda m: erreurs.append(m.text) if m.type == "error" else None)

        print("Symboles : clapets et vannes")
        await pg.goto(BASE + "#/symboles/fluides"); await pg.wait_for_timeout(500)
        # la bille est du côté du passage libre, au fond du V et sans le traverser
        mal = await pg.evaluate("""()=>{const V={d:[1,0],g:[-1,0],h:[0,-1],b:[0,1]},r=[];let n=0;
          document.querySelectorAll('[data-siege]').forEach(s=>{n++;const c=s.nextElementSibling,u=V[s.dataset.siege],p=s.getAttribute('points').split(' ').map(q=>q.split(',').map(Number));
            const B=[+c.getAttribute('cx'),+c.getAttribute('cy')],k=(B[0]-p[1][0])*u[0]+(B[1]-p[1][1])*u[1],R=+c.getAttribute('r');
            if(!(k>=R*1.35&&k<=R*1.5))r.push(s.dataset.siege);});return [n,r.length];}""")
        verifie(mal[0] >= 13 and mal[1] == 0, f"clapets : {mal[0]} billes au fond de leur siège")
        res = await pg.evaluate("""()=>[30,112,113].map(n=>{const s=window.ElecSymbolesFluides.SYM.find(x=>x.n===n);return s.d.toString()}).some(t=>t.includes('"ressort"'))""")
        verifie(not res, "vannes de consignation et de purge : crans, pas de ressort de rappel")

        print("Fluidique")
        async def maintenir(sel, ms):
            b = pg.locator(sel).first
            await b.hover(); await pg.mouse.down(); await pg.wait_for_timeout(ms)
        await pg.goto(BASE + "#/fluidique"); await pg.wait_for_timeout(400)
        verifie(await pg.locator(".carte[href]").count() == 4, "quatre circuits de fluidique")
        await pg.goto(BASE + "#/fluidique/simple-effet"); await pg.wait_for_timeout(300)
        await maintenir(".bp", 900)
        verifie("sortie" in await etat(pg), "simple effet : la tige sort bouton appuyé")
        await pg.mouse.up(); await pg.wait_for_timeout(900)
        verifie("rentrée" in await etat(pg), "simple effet : le ressort rentre la tige")
        await pg.goto(BASE + "#/fluidique/double-effet"); await pg.wait_for_timeout(300)
        await maintenir(".bp", 900)
        verifie("en sortie" in await etat(pg), "double effet : sortie lente, réducteur à 40 %")
        await pg.wait_for_timeout(1700)
        verifie("sortie" in await etat(pg) and "en sortie" not in await etat(pg), "double effet : tige sortie en fin de course")
        await pg.mouse.up(); await pg.wait_for_timeout(100)
        await pg.click("#vanne"); await pg.wait_for_timeout(200)
        verifie("0 bar" in (await pg.inner_text("#planche")), "vanne fermée : manomètre à 0 bar")
        await pg.goto(BASE + "#/fluidique/bistable"); await pg.wait_for_timeout(300)
        await pg.locator(".bp", has_text="14").click(); await pg.wait_for_timeout(1300)
        verifie("sortie" in await etat(pg), "bistable : une impulsion 14 suffit")
        await pg.goto(BASE + "#/fluidique/hydraulique"); await pg.wait_for_timeout(300)
        await pg.click("#pompe")
        await maintenir(".bp >> text=Monter", 1500)
        verifie("montée" in await etat(pg), "hydraulique : la charge monte")
        await pg.mouse.up(); await pg.wait_for_timeout(400)
        verifie("maintenue" in await etat(pg) and "piégée" in (await pg.inner_text("#expl")), "hydraulique : clapet piloté, charge maintenue, pression piégée")
        await capture(pg, "fluidique-hydraulique")
        # le limiteur laisse passer l'huile de la pompe (haut) vers le réservoir (bas), et s'ouvre côté ressort
        f = pg.locator("[data-sens=reservoir]")
        verifie(float(await f.get_attribute("y2")) > float(await f.get_attribute("y1")), "limiteur : la flèche va vers le réservoir")
        await pg.click("#o_clapet"); await pg.wait_for_timeout(600)
        verifie("descente" in await etat(pg), "hydraulique : sans clapet piloté, la charge dérive")
        await pg.click("#o_clapet"); await pg.fill("#r_tarage", "30"); await pg.dispatch_event("#r_tarage", "input")
        await maintenir(".bp >> text=Monter", 600)
        verifie("ne bouge pas" in (await pg.inner_text("#expl")), "hydraulique : limiteur taré trop bas, le vérin ne bouge pas")
        tr = await pg.locator("[data-sens=reservoir]").evaluate("e=>e.parentNode.getAttribute('transform')")
        verifie(tr == "translate(5 0)", "limiteur ouvert : le tiroir se déplace vers le ressort")
        await pg.mouse.up()

        print("Symboles de fluidique")
        await pg.goto(BASE + "#/symboles/fluides"); await pg.wait_for_timeout(400)
        verifie(await pg.locator(".imagier .fiche").count() == 117, "fluidique : 113 symboles et 4 planches de repérage")
        await pg.click('[data-corp="HYD"]'); n_hyd = await pg.locator(".imagier .fiche").count()
        await pg.click('[data-cat="distrib"]')
        verifie(0 < await pg.locator(".imagier .fiche").count() < n_hyd and await pg.locator(".imagier .fiche svg").first.is_visible(), "fluidique : filtres par énergie et par catégorie")
        await pg.click('[data-cat="planches"]')
        verifie(await pg.locator(".sy-planche").count() == 3, "fluidique : planches de repérage hydrauliques")
        await pg.goto(BASE + "#/symboles/fluides-jeu"); await pg.wait_for_timeout(300)
        await pg.locator(".choix button").first.click()
        verifie(await pg.locator(".choix button.juste").count() == 1 and await pg.locator(".question svg").count() == 1, "fluidique : le jeu corrige")

        print("Téléchargements groupés")
        await pg.goto(BASE + "#/symboles/fluides"); await pg.wait_for_timeout(300)
        await pg.click('[data-cat="debit"]')
        async with pg.expect_download() as tel:
            await pg.locator('.lot [data-lot="svg"]').click()
        fichier = await (await tel.value).path()
        import zipfile
        noms = zipfile.ZipFile(fichier).namelist()
        verifie(len(noms) == 6 and noms[0].startswith("fluide-089") and "LICENCE.txt" in noms, "ZIP des symboles de fluidique filtrés, avec licence")
        await pg.goto(BASE + "#/fluidique/double-effet"); await pg.wait_for_timeout(300)
        async with pg.expect_download() as tel:
            await pg.locator('.exporter [data-fmt="svg"]').click()
        verifie((await tel.value).suggested_filename == "fluidique-double-effet-repos.svg", "export SVG d'un schéma de fluidique au repos")

        print("Consignation")
        await pg.goto(BASE + "#/consignation"); await pg.wait_for_timeout(300)
        verifie(await pg.locator("a.niveau").count() == 3, "trois activités de consignation")

        async def k(key):
            await pg.locator(f'[data-k="{key}"]').first.click(); await pg.wait_for_timeout(60)
        async def dernier():
            return (await pg.inner_text("#journal")).split("\n")[0].lower()
        print("Consignation de la presse hydraulique")
        await pg.goto(BASE + "#/consignation/presse-guidee"); await pg.wait_for_timeout(400)
        await k("vp")
        verifie("mise en sécurité" in await dernier(), "presse guidée : purger avant la béquille est refusé")
        for key in ["beq", "pompe", "qm", "v0", "cad:qm", "cad:v0"]:
            await k(key)
        await k("vd"); await pg.wait_for_timeout(1100); await k("vp"); await pg.wait_for_timeout(500)
        for key in ["cad:vd", "cad:vp", "verif", "essaiDem", "essaiLev", "att:B2"]:
            await k(key)
        verifie("sans énergie" in await etat(pg), "presse guidée : plus aucune énergie après dissipation")
        await capture(pg, "presse-guidee")
        await k("travaux"); await pg.wait_for_timeout(7000)
        jj = (await pg.inner_text("#journal")).lower()
        verifie("écrasement" not in jj and "rien ne démarre" in jj, "presse guidée : journée sans incident")
        for key in ["avis", "cad:vd", "cad:vp", "vd", "vp", "cad:qm", "cad:v0", "qm", "v0", "pompe"]:
            await k(key); await pg.wait_for_timeout(80)
        await pg.locator('[data-lev="0"]').hover(); await pg.mouse.down(); await pg.wait_for_timeout(800); await pg.mouse.up(); await pg.wait_for_timeout(200)
        await k("beq")
        verifie("terminée" in (await pg.inner_text("#consigne")).lower(), "presse guidée : déconsignation complète")
        await pg.goto(BASE + "#/consignation/presse-erreurs"); await pg.wait_for_timeout(400)
        for key in ["pompe", "qm", "v0", "cad:qm", "cad:v0", "att:B2"]:
            await k(key)
        await k("travaux"); await pg.wait_for_timeout(7500)
        verifie("accident" in (await pg.inner_text("#docs")).lower() and "accumulateur" in (await pg.inner_text("#journal")).lower(), "presse erreurs : accumulateur non purgé, l'outil descend")
        await pg.locator("#recommencer").click(); await pg.wait_for_timeout(200)
        for key in ["beq", "pompe", "qm", "v0", "cad:qm", "cad:v0", "att:B2"]:
            await k(key)
        await k("travaux"); await pg.wait_for_timeout(7500)
        verifie("sur la béquille" in (await pg.inner_text("#journal")).lower() and "accident" not in (await pg.inner_text("#docs")).lower(), "presse erreurs : la béquille arrête l'outil")

        await pg.goto(BASE + "#/consignation/fluides"); await pg.wait_for_timeout(300)
        await pg.click("#fuite")
        v0 = (await pg.inner_text("#verdictFl")).lower()
        await pg.click('[data-n="R1"]')
        v1 = (await pg.inner_text("#verdictFl")).lower()
        verifie("atteint la zone" in v0 and "reste hors pression" in v1, "fluides : la purge intermédiaire protège en cas de fuite")

        print("Largeur téléphone (360 px)")
        await pg.set_viewport_size({"width": 360, "height": 780})
        for route in ["#/fluidique", "#/fluidique/simple-effet", "#/fluidique/double-effet", "#/fluidique/bistable", "#/fluidique/hydraulique", "#/symboles/fluides", "#/symboles/fluides-jeu", "#/consignation", "#/consignation/fluides", "#/consignation/presse-guidee", "#/consignation/presse-erreurs", "#/infos"]:
            await pg.goto(BASE + route); await pg.wait_for_timeout(300)
            deborde = await pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
            verifie(not deborde, f"pas de défilement horizontal sur {route}")

        verifie(not erreurs, "aucune erreur JavaScript" + (" : " + " | ".join(erreurs[:3]) if erreurs else ""))
        await nav.close()

    echecs = [n for ok, n in resultats if not ok]
    print(f"\n{len(resultats) - len(echecs)} vérifications réussies sur {len(resultats)}.")
    sys.exit(1 if echecs else 0)

asyncio.run(main())
