"""Teste automate și de regresie pentru copia de lucru app/index.html.

Rulare: python teste/test_app.py   (rezultate în teste/rezultate_app.json)
Fiecare test: maximum 60 s, context izolat, server AI simulat.
Ieșire cu cod 1 dacă cel puțin un test eșuează.
"""
import asyncio
import io
import json
import sys

from PIL import Image, ImageChops

from cadru import AI, BAZA, HDR, RADACINA, ai_ok, ruleaza, verifica

APP = f"{BAZA}/app/index.html"
ORIGINAL = f"{BAZA}/arhiva/BINGO_v07_telefon.html"

DATE_V07 = {  # format real salvat de v0.7 (valori text din input-uri)
    "lang": "ro", "car": {"make": "Dacia", "model": "Logan", "year": "2015", "km": "120000"},
    "name": "Max", "endpoint": "https://ai.exemplu.test/api/chat", "rca": "2027-01-15",
    "itp": "2026-12-30", "rov": "2027-03-01", "oil": "110000", "interval": "15000", "xp": 30,
    "camp_viitor": "se păstrează",
}


async def seteaza(pg, url=APP, date=None, brut=None, backup=None):
    await pg.goto(url)
    await pg.evaluate("""([d, b, bk]) => { localStorage.clear();
        if (b !== null) localStorage.setItem('bingo06', b);
        else if (d) localStorage.setItem('bingo06', JSON.stringify(d));
        if (bk) localStorage.setItem('bingo06_backup', JSON.stringify(bk)); }""", [date, brut, backup])
    await pg.goto(url)
    # Testele funcționale pornesc după ce utilizatorul sare peste ecranul de pornire.
    if await pg.is_visible('#skipIntro'):
        await pg.click('#skipIntro')


async def stocat(pg, cheie="bingo06"):
    return await pg.evaluate("k => JSON.parse(localStorage.getItem(k))", cheie)


# ---------------- BIN-10: stocare și validare ----------------

async def test_date_corupte_fara_backup(pg, ctx):
    await seteaza(pg, brut="{corupt")
    aviz = await pg.text_content("#notice")
    verifica(await pg.is_visible("#notice") and "deteriorate" in aviz, f"aviz lipsă: {aviz!r}")
    verifica(await pg.evaluate("localStorage.getItem('bingo06_corupt')") == "{corupt", "conținutul corupt nu a fost păstrat")
    await pg.click("text=Continuă")
    verifica(await pg.is_visible("#profile"), "aplicația nu răspunde după date corupte")
    return {"aviz": aviz}


async def test_date_corupte_restaurate_din_backup(pg, ctx):
    await seteaza(pg, brut="[1,2", backup=DATE_V07)
    verifica(await pg.is_visible("#app"), "aplicația nu a pornit cu datele restaurate")
    verifica("DACIA" in await pg.text_content("#car"), "profilul nu a fost restaurat")
    return {"aviz": await pg.text_content("#notice")}


async def test_compatibilitate_format_v07(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    verifica(await pg.is_hidden("#notice"), "aviz afișat pentru date valide")
    verifica(await pg.text_content("#car") == "DACIA · LOGAN · 2015", "profil afișat greșit")
    verifica(await pg.text_content("#agentTitle") == "Asistent Max", "numele asistentului pierdut")
    verifica(await pg.text_content("#xp") == "0" and (await stocat(pg))["xp"] == 30, "punctaj anterior pierdut sau transferat")
    verifica("125.000" in await pg.text_content("#nextOil"), "calcul ulei greșit")
    verifica(await pg.input_value("#rca") == "2027-01-15", "data RCA pierdută")
    await pg.click("text=Revizii"); await pg.fill("#interval", "15000"); await pg.dispatch_event("#interval", "change")
    d = await stocat(pg)
    verifica(d.get("camp_viitor") == "se păstrează", "câmp necunoscut șters la salvare")
    verifica(d["car"]["km"] == "120000" and d["oil"] == "110000", "format modificat")
    return {"chei_pastrate": sorted(d)}


async def test_valori_invalide_in_stocare(pg, ctx):
    rau = {"lang": "xx", "car": {"make": "Opel", "model": "Astra", "year": "-5", "km": "abc"},
           "rca": "nu-e-data", "itp": "2026-02-30", "interval": "5", "xp": -3, "chat": "nu"}
    await seteaza(pg, date=rau)
    aviz = await pg.text_content("#notice")
    for cuv in ["an fabricație", "kilometraj", "RCA", "ITP", "interval ulei"]:
        verifica(cuv in aviz, f"valoarea invalidă „{cuv}” nu este semnalată")
    verifica(await pg.text_content("#car") == "OPEL · ASTRA", "profilul valid nu este afișat")
    verifica(await pg.text_content("#xp") == "0", "XP negativ acceptat")
    return {"aviz": aviz}


async def test_validare_profil(pg, ctx):
    await pg.goto(APP)
    await pg.click("text=Continuă"); await pg.wait_for_selector("#profile:not(.hidden)", timeout=10000)
    await pg.fill("#make", "Volvo"); await pg.fill("#model", "XC60"); await pg.fill("#year", "-5"); await pg.fill("#km", "-100")
    await pg.click("text=Salvează și continuă")
    err = await pg.text_content("#profileErr")
    verifica(await pg.is_visible("#profile") and "anul" in err and "kilometrajul" in err, f"validare lipsă: {err!r}")
    verifica(await pg.evaluate("JSON.parse(localStorage.bingo06||'{}').car") is None, "profil invalid salvat")
    await pg.fill("#make", ""); await pg.fill("#model", ""); await pg.fill("#year", ""); await pg.fill("#km", "")
    await pg.click("text=Salvează și continuă")
    verifica("marca" in await pg.text_content("#profileErr"), "profil gol acceptat")
    await pg.fill("#make", "Volvo"); await pg.fill("#year", "2018"); await pg.fill("#km", "90000")
    await pg.click("text=Salvează și continuă")
    verifica(await pg.is_visible("#profile"), "modelul lipsește")
    await pg.fill("#model", "XC60")
    await pg.click("text=Salvează și continuă")
    verifica(await pg.is_visible("#app"), "profil valid respins")
    verifica((await stocat(pg))["car"] == {"make": "VOLVO", "model": "XC60", "year": "2018", "km": "90000"}, "profil salvat greșit")
    return {"mesaj_eroare": err}


async def test_editare_profil(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.click("text=Setări"); await pg.click("text=Editează profilul mașinii")
    verifica(await pg.input_value("#km") == "120000", "câmpuri neprecompletate")
    await pg.fill("#km", "125500"); await pg.click("text=Salvează și continuă")
    d = await stocat(pg)
    verifica(d["car"]["km"] == "125500" and d["car"]["make"] == "DACIA", "editare nesalvată")


async def test_validare_intretinere_si_documente(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.click("text=Revizii")
    await pg.fill("#interval", "50"); await pg.dispatch_event("#interval", "change")
    verifica("intervalul" in await pg.text_content("#oilErr"), "interval invalid nesemnalat")
    verifica((await stocat(pg))["interval"] == "15000", "interval invalid salvat")
    await pg.fill("#interval", "12000"); await pg.dispatch_event("#interval", "change")
    verifica(await pg.text_content("#oilErr") == "" and (await stocat(pg))["interval"] == "12000", "interval valid respins")
    await pg.click("text=Acte"); await pg.fill("#itp", "2027-06-01"); await pg.dispatch_event("#itp", "change")
    verifica((await stocat(pg))["itp"] == "2027-06-01", "data ITP nesalvată")


async def test_localstorage_indisponibil(pg, ctx):
    await ctx.add_init_script("""for (const m of ['getItem','setItem','removeItem'])
        Storage.prototype[m] = () => { throw new DOMException('blocat', 'SecurityError') };""")
    await pg.goto(APP)
    verifica("nu este disponibilă" in await pg.text_content("#notice"), "lipsă aviz stocare indisponibilă")
    await pg.click("text=Continuă"); await pg.wait_for_selector("#profile:not(.hidden)", timeout=10000)
    await pg.fill("#make", "Skoda"); await pg.fill("#model", "Fabia"); await pg.fill("#year","2010"); await pg.fill("#km","0"); await pg.click("text=Salvează și continuă")
    verifica(await pg.is_visible("#app") and "SKODA" in await pg.text_content("#car"), "aplicația nu funcționează în memorie")


async def test_cota_depasita(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.evaluate("""() => { window._set = Storage.prototype.setItem;
        Storage.prototype.setItem = function () { throw new DOMException('plin', 'QuotaExceededError') }; }""")
    await pg.click("text=Revizii"); await pg.fill("#oil", "111000"); await pg.dispatch_event("#oil", "change")
    aviz = await pg.text_content("#notice")
    verifica("plin" in aviz, f"lipsă aviz cotă: {aviz!r}")
    await pg.evaluate("() => { Storage.prototype.setItem = window._set; }")
    await pg.fill("#oil", "112000"); await pg.dispatch_event("#oil", "change")
    verifica(await pg.is_hidden("#notice") and (await stocat(pg))["oil"] == "112000", "salvarea nu s-a reluat")
    return {"aviz": aviz}


async def test_copie_de_siguranta(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.click("text=Revizii"); await pg.fill("#oil", "113000"); await pg.dispatch_event("#oil", "change")
    verifica(await stocat(pg) == await stocat(pg, "bingo06_backup"), "copia de siguranță nu este actualizată")


async def test_istoric_chat_pastrat(pg, ctx):
    trimise = []

    async def ai(route):
        trimise.append(json.loads(route.request.post_data)); await ai_ok(route, "răspuns")
    await pg.route(AI, ai)
    await seteaza(pg, date=DATE_V07)
    await pg.click("#msg")
    for i, m in enumerate(["unu", "doi"], start=1):
        await pg.fill("#msg", m); await pg.click("#chatForm button")
        await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= %d" % (1 + 2 * i))
    await pg.reload()
    n = await pg.locator("#chat .bubble").count()
    verifica(n == 5, f"conversația nu a fost păstrată ({n} mesaje)")
    await pg.click("#msg")
    await pg.fill("#msg", "trei"); await pg.click("#chatForm button")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 7")
    verifica(len(trimise[-1]["history"]) == 4, "istoricul nu este trimis după reîncărcare")
    return {"mesaje_dupa_reincarcare": n}


async def _import(pg, continut, accepta=True):
    pg.once("dialog", lambda d: asyncio.ensure_future(d.accept() if accepta else d.dismiss()))
    await pg.click("text=Setări")
    await pg.set_input_files("#importFile", files=[{"name": "date.json", "mimeType": "application/json",
                                                     "buffer": continut.encode()}])
    if accepta:
        await pg.wait_for_function("document.getElementById('settingsStatus').textContent !== ''", timeout=5000)
    else:
        await pg.wait_for_timeout(500)


async def test_import_valid(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    nou = {**DATE_V07, "car": {"make": "BMW", "model": "X3", "year": "2020", "km": "50000"}}
    await _import(pg, json.dumps(nou))
    verifica("importate" in await pg.text_content("#settingsStatus"), "import neconfirmat")
    verifica("BMW" in await pg.text_content("#car") and (await stocat(pg))["car"]["make"] == "BMW", "import nesalvat")


async def test_import_invalid_nu_modifica(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await _import(pg, "{x invalid")
    verifica("invalid" in await pg.text_content("#settingsStatus"), "eroare import nesemnalată")
    verifica((await stocat(pg))["car"]["make"] == "Dacia", "datele au fost modificate")


async def test_import_anulat_nu_modifica(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await _import(pg, json.dumps({**DATE_V07, "name": "Altul"}), accepta=False)
    verifica((await stocat(pg))["name"] == "Max", "importul anulat a modificat datele")


# ---------------- regresie: funcțiile existente ----------------

async def test_regresie_flux_initial(pg, ctx):
    await pg.goto(APP)
    await pg.click("text=Continuă")
    verifica(await pg.is_hidden("#intro") and await pg.is_visible("#profile"), "profilul nu se deschide direct")
    await pg.wait_for_selector("#profile:not(.hidden)", timeout=10000)
    await pg.fill("#make", "Volvo"); await pg.fill("#model", "XC60"); await pg.fill("#year", "2018"); await pg.fill("#km", "90000")
    await pg.click("text=Salvează și continuă")
    verifica(await pg.text_content("#car") == "VOLVO · XC60 · 2018", "profil neafișat")
    await pg.reload()
    verifica(await pg.is_visible("#app"), "profil nepăstrat")


async def test_regresie_taburi(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    verifica(await pg.is_visible("#garage"), "Garajul nu este ecranul inițial")
    for tab, sec in [("Acte", "docs"), ("Revizii", "maintenance"), ("Piese", "parts"),
                     ("Setări", "settings"), ("AI", "assistant"), ("Garaj", "garage")]:
        await pg.click("#msg" if sec=="assistant" else f"nav >> text={tab}")
        verifica(await pg.is_visible(f"#{sec}"), f"tabul {tab} nu se afișează")


async def test_harta_si_bara_ai(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await ctx.route("https://www.google.com/maps/**",lambda r:r.fulfill(status=200,body="Harta de test"))
    verifica(not await pg.locator('nav [data-on="click:tab:assistant"]').count(), "buton AI vechi")
    async with ctx.expect_page(timeout=8000) as popup:
        await pg.tap('#openMap')
    url = (await popup.value).url
    verifica(url=="https://www.google.com/maps/search/?api=1&query=service%20auto", "căutare incorectă sau date private în căutare")
    await pg.tap('nav >> text=Revizii')
    await pg.tap('#msg')
    verifica(await pg.is_visible('#assistant'), "asistentul nu se deschide din Revizii")
    verifica(await pg.evaluate("document.getElementById('chatForm').getBoundingClientRect().bottom<=document.querySelector('nav').getBoundingClientRect().top"),"bara acoperă navigarea")


async def test_regresie_ulei(pg, ctx):
    await seteaza(pg, date={"lang": "ro", "car": {"make": "A"}})
    await pg.click("text=Revizii"); await pg.fill("#oil", "150000"); await pg.dispatch_event("#oil", "change")
    t = await pg.text_content("#nextOil")
    verifica(t == "Următorul schimb de ulei estimat: 160.000 km", t)


async def test_regresie_cautare_google(pg, ctx):
    # Verificăm chiar adresa deschisă prin window.open, fără a contacta Google din CI.
    await ctx.route("https://www.google.com/search?*", lambda r: r.fulfill(status=200, body="OK"))
    await seteaza(pg, date=DATE_V07)
    await pg.click("text=Piese"); await pg.fill("#partQuery", "filtru ulei")
    async with ctx.expect_page(timeout=10000) as info:
        await pg.click("text=Caută pe Google")
    url = (await info.value).url
    verifica("google.com/search" in url and "Dacia" in url and "filtru" in url, url)
    return {"url": url[:120]}


async def test_regresie_chat_contract_xp_xss(pg, ctx):
    trimise = []

    async def ai(route):
        trimise.append(json.loads(route.request.post_data)); await ai_ok(route, "<img src=x onerror=alert(1)>")
    await pg.route(AI, ai)
    await seteaza(pg, date={**DATE_V07, "xp": 0})
    await pg.click("#msg")
    await pg.fill("#msg", "salut"); await pg.click("#chatForm button")
    await pg.wait_for_function("document.querySelector('#chat .bubble:last-child').textContent.startsWith('<img')",timeout=10000)
    verifica(await pg.text_content("#xp") == "0", "puncte acordate pentru chat")
    verifica(sorted(trimise[0]) == ["car", "history", "message"], f"contract modificat: {sorted(trimise[0])}")
    verifica(await pg.locator("#chat img").count() == 0, "XSS: HTML interpretat")


async def test_regresie_offline_mesaj(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await ctx.set_offline(True)
    await pg.click("#msg")
    await pg.fill("#msg", "x"); await pg.click("#chatForm button")
    t = await pg.locator("#chat .bubble").last.text_content()
    await ctx.set_offline(False)
    verifica(t.startswith("Ești offline"), t)


async def test_regresie_export(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.click("text=Setări")
    async with pg.expect_download(timeout=10000) as info:
        await pg.click("text=Exportă datele JSON")
    d = await info.value
    continut = json.loads(open(await d.path(), encoding="utf-8").read())
    verifica(d.suggested_filename == "bingo-date.json" and continut["car"]["make"] == "Dacia", "export greșit")


# Garajul și meniul inferior au un design nou. Verificăm încadrarea fiecărei file,
# poziția meniului și stabilitatea vizuală la revenire, la trei dimensiuni.
async def test_regresie_design_mobil(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    for width in [320, 393, 820]:
        await pg.set_viewport_size({"width":width, "height":760})
        for dest in ["garage","assistant","docs","maintenance","parts","settings"]:
            selector = "#msg" if dest=="assistant" else f'nav [data-on="click:tab:{dest}"]'
            await pg.tap(selector)
            verifica(await pg.is_visible("#"+dest) and await pg.locator("#app section:visible").count()==1, dest)
            if dest=="assistant":
                verifica(await pg.is_visible("#chatForm.selected"), "bară AI inactivă")
            else:
                verifica(await pg.get_attribute(selector,"aria-current") == "page", "filă activă lipsă")
            test = await pg.evaluate("""() => {
              const nav = document.querySelector("nav").getBoundingClientRect();
              return document.documentElement.scrollWidth <= innerWidth && nav.bottom === innerHeight &&
                [...document.querySelectorAll("nav button")].every(e=>{
                  const b=e.getBoundingClientRect();
                  return b.left>=0 && b.right<=innerWidth && b.width>=48 && b.height>=48 && e.scrollWidth<=e.clientWidth;
                })
            }""")
            verifica(test, f"depășire sau buton prea mic la {width}px în {dest}")
        await pg.click("nav >> text=Garaj")
        a=await pg.screenshot(full_page=True,animations="disabled")
        await pg.click("#msg");await pg.click("nav >> text=Garaj")
        b=await pg.screenshot(full_page=True,animations="disabled")
        verifica(a==b, f"Garajul s-a deplasat la {width}px")
    return {"sectiuni":6, "latimi":[320,393,820]}


# ---------------- BIN-8: Android (tastatură, vizor, zone sigure) ----------------

async def _numara_cereri(pg):
    trimise = []

    async def ai(route):
        trimise.append(json.loads(route.request.post_data)); await ai_ok(route, "răspuns")
    await pg.route(AI, ai)
    return trimise


async def test_android_enter_trimite(pg, ctx):
    trimise = await _numara_cereri(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.click("#msg")
    await pg.fill("#msg", "salut"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 3", timeout=10000)
    verifica(len(trimise) == 1 and await pg.input_value("#msg") == "", f"Enter nu trimite ({len(trimise)} cereri)")


async def test_android_buton_o_singura_cerere(pg, ctx):
    trimise = await _numara_cereri(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.click("#msg")
    await pg.fill("#msg", "salut"); await pg.click("#chatForm button")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 3", timeout=10000)
    await pg.wait_for_timeout(300)
    verifica(len(trimise) == 1, f"butonul a trimis {len(trimise)} cereri")


async def test_android_raspuns_in_vizor(pg, ctx):
    await _numara_cereri(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.click("#msg")
    for i in range(12):
        await pg.fill("#msg", f"mesaj {i}"); await pg.press("#msg", "Enter")
        await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= %d" % (3 + 2 * i), timeout=10000)
    h = pg.viewport_size["height"]
    camp = await pg.locator("#msg").bounding_box()
    ultim = await pg.locator("#chat .bubble").last.bounding_box()
    verifica(0 <= camp["y"] and camp["y"] + camp["height"] <= h, f"câmpul de mesaj e în afara ecranului (y={camp['y']:.0f}, ecran={h})")
    verifica(ultim["y"] >= 0 and ultim["y"] + ultim["height"] <= h, "ultimul răspuns nu este vizibil")
    return {"camp_y": round(camp["y"]), "ecran": h}


async def test_android_tastatura_mica(pg, ctx):
    await _numara_cereri(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.set_viewport_size({"width": 412, "height": 420})  # ecran redus ca de tastatura virtuală
    await pg.click("#msg")
    for i in range(4):
        await pg.fill("#msg", f"m{i}"); await pg.press("#msg", "Enter")
        await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= %d" % (3 + 2 * i), timeout=10000)
    camp = await pg.locator("#msg").bounding_box()
    verifica(camp["y"] + camp["height"] <= 420, "câmpul nu rămâne vizibil cu tastatura deschisă")


async def test_android_enter_cautare_piese(pg, ctx):
    # Verificăm chiar adresa deschisă prin window.open, fără a contacta Google din CI.
    await ctx.route("https://www.google.com/search?*", lambda r: r.fulfill(status=200, body="OK"))
    await seteaza(pg, date=DATE_V07)
    await pg.click("text=Piese"); await pg.fill("#partQuery", "alternator")
    async with ctx.expect_page(timeout=10000) as info:
        await pg.press("#partQuery", "Enter")
    verifica("alternator" in (await info.value).url, "Enter nu pornește căutarea")


async def test_android_atribute(pg, ctx):
    await pg.goto(APP)
    vp = await pg.get_attribute("meta[name=viewport]", "content")
    verifica("interactive-widget=resizes-content" in vp and "viewport-fit=cover" in vp, vp)
    verifica(await pg.get_attribute("#msg", "enterkeyhint") == "send", "enterkeyhint lipsă")
    css = await pg.evaluate("[...document.styleSheets].map(s=>[...s.cssRules].map(r=>r.cssText).join(' ')).join(' ')")
    verifica("safe-area-inset-bottom" in css, "zonele sigure (safe-area) nu sunt tratate")


# ---------------- BIN-7: chat (timeout, concurență, erori, Worker) ----------------

async def test_chat_fara_cereri_simultane(pg, ctx):
    trimise = []

    async def lent(route):
        trimise.append(json.loads(route.request.post_data)); await asyncio.sleep(1.2); await ai_ok(route, "r")
    await pg.route(AI, lent)
    await seteaza(pg, date=DATE_V07)
    await pg.click("#msg")
    await pg.fill("#msg", "a"); await pg.press("#msg", "Enter")
    verifica(await pg.is_disabled("#chatForm button"), "butonul nu este blocat în timpul cererii")
    for m in "bc":
        await pg.fill("#msg", m); await pg.press("#msg", "Enter")
    await pg.wait_for_function("!document.querySelector('#chatForm button').disabled", timeout=10000)
    verifica(len(trimise) == 1, f"{len(trimise)} cereri simultane")
    verifica(await pg.input_value("#msg") == "c", "mesajul scris în timpul așteptării s-a pierdut")
    await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 5", timeout=10000)
    verifica(len(trimise) == 2 and len(trimise[1]["history"]) == 2, "al doilea mesaj nu include istoricul")


async def test_chat_timeout_30s(pg, ctx):
    blocate = []
    await pg.route(AI, lambda route: blocate.append(route))  # serverul nu răspunde niciodată
    await seteaza(pg, date=DATE_V07)
    await pg.click("#msg")
    await pg.fill("#msg", "e cineva?"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 3", timeout=40000)
    t = await pg.locator("#chat .bubble").last.text_content()
    verifica("30 de secunde" in t, t)
    verifica(await pg.text_content("#state") == "" and not await pg.is_disabled("#chatForm button"), "starea nu a fost resetată")
    for route in blocate:
        await route.abort()
    return {"mesaj": t}


async def test_chat_erori_in_romana(pg, ctx):
    cazuri = [
        (429, json.dumps({"error": {"code": "limita_ai", "message": "Limita zilnică gratuită pentru AI a fost atinsă. Încearcă din nou mâine."}}), "Limita zilnică"),
        (401, "", "Cod de acces"),
        (500, "<html>eroare</html>", "problemă temporară"),
        (200, "nu e json", "format necunoscut"),
        (200, json.dumps({"reply": ""}), "format necunoscut"),
        (None, None, "Nu s-a putut contacta"),
    ]
    stare = {"i": 0}

    async def h(route):
        st, corp, _ = cazuri[stare["i"]]
        if st is None:
            return await route.abort()
        await route.fulfill(status=st, body=corp, headers=HDR, content_type="application/json")
    await pg.route(AI, h)
    await seteaza(pg, date=DATE_V07)
    gasite = []
    for i, (_, _, asteptat) in enumerate(cazuri):
        stare["i"] = i
        await pg.click("#msg")
        await pg.fill("#msg", f"m{i}"); await pg.press("#msg", "Enter")
        await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= %d" % (3 + 2 * i), timeout=10000)
        t = await pg.locator("#chat .bubble").last.text_content()
        verifica(asteptat in t and "HTTP" not in t and "Unexpected" not in t, f"caz {i}: {t!r}")
        gasite.append(t[:60])
    return {"mesaje": gasite}


async def test_chat_cod_acces_si_export(pg, ctx):
    antete = []

    async def h(route):
        antete.append(route.request.headers.get("authorization")); await ai_ok(route)
    await pg.route(AI, h)
    await seteaza(pg, date=DATE_V07)
    await pg.click("text=Setări"); await pg.fill("#token", "cod-123"); await pg.dispatch_event("#token", "change")
    await pg.click("#msg"); await pg.fill("#msg", "x"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 3", timeout=10000)
    verifica(antete == ["Bearer cod-123"], f"antet Authorization: {antete}")
    await pg.click("text=Setări")
    async with pg.expect_download(timeout=10000) as info:
        await pg.click("text=Exportă datele JSON")
    exp = json.loads(open(await (await info.value).path(), encoding="utf-8").read())
    verifica("token" not in exp, "codul de acces apare în export")


async def test_chat_istoric_trimis_limitat(pg, ctx):
    trimise = []

    async def h(route):
        trimise.append(json.loads(route.request.post_data)); await ai_ok(route)
    await pg.route(AI, h)
    chat = [{"role": "user" if i % 2 == 0 else "assistant", "content": f"m{i}"} for i in range(40)]
    await seteaza(pg, date={**DATE_V07, "chat": chat})
    await pg.click("#msg")
    await pg.fill("#msg", "nou"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 43", timeout=10000)
    verifica(len(trimise[0]["history"]) == 20 and trimise[0]["history"][-1]["content"] == "m39", "istoric nelimitat")


async def test_chat_adresa_automata_workers_dev(pg, ctx):
    gazda = "https://bingo-ai.exemplu.workers.dev"
    cereri = []

    async def h(route):
        if route.request.url.endswith("/api/chat"):
            cereri.append(route.request.url); return await ai_ok(route, "de la Worker")
        await _serveste_app(route, gazda)
    await ctx.route(gazda + "/**", h)
    await pg.goto(gazda + "/")
    await pg.evaluate("d => localStorage.setItem('bingo06', JSON.stringify(d))", {**DATE_V07, "endpoint": ""})
    await pg.goto(gazda + "/")
    await pg.click("#msg")
    await pg.fill("#msg", "salut"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 3", timeout=10000)
    verifica(cereri == [gazda + "/api/chat"], f"cereri: {cereri}")
    verifica(await pg.locator("#chat .bubble").last.text_content() == "de la Worker", "răspuns neafișat")


async def test_e2e_interfata_cu_worker_real(pg, ctx):
    proc = await asyncio.create_subprocess_exec("node", str(RADACINA / "teste" / "server_worker.mjs"), "8787",
                                                stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT)
    try:
        await asyncio.wait_for(proc.stdout.readline(), 15)
        url = "http://127.0.0.1:8787/index.html"
        await pg.goto(url)
        await pg.evaluate("d => localStorage.setItem('bingo06', JSON.stringify(d))", {**DATE_V07, "endpoint": "/api/chat"})
        await pg.goto(url)
        await pg.click("#msg")
        for i, m in enumerate(["Când schimb uleiul?", "Și filtrul?"]):
            await pg.fill("#msg", m); await pg.press("#msg", "Enter")
            await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= %d" % (3 + 2 * i), timeout=10000)
        t = await pg.locator("#chat .bubble").last.text_content()
        verifica(t == "Ecou: Și filtrul? | mașina: Dacia, Logan, an 2015, 120000 km | istoric: 2", t)
        verifica(await pg.text_content("#xp") == "0" and (await stocat(pg))["xp"]==30, "chatul a modificat punctajul")
        await pg.fill("#msg", "x" * 2500); await pg.press("#msg", "Enter")
        await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 7", timeout=10000)
        t2 = await pg.locator("#chat .bubble").last.text_content()
        verifica("2000" in t2, f"eroarea de validare a Worker-ului nu ajunge în interfață: {t2!r}")
        return {"raspuns": t, "eroare_validare": t2}
    finally:
        proc.kill(); await proc.wait()


# ---------------- BIN-10 (completare): migrare versionată și protecția datelor ----------------

async def _salveaza_ceva(pg):
    await pg.click("nav >> text=Revizii"); await pg.fill("#oil", "111000"); await pg.dispatch_event("#oil", "change")


async def test_schema_migrare_din_v07(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    verifica(await pg.is_hidden("#notice"), "aviz nejustificat la date v0.7 valide")
    await _salveaza_ceva(pg)
    d = await stocat(pg)
    asteptat = {**DATE_V07, "oil": "111000", "schema": 1}
    verifica(d == asteptat, f"migrare greșită: {d}")
    verifica(await stocat(pg, "bingo06_backup") == asteptat, "copia de siguranță nu are schema 1")


async def test_schema_invalida_tratata_ca_v07(pg, ctx):
    for sch in ["abc", -1, 1.5, None, [2]]:
        await seteaza(pg, date={**DATE_V07, "schema": sch})
        verifica("DACIA" in await pg.text_content("#car"), f"schema {sch!r}: profil pierdut")
        await _salveaza_ceva(pg)
        verifica((await stocat(pg))["schema"] == 1, f"schema {sch!r} nemigrată")


async def test_schema_versiune_mai_noua_pastrata(pg, ctx):
    viitor = {**DATE_V07, "schema": 7, "format_nou": {"a": 1}}
    await seteaza(pg, date=viitor)
    aviz = await pg.text_content("#notice")
    verifica("versiune mai nouă" in aviz and "schema 7" in aviz, f"aviz lipsă: {aviz!r}")
    verifica(await stocat(pg, "bingo06_versiune_noua") == viitor, "copia datelor noi nu a fost păstrată")
    verifica("DACIA" in await pg.text_content("#car"), "aplicația nu a pornit")
    await _salveaza_ceva(pg)
    verifica((await stocat(pg))["format_nou"] == {"a": 1}, "câmp necunoscut șters")
    verifica(await stocat(pg, "bingo06_versiune_noua") == viitor, "copia a fost suprascrisă")
    return {"aviz": aviz}


async def test_compatibilitate_inversa_cu_originalul(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await _salveaza_ceva(pg)
    salvat = await pg.evaluate("localStorage.getItem('bingo06')")
    await pg.goto(ORIGINAL)  # aceeași origine: originalul citește datele salvate de copia de lucru
    verifica(await pg.is_visible("#app") and "Dacia" in await pg.text_content("#car"), "originalul nu citește datele noi")
    await pg.click("nav >> text=Întreținere")
    verifica(await pg.input_value("#oil") == "111000", "originalul nu citește întreținerea")
    return {"octeti": len(salvat)}


async def test_import_instantaneu_si_anulare(pg, ctx):
    await seteaza(pg, date={**DATE_V07, "schema": 1})
    verifica(await pg.is_hidden("#undoImport"), "butonul de anulare apare fără import")
    await _import(pg, json.dumps({**DATE_V07, "car": {"make": "BMW", "model": "X3", "year": "2020", "km": "50000"}}))
    verifica((await stocat(pg, "bingo06_inainte_import"))["car"]["make"] == "Dacia", "instantaneul lipsește")
    verifica(await pg.is_visible("#undoImport") and "Anulează importul" in await pg.text_content("#settingsStatus"), "anularea nu este oferită")
    pg.once("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await pg.click("#undoImport")
    await pg.wait_for_function("document.getElementById('settingsStatus').textContent.includes('restaurate')", timeout=5000)
    verifica("DACIA" in await pg.text_content("#car") and (await stocat(pg))["car"]["make"] == "Dacia", "datele nu au fost restaurate")
    verifica(await pg.is_hidden("#undoImport") and await stocat(pg, "bingo06_inainte_import") is None, "instantaneul nu a fost eliminat")


async def test_import_anulare_refuzata_nu_modifica(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await _import(pg, json.dumps({**DATE_V07, "name": "Nou"}))
    pg.once("dialog", lambda d: asyncio.ensure_future(d.dismiss()))
    await pg.click("#undoImport"); await pg.wait_for_timeout(300)
    verifica((await stocat(pg))["name"] == "Nou" and await pg.is_visible("#undoImport"), "refuzul a modificat datele")


async def test_import_pastreaza_codul_de_acces(pg, ctx):
    await seteaza(pg, date={**DATE_V07, "token": "cod-secret"})
    await _import(pg, json.dumps({**DATE_V07, "name": "Din export"}))  # exportul nu conține token
    d = await stocat(pg)
    verifica(d["name"] == "Din export" and d.get("token") == "cod-secret", f"codul de acces s-a pierdut: {d.get('token')!r}")


async def test_dimensiune_maxima_date(pg, ctx):
    mesaj = "Întreținere șasiu – ăâîșț " * 160  # ~4000 caractere, cu diacritice
    chat = [{"role": "user" if i % 2 == 0 else "assistant", "content": mesaj} for i in range(40)]
    await seteaza(pg, date={**DATE_V07, "chat": chat})
    await pg.route(AI, lambda r: ai_ok(r, "ok"))
    await pg.click("#msg")
    await pg.fill("#msg", "încă unul"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.getElementById('msg').value === '' && !document.querySelector('#chatForm button').disabled", timeout=10000)
    await pg.wait_for_timeout(200)
    marime = await pg.evaluate("localStorage.getItem('bingo06').length + localStorage.getItem('bingo06_backup').length")
    d = await stocat(pg)
    verifica(len(d["chat"]) == 40 and d["chat"][-1]["content"] == "ok", "istoricul nu este limitat corect")
    verifica(await pg.is_hidden("#notice"), "aviz de stocare la dimensiunea maximă")
    verifica(marime < 1_000_000, f"date prea mari: {marime} caractere")
    await pg.reload()
    verifica(await pg.locator("#chat .bubble").count() == 41, "istoricul nu a fost reîncărcat")
    return {"caractere_cheie_plus_backup": marime}


# ---------------- BIN-9: PWA (manifest, pictograme, service worker, offline, actualizare) ----------------

async def test_pwa_manifest_valid(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    cdp = await ctx.new_cdp_session(pg)
    m = await cdp.send("Page.getAppManifest")
    verifica(m["url"].endswith("/app/manifest.webmanifest"), f"manifest negăsit: {m['url']}")
    verifica(not m["errors"], f"erori manifest: {m['errors']}")
    man = json.loads(m["data"])
    for k in ["id", "name", "short_name", "start_url", "scope", "display", "theme_color", "background_color", "icons", "lang"]:
        verifica(k in man, f"lipsește {k}")
    verifica(man["display"] == "standalone" and man["lang"] == "ro", "display/lang greșite")
    return {"nume": man["name"]}


async def test_pwa_pictograme(pg, ctx):
    await pg.goto(APP)
    man = await (await pg.request.get(f"{BAZA}/app/manifest.webmanifest")).json()
    gasite = {}
    for ic in man["icons"] + [{"src": "icons/apple-touch-icon.png", "sizes": "180x180", "purpose": "apple"},
                              {"src": "icons/favicon-48.png", "sizes": "48x48", "purpose": "favicon"}]:
        r = await pg.request.get(f"{BAZA}/app/{ic['src']}")
        verifica(r.ok and r.headers["content-type"] == "image/png", f"{ic['src']}: {r.status}")
        im = Image.open(io.BytesIO(await r.body()))
        w, h = map(int, ic["sizes"].split("x"))
        verifica(im.size == (w, h), f"{ic['src']}: {im.size} în loc de {ic['sizes']}")
        if ic.get("purpose") == "maskable":  # fundal opac complet (zona sigură = cerc de 80%)
            rgba = im.convert("RGBA")
            verifica(all(rgba.getpixel(p)[3] == 255 for p in [(0, 0), (511, 0), (0, 511), (511, 511)]), "maskable cu colțuri transparente")
        gasite[ic["src"]] = im.size
    verifica(any(i["sizes"] == "192x192" for i in man["icons"]) and any(i["sizes"] == "512x512" for i in man["icons"]), "lipsesc 192/512")
    return {"pictograme": len(gasite)}


async def test_pwa_etichete_head(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    r = await pg.evaluate("""() => ({m: !!document.querySelector('link[rel=manifest]'),
        t: document.querySelector('meta[name=theme-color]')?.content,
        a: !!document.querySelector('link[rel=apple-touch-icon]'), i: !!document.querySelector('link[rel=icon]')})""")
    verifica(r == {"m": True, "t": "#121316", "a": True, "i": True}, str(r))


async def _sw_activ(pg):
    await pg.evaluate("navigator.serviceWorker.ready.then(() => true)")
    await pg.wait_for_function("!!navigator.serviceWorker.controller", timeout=15000)
    return await pg.evaluate("""async () => { const k = await caches.keys(); const c = await caches.open(k.find(x => x.startsWith('bingo-shell-')));
        return {chei: k, fisiere: (await c.keys()).map(r => new URL(r.url).pathname)}; }""")


async def test_pwa_service_worker_si_cache(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    st = await _sw_activ(pg)
    verifica(st["chei"] == ["bingo-shell-0.7.9"], f"cache-uri: {st['chei']}")
    for f in ["/app/", "/app/index.html", "/app/manifest.webmanifest", "/app/icons/bingo-192.png", "/app/icons/bingo-512.png","/app/club.js","/app/atelier.js","/app/fotografii.js","/app/pornire.js","/app/verificare.js"]:
        verifica(f in st["fisiere"], f"{f} lipsește din cache")
    verifica(await pg.is_hidden("#update"), "anunț de actualizare la prima instalare")
    return st


DATE_COMPLETE = {**DATE_V07, "schema": 1, "token": "cod-local",
                 "chat": [{"role": "user", "content": "Când schimb uleiul?"}, {"role": "assistant", "content": "La 125000 km."}]}


async def test_pwa_offline_dupa_prima_incarcare(pg, ctx):
    await seteaza(pg, date=DATE_COMPLETE)
    await _sw_activ(pg)
    await ctx.set_offline(True)
    try:
        await pg.reload()
        verifica(await pg.is_visible("#app") and "DACIA" in await pg.text_content("#car"), "aplicația nu pornește offline")
        verifica(await pg.locator("#chat .bubble").count() == 3 and "125000" in await pg.text_content("#chat"), "istoricul lipsește offline")
        await pg.click("nav >> text=Acte")
        verifica([await pg.input_value(f"#{k}") for k in ["rca", "itp", "rov"]] == ["2027-01-15", "2026-12-30", "2027-03-01"], "documente lipsă")
        await pg.click("nav >> text=Revizii")
        verifica(await pg.input_value("#oil") == "110000" and "125.000" in await pg.text_content("#nextOil"), "întreținere lipsă")
        await pg.fill("#oil", "112000"); await pg.dispatch_event("#oil", "change")
        await pg.click("text=Setări")
        verifica(await pg.input_value("#agentName") == "Max" and await pg.input_value("#token") == "cod-local", "setări lipsă")
        await pg.click("text=Editează profilul mașinii")
        verifica(await pg.input_value("#make") == "DACIA", "profilul nu se poate edita offline")
        await pg.reload()  # modificarea făcută offline rămâne
        verifica((await stocat(pg))["oil"] == "112000" and "DACIA" in await pg.text_content("#car"), "modificarea offline s-a pierdut")
    finally:
        await ctx.set_offline(False)


async def test_pwa_offline_ai_si_cautare_fara_simulare(pg, ctx):
    # Verificăm chiar adresa deschisă prin window.open, fără a contacta Google din CI.
    await ctx.route("https://www.google.com/search?*", lambda r: r.fulfill(status=200, body="OK"))
    cereri = []

    async def h(route):
        cereri.append(1); await ai_ok(route, "răspuns real de la server")
    await pg.route(AI, h)
    await seteaza(pg, date=DATE_V07)
    await _sw_activ(pg)
    ferestre = []
    ctx.on("page", lambda p: ferestre.append(p))
    await ctx.set_offline(True)
    try:
        await pg.reload()
        await pg.click("#msg")
        await pg.fill("#msg", "salut"); await pg.press("#msg", "Enter")
        t = await pg.locator("#chat .bubble").last.text_content()
        verifica(t.startswith("Ești offline") and cereri == [] and await pg.text_content("#xp") == "0", f"offline: {t!r}, cereri {len(cereri)}")
        await pg.click("nav >> text=Piese"); await pg.fill("#partQuery", "filtru"); await pg.press("#partQuery", "Enter")
        verifica("conexiune" in await pg.text_content("#partStatus") and not ferestre, "căutarea a pornit fără internet")
    finally:
        await ctx.set_offline(False)
    await pg.click("#msg")
    await pg.fill("#msg", "acum online"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelector('#chat .bubble:last-child')?.textContent === 'răspuns real de la server'", timeout=10000)
    verifica(cereri == [1], f"cereri online: {len(cereri)}")
    await pg.click("nav >> text=Piese")
    async with ctx.expect_page(timeout=10000) as nou:
        await pg.press("#partQuery", "Enter")
    verifica("google.com/search" in (await nou.value).url, "căutarea online nu s-a deschis")


async def test_pwa_la_radacina_worker_api_fara_cache(pg, ctx):
    proc = await asyncio.create_subprocess_exec("node", str(RADACINA / "teste" / "server_worker.mjs"), "8788",
                                                stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT)
    try:
        await asyncio.wait_for(proc.stdout.readline(), 15)
        url = "http://127.0.0.1:8788/"
        await pg.goto(url)
        await pg.evaluate("d => localStorage.setItem('bingo06', JSON.stringify(d))", {**DATE_V07, "endpoint": "/api/chat"})
        await pg.goto(url)
        st = await _sw_activ(pg)
        await pg.click("#msg")
        for i, m in enumerate(["unu", "doi"]):
            await pg.fill("#msg", m); await pg.press("#msg", "Enter")
            await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= %d" % (3 + 2 * i), timeout=10000)
        t = await pg.locator("#chat .bubble").last.text_content()
        verifica(t.startswith("Ecou: doi") and "istoric: 2" in t, f"răspuns din cache sau greșit: {t!r}")
        verifica(not any("/api/" in f for f in st["fisiere"]), "API în cache")
        await ctx.set_offline(True)
        await pg.reload()
        verifica(await pg.is_visible("#app") and await pg.locator("#chat .bubble").count() == 5, "offline la rădăcină")
        await ctx.set_offline(False)
        return {"fisiere_cache": st["fisiere"]}
    finally:
        await ctx.set_offline(False); proc.kill(); await proc.wait()


async def test_pwa_control_fara_service_worker_offline_esueaza(pg, ctx):
    c2 = await ctx.browser.new_context(service_workers="block")
    try:
        p2 = await c2.new_page(); await p2.goto(APP); await c2.set_offline(True)
        try:
            await p2.reload(timeout=10000); a_mers = True
        except Exception as e:
            a_mers, eroare = False, str(e).splitlines()[0][:80]
        verifica(not a_mers, "fără service worker pagina nu ar trebui să se încarce offline")
        return {"eroare_asteptata": eroare}
    finally:
        await c2.close()


async def _reg(pg, cod):
    return await pg.evaluate("async () => { const r = await navigator.serviceWorker.getRegistration(); %s }" % cod)


async def test_pwa_actualizare_controlata_fara_pierderea_datelor(pg, ctx):
    import shutil
    tmp = RADACINA / "teste" / "_tmp_pwa"
    shutil.rmtree(tmp, ignore_errors=True); shutil.copytree(RADACINA / "app", tmp)
    url = f"{BAZA}/teste/_tmp_pwa/index.html"
    try:
        await seteaza(pg, url=url, date=DATE_COMPLETE)
        await _sw_activ(pg)
        await pg.click("nav >> text=Revizii"); await pg.fill("#oil", "113000"); await pg.dispatch_event("#oil", "change")
        inainte = await pg.evaluate("[localStorage.getItem('bingo06'), localStorage.getItem('bingo06_backup')]")
        # se „publică” local o versiune nouă: VERSIUNE schimbată în sw.js și un marcaj în index.html
        sw = (tmp / "sw.js").read_text(encoding="utf-8").replace("const VERSIUNE = '0.7.9';", "const VERSIUNE = '0.7.9-test';")
        verifica("0.7.9-test" in sw, "VERSIUNE negăsită în sw.js")
        (tmp / "sw.js").write_text(sw, encoding="utf-8")
        html = (tmp / "index.html").read_text(encoding="utf-8").replace("<title>BINGO AI · Garaj</title>", "<title>BINGO 0.7.9 – test</title>")
        (tmp / "index.html").write_text(html, encoding="utf-8")
        await _reg(pg, "await r.update(); return true;")
        await pg.wait_for_selector("#update:not(.hidden)", timeout=15000)
        verifica(await pg.title() == "BINGO AI · Garaj", "versiunea nouă s-a aplicat fără acord")
        await pg.reload()  # reîncărcarea simplă nu forțează actualizarea
        verifica(await pg.title() == "BINGO AI · Garaj", "reîncărcarea a aplicat actualizarea")
        await pg.wait_for_selector("#update:not(.hidden)", timeout=10000)
        verifica((await pg.evaluate("caches.keys()")) == ["bingo-shell-0.7.9", "bingo-shell-0.7.9-test"], "cache-urile versiunilor")
        async with pg.expect_navigation(timeout=15000):
            await pg.click("#updateBtn")
        await pg.wait_for_load_state()
        verifica(await pg.title() == "BINGO 0.7.9 – test", "versiunea nouă nu s-a aplicat")
        dupa = await pg.evaluate("[localStorage.getItem('bingo06'), localStorage.getItem('bingo06_backup')]")
        verifica(dupa == inainte, "datele utilizatorului s-au modificat la actualizare")
        verifica(await pg.is_visible("#app") and await pg.locator("#chat .bubble").count() == 3, "aplicația/istoricul după actualizare")
        verifica(await pg.is_hidden("#update"), "anunțul a rămas după actualizare")
        await pg.wait_for_function("caches.keys().then(k => k.length === 1)", timeout=10000)
        verifica((await pg.evaluate("caches.keys()")) == ["bingo-shell-0.7.9-test"], "cache-ul vechi nu a fost șters")
        await ctx.set_offline(True)
        await pg.reload()
        verifica(await pg.title() == "BINGO 0.7.9 – test" and "DACIA" in await pg.text_content("#car"), "versiunea nouă offline")
        return {"date_pastrate_octeti": len(dupa[0])}
    finally:
        await ctx.set_offline(False)
        shutil.rmtree(tmp, ignore_errors=True)


async def test_pwa_versiune_raportata(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await _sw_activ(pg)
    v = await pg.evaluate("""() => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data);
        navigator.serviceWorker.controller.postMessage({tip: 'VERSIUNE'}, [c.port2]); })""")
    verifica(v == {"versiune": "0.7.9", "cache": "bingo-shell-0.7.9"}, str(v))


async def test_pwa_imagini_istorice_si_intro_vectorial(pg, ctx):
    # Fundalul și animația diferă intenționat. Comparăm separat cele două imagini originale.
    from PIL import ImageStat
    import base64
    await seteaza(pg, url=ORIGINAL, date=DATE_V07)
    imagini=await pg.evaluate("""() => ['.tire','.face'].map(k=>getComputedStyle(document.querySelector(k)).backgroundImage.split('base64,')[1].split('"')[0])""")
    for png, filename in zip(imagini, ["anvelopa.webp","fata.webp"]):
        a=Image.open(io.BytesIO(base64.b64decode(png))).convert("RGBA")
        b=Image.open(RADACINA / "app" / "img" / filename).convert("RGBA")
        def randare(im):
            fond=Image.new("RGBA",(180,180),"#0d4658")
            fond.alpha_composite(im.resize(fond.size,Image.Resampling.LANCZOS))
            return fond.convert("RGB")
        dif=ImageChops.difference(randare(a),randare(b))
        medie=sum(ImageStat.Stat(dif).mean)/3
        verifica(medie<3, f"mascota diferă ({filename}, diferență medie {medie})")
    await seteaza(pg, date=DATE_V07)
    await pg.click("nav >> text=Setări");await pg.click("text=↻ Intro")
    verifica(await pg.is_visible("#intro #goCanvas"), "sigla animată lipsește")
    verifica(await pg.evaluate("BingoIntro.duration>=1000 && BingoIntro.duration<=2000"),"durata în afara intervalului cerut")


async def test_pwa_imagini_optimizate(pg, ctx):
    html = (RADACINA / "app" / "index.html").read_bytes()
    verifica(b"data:image" not in html and len(html) < 60_000, f"index.html are {len(html)} octeți")
    await seteaza(pg, date=DATE_V07)
    st = await _sw_activ(pg)
    for f in ["/app/img/anvelopa.webp", "/app/img/fata.webp"]:
        verifica(f in st["fisiere"], f"{f} nu este în cache")
    await ctx.set_offline(True)
    try:
        await pg.reload()
        ok = await pg.evaluate("""() => Promise.all(['img/anvelopa.webp', 'img/fata.webp'].map(u => {
            const i = new Image(); i.src = u; return i.decode().then(() => i.naturalWidth); }))""")
        verifica(ok == [512, 260], f"imaginile offline: {ok}")
    finally:
        await ctx.set_offline(False)
    return {"index_html_octeti": len(html), "original_octeti": (RADACINA / "arhiva" / "BINGO_v07_telefon.html").stat().st_size}


async def test_pwa_instalabila_dupa_chrome(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await _sw_activ(pg)
    cdp = await ctx.new_cdp_session(pg)
    r = await cdp.send("Page.getInstallabilityErrors")
    erori = [e["errorId"] for e in r["installabilityErrors"]]
    verifica(not erori, f"erori de instalare: {erori}")
    return {"erori_instalare": erori}


# ---------------- BIN-18: expirarea documentelor și schimbul de ulei ----------------

CALCUL_ZILE = """() => { const D = (y, m, d, h = 12, mi = 0) => new Date(y, m - 1, d, h, mi);
  return {
    azi_00: zileRamase('2026-12-18', D(2026, 12, 18, 0, 0)), azi_2359: zileRamase('2026-12-18', D(2026, 12, 18, 23, 59)),
    maine: zileRamase('2026-12-19', D(2026, 12, 18, 23, 59)), ieri: zileRamase('2026-12-17', D(2026, 12, 18, 0, 1)),
    bisect_28_01mar: zileRamase('2028-03-01', D(2028, 2, 28)), nebisect_28_01mar: zileRamase('2027-03-01', D(2027, 2, 28)),
    bisect_29feb: zileRamase('2028-02-29', D(2028, 2, 28)), an_bisect: zileRamase('2029-01-01', D(2028, 1, 1)),
    an_normal: zileRamase('2028-01-01', D(2027, 1, 1)), secol_2100: zileRamase('2100-03-01', D(2100, 2, 28)),
    ora_vara: zileRamase('2026-03-30', D(2026, 3, 28)), ora_iarna: zileRamase('2026-10-26', D(2026, 10, 24)),
    ora_vara_noapte: zileRamase('2026-03-29', D(2026, 3, 28, 23, 30)), an_nou: zileRamase('2027-01-01', D(2026, 12, 31, 23, 59)) }; }"""
ASTEPTAT_ZILE = {"azi_00": 0, "azi_2359": 0, "maine": 1, "ieri": -1, "bisect_28_01mar": 2, "nebisect_28_01mar": 1,
                 "bisect_29feb": 1, "an_bisect": 366, "an_normal": 365, "secol_2100": 1, "ora_vara": 2, "ora_iarna": 2,
                 "ora_vara_noapte": 1, "an_nou": 1}


async def test_bin18_calcul_zile_bisecti_si_fusuri_orare(pg, ctx):
    rez = {}
    for fus in ["Europe/Bucharest", "UTC", "America/Los_Angeles", "Pacific/Kiritimati", "Asia/Kolkata"]:
        c = await ctx.browser.new_context(timezone_id=fus)
        try:
            p = await c.new_page(); await p.goto(APP)
            r = await p.evaluate(CALCUL_ZILE)
            verifica(r == ASTEPTAT_ZILE, f"{fus}: {[(k, v, ASTEPTAT_ZILE[k]) for k, v in r.items() if v != ASTEPTAT_ZILE[k]]}")
            rez[fus] = "corect"
        finally:
            await c.close()
    return rez


async def test_bin18_texte_si_praguri_documente(pg, ctx):
    await pg.goto(APP)
    r = await pg.evaluate("""() => { const azi = new Date(2026, 11, 18, 10); const z = n => { const d = new Date(2026, 11, 18 + n);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      const o = {}; for (const n of [400, 31, 30, 20, 8, 7, 2, 1, 0, -1, -2, -20, -120]) { const s = stareDoc(z(n), azi); o[n] = [s.t, s.c]; }
      o.invalid = stareDoc('2026-02-30', azi).t; o.gol = stareDoc('', azi).t; o.text = stareDoc('abc', azi).t;
      o.plural = [1, 2, 19, 20, 21, 100, 101, 119, 120, 1000, 1001].map(zile); return o; }""")
    asteptat = {"400": ["Expiră în 400 de zile", "ok"], "31": ["Expiră în 31 de zile", "ok"], "30": ["Expiră în 30 de zile", "warn"],
                "20": ["Expiră în 20 de zile", "warn"], "8": ["Expiră în 8 zile", "warn"], "7": ["Expiră în 7 zile", "bad"],
                "2": ["Expiră în 2 zile", "bad"], "1": ["Expiră mâine", "bad"], "0": ["Expiră astăzi", "bad"],
                "-1": ["EXPIRAT de 1 zi", "bad"], "-2": ["EXPIRAT de 2 zile", "bad"], "-20": ["EXPIRAT de 20 de zile", "bad"],
                "-120": ["EXPIRAT de 120 de zile", "bad"], "invalid": "", "gol": "", "text": "",
                "plural": ["1 zi", "2 zile", "19 zile", "20 de zile", "21 de zile", "100 de zile", "101 zile", "119 zile",
                           "120 de zile", "1000 de zile", "1001 zile"]}
    dif = {k: (r.get(k), v) for k, v in asteptat.items() if r.get(k) != v}
    verifica(not dif, f"diferențe: {dif}")


async def test_bin18_calcul_ulei(pg, ctx):
    await pg.goto(APP)
    r = await pg.evaluate("""() => { const c = (o, i, k) => { const s = stareUlei(o, i, k); return [s.t, s.c]; };
      return { fara_ulei: c('', '10000', '120000'), fara_km: c('110000', '15000', ''), km_mic: c('110000', '15000', '109999'),
        egal_ultim: c('110000', '15000', '110000'), ramas_1001: c('110000', '15000', '123999'), ramas_1000: c('110000', '15000', '124000'),
        ramas_1: c('110000', '15000', '124999'), scadent: c('110000', '15000', '125000'), depasit: c('110000', '15000', '125005'),
        interval_invalid: c('110000', 'abc', '119000'), ulei_invalid: c('-5', '10000', '1000'), km_invalid: c('110000', '15000', '12.5'),
        mare: c('2990000', '10000', '2998999') }; }""")
    asteptat = {"fara_ulei": ["", ""], "fara_km": ["Introdu kilometrajul actual ca să vezi câți km au rămas.", ""],
                "km_mic": ["Kilometrajul actual (109.999 km) este mai mic decât cel de la ultimul schimb de ulei (110.000 km). Verifică valorile.", "bad"],
                "egal_ultim": ["Au rămas 15.000 km până la schimbul de ulei.", "ok"],
                "ramas_1001": ["Au rămas 1.001 km până la schimbul de ulei.", "ok"],
                "ramas_1000": ["Schimbul de ulei se apropie: au rămas 1.000 km.", "warn"],
                "ramas_1": ["Schimbul de ulei se apropie: au rămas 1 km.", "warn"],
                "scadent": ["Schimbul de ulei este scadent acum.", "bad"],
                "depasit": ["Schimbul de ulei este depășit cu 5 km.", "bad"],
                "interval_invalid": ["Schimbul de ulei se apropie: au rămas 1.000 km.", "warn"],
                "ulei_invalid": ["", ""], "km_invalid": ["Introdu kilometrajul actual ca să vezi câți km au rămas.", ""],
                "mare": ["Au rămas 1.001 km până la schimbul de ulei.", "ok"]}
    dif = {k: (r.get(k), v) for k, v in asteptat.items() if r.get(k) != v}
    verifica(not dif, f"diferențe: {dif}")


async def _ceas(pg, an=2026, luna=12, zi=18, ora=10):
    import datetime as dt
    await pg.clock.set_fixed_time(dt.datetime(an, luna, zi, ora, 0))


async def _stari_doc(pg):
    return await pg.evaluate("['rca','itp','rov'].map(k => { const e = document.getElementById(k + 'St'); return [e.textContent, e.className, getComputedStyle(e).display !== 'none']; })")


async def test_bin18_documente_afisare_si_culori(pg, ctx):
    await _ceas(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.click("nav >> text=Acte")
    st = await _stari_doc(pg)
    verifica(st == [["Expiră în 28 de zile", "small st-warn", True], ["Expiră în 12 zile", "small st-warn", True],
                    ["Expiră în 73 de zile", "small st-ok", True]], str(st))
    culori = await pg.evaluate("['st-ok','st-warn','st-bad'].map(c => { const p = document.createElement('p'); p.className = c; document.body.append(p); const v = getComputedStyle(p).color; p.remove(); return v; })")
    verifica(culori == ["rgb(159, 224, 174)", "rgb(255, 202, 146)", "rgb(255, 170, 161)"], str(culori))
    return {"stari": [x[0] for x in st]}


async def test_bin18_documente_modificare_expirat_azi_golire(pg, ctx):
    await _ceas(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.click("nav >> text=Acte")
    for val, text, cls in [("2026-12-01", "EXPIRAT de 17 zile", "small st-bad"), ("2026-12-18", "Expiră astăzi", "small st-bad"),
                           ("2026-12-19", "Expiră mâine", "small st-bad"), ("2026-12-25", "Expiră în 7 zile", "small st-bad"),
                           ("2026-12-26", "Expiră în 8 zile", "small st-warn"), ("2027-01-17", "Expiră în 30 de zile", "small st-warn"),
                           ("2027-01-18", "Expiră în 31 de zile", "small st-ok"), ("2028-02-29", "Expiră în 438 de zile", "small st-ok")]:
        await pg.fill("#itp", val); await pg.dispatch_event("#itp", "change")
        e = await pg.evaluate("[itpSt.textContent, itpSt.className]")
        verifica(e == [text, cls], f"{val}: {e}")
        verifica((await stocat(pg))["itp"] == val, f"{val} nesalvat")
    await pg.fill("#itp", ""); await pg.dispatch_event("#itp", "change")
    verifica((await _stari_doc(pg))[1] == ["", "small", False] and (await stocat(pg))["itp"] == "", "golirea datei")
    await pg.reload(); await pg.click("nav >> text=Acte")
    verifica((await _stari_doc(pg))[0][0] == "Expiră în 28 de zile", "starea după reîncărcare")


async def test_bin18_documente_date_vechi_si_corupte(pg, ctx):
    await _ceas(pg)
    v06 = {"lang": "ro", "car": {"make": "Opel", "model": "Astra", "year": "2010", "km": "200000"}, "rca": "2026-12-20"}
    await seteaza(pg, date=v06)
    await pg.click("nav >> text=Acte")
    verifica(await _stari_doc(pg) == [["Expiră în 2 zile", "small st-bad", True], ["", "small", False], ["", "small", False]], "date v0.6")
    await seteaza(pg, date={**DATE_V07, "itp": "2026-13-01", "rov": "2026-02-30", "rca": 12345})
    await pg.click("nav >> text=Acte")
    verifica(await _stari_doc(pg) == [["", "small", False]] * 3, "date corupte afișate")
    verifica("Valori invalide ignorate" in await pg.text_content("#notice"), "lipsește avizul pentru datele corupte")


async def test_bin18_documente_offline(pg, ctx):
    await _ceas(pg)
    await seteaza(pg, date=DATE_V07)
    await _sw_activ(pg)
    await ctx.set_offline(True)
    try:
        await pg.reload(); await pg.click("nav >> text=Acte")
        verifica((await _stari_doc(pg))[1][0] == "Expiră în 12 zile", "starea documentelor offline")
        await pg.fill("#rov", "2026-12-10"); await pg.dispatch_event("#rov", "change")
        verifica((await _stari_doc(pg))[2][:2] == ["EXPIRAT de 8 zile", "small st-bad"], "modificare offline")
    finally:
        await ctx.set_offline(False)


async def _ulei(pg):
    return await pg.evaluate("[oilState.textContent, oilState.className, oilErr.textContent, kmNow.value]")


async def _km(pg, val):
    await pg.fill("#kmNow", val); await pg.dispatch_event("#kmNow", "change")
    return await _ulei(pg)


async def test_bin18_ulei_kilometraj_actual(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.click("nav >> text=Revizii")
    verifica(await _ulei(pg) == ["Au rămas 5.000 km până la schimbul de ulei.", "small st-ok", "", "120000"], str(await _ulei(pg)))
    for val, text, cls in [("124000", "Schimbul de ulei se apropie: au rămas 1.000 km.", "small st-warn"),
                           ("124999", "Schimbul de ulei se apropie: au rămas 1 km.", "small st-warn"),
                           ("125000", "Schimbul de ulei este scadent acum.", "small st-bad"),
                           ("131250", "Schimbul de ulei este depășit cu 6.250 km.", "small st-bad")]:
        u = await _km(pg, val)
        verifica(u[:3] == [text, cls, ""], f"{val}: {u}")
        verifica((await stocat(pg))["car"] == {**DATE_V07["car"], "km": val}, f"{val}: profil modificat greșit")
    verifica(await pg.text_content("#nextOil") == "Următorul schimb de ulei estimat: 125.000 km", "textul existent s-a schimbat")
    await pg.fill("#oil", "131000"); await pg.dispatch_event("#oil", "change")
    verifica((await _ulei(pg))[0] == "Au rămas 14.750 km până la schimbul de ulei.", "după schimbul de ulei nou")
    await pg.reload(); await pg.click("nav >> text=Revizii")
    verifica((await _ulei(pg))[3] == "131250", "kilometrajul după reîncărcare")


async def test_bin18_ulei_kilometraj_incorect(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.click("nav >> text=Revizii")
    for val in ["-5", "12.5", "4000000", "1e9"]:
        u = await _km(pg, val)
        verifica("Valoare nesalvată" in u[2] and "kilometrajul actual" in u[2], f"{val}: {u}")
        verifica((await stocat(pg))["car"]["km"] == "120000", f"{val} a fost salvat")
    u = await _km(pg, "100000")  # mai mic decât cel salvat și decât ultimul schimb de ulei
    verifica("mai mic decât cel salvat anterior (120.000 km)" in u[2] and u[1] == "small st-bad"
             and u[0].startswith("Kilometrajul actual (100.000 km) este mai mic decât cel de la ultimul schimb"), str(u))
    verifica((await stocat(pg))["car"]["km"] == "100000", "corecția nu a fost salvată")
    u = await _km(pg, "")
    verifica(u[:2] == ["Introdu kilometrajul actual ca să vezi câți km au rămas.", "small"] and (await stocat(pg))["car"]["km"] == "", str(u))
    await pg.fill("#oil", ""); await pg.dispatch_event("#oil", "change")
    verifica((await _ulei(pg))[:2] == ["", "small"] and await pg.text_content("#nextOil") == "Introdu ultimul schimb de ulei.", "fără ulei")


async def test_bin18_ulei_sincron_cu_profilul_si_date_vechi(pg, ctx):
    await seteaza(pg, date={"lang": "ro", "car": {"make": "Opel", "model": "Astra", "year": "2010", "km": "200000"}, "oil": "191000"})
    await pg.click("nav >> text=Revizii")
    verifica((await _ulei(pg))[:2] == ["Schimbul de ulei se apropie: au rămas 1.000 km.", "small st-warn"], f"v0.6 fără interval (implicit 10.000): {await _ulei(pg)}")
    await pg.click("text=Setări"); await pg.click("text=Editează profilul mașinii")
    await pg.fill("#km", "201500"); await pg.click("#profile >> text=Salvează")
    await pg.click("nav >> text=Revizii")
    verifica(await _ulei(pg) == ["Schimbul de ulei este depășit cu 500 km.", "small st-bad", "", "201500"], str(await _ulei(pg)))


async def test_bin18_ulei_offline(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await _sw_activ(pg)
    await ctx.set_offline(True)
    try:
        await pg.reload(); await pg.click("nav >> text=Revizii")
        u = await _km(pg, "126000")
        verifica(u[:2] == ["Schimbul de ulei este depășit cu 1.000 km.", "small st-bad"], str(u))
        await pg.reload(); await pg.click("nav >> text=Revizii")
        verifica((await _ulei(pg))[3] == "126000", "modificarea offline s-a pierdut")
    finally:
        await ctx.set_offline(False)


async def _alerte(pg):
    return await pg.evaluate("[alerte.innerText, alerte.className, getComputedStyle(alerte).display !== 'none']")


async def test_bin18_rezumat_asistent(pg, ctx):
    await _ceas(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.click("#msg")
    verifica(await _alerte(pg) == ["RCA: expiră în 28 de zile\nITP: expiră în 12 zile", "small st-warn", True], str(await _alerte(pg)))
    await seteaza(pg, date={**DATE_V07, "itp": "2026-12-15", "car": {**DATE_V07["car"], "km": "126000"}})
    await pg.click("#msg")
    verifica(await _alerte(pg) == ["RCA: expiră în 28 de zile\nITP: EXPIRAT de 3 zile\nUlei: Schimbul de ulei este depășit cu 1.000 km.",
                                   "small st-bad", True], str(await _alerte(pg)))
    linii = await pg.evaluate("[...alerte.children].map(d => d.className)")
    verifica(linii == ["st-warn", "st-bad", "st-bad"], f"culoarea fiecărui rând: {linii}")
    await seteaza(pg, date={**DATE_V07, "rca": "2027-06-01", "itp": "2027-06-01"})
    await pg.click("#msg")
    verifica(await _alerte(pg) == ["", "small", False], "rezumat afișat fără motiv")
    await pg.click("nav >> text=Acte"); await pg.fill("#rov", "2026-12-20"); await pg.dispatch_event("#rov", "change")
    await pg.click("#msg")
    verifica(await _alerte(pg) == ["Rovinietă: expiră în 2 zile", "small st-bad", True], str(await _alerte(pg)))
    await pg.route(AI, lambda r: ai_ok(r, "ok"))
    await pg.fill("#msg", "salut"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length === 3", timeout=10000)


async def test_bin18_trecerea_la_ziua_urmatoare(pg, ctx):
    import datetime as dt
    await pg.clock.install(time=dt.datetime(2026, 12, 18, 23, 59, 30))
    await seteaza(pg, date={**DATE_V07, "rca": "2027-06-01", "rov": "2027-06-01", "itp": "2026-12-19"})
    await pg.click("#msg")
    verifica((await _alerte(pg))[0] == "ITP: expiră mâine", str(await _alerte(pg)))
    await pg.clock.fast_forward(61_000)  # trece miezul nopții cu aplicația deschisă
    verifica((await _alerte(pg))[0] == "ITP: expiră astăzi", f"după miezul nopții: {await _alerte(pg)}")
    await pg.clock.set_system_time(dt.datetime(2026, 12, 20, 9, 0))
    await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))")  # revenire în aplicație
    verifica((await _alerte(pg))[0] == "ITP: EXPIRAT de 1 zi", f"la revenire: {await _alerte(pg)}")
    await pg.click("nav >> text=Acte")
    verifica(await pg.text_content("#itpSt") == "EXPIRAT de 1 zi", "tabul Documente nu s-a actualizat")


async def test_bin18_rezumat_offline(pg, ctx):
    await _ceas(pg)
    await seteaza(pg, date=DATE_V07)
    await _sw_activ(pg)
    await ctx.set_offline(True)
    try:
        await pg.reload()
        await pg.click("#msg")
        verifica((await _alerte(pg))[0] == "RCA: expiră în 28 de zile\nITP: expiră în 12 zile", "rezumatul offline")
    finally:
        await ctx.set_offline(False)


_CONTOR_INTERVALE = """(() => { const act = new Map(); let ascuns = false;
  Object.defineProperty(document, 'hidden', {configurable: true, get: () => ascuns});
  Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => ascuns ? 'hidden' : 'visible'});
  const si = window.setInterval.bind(window), ci = window.clearInterval.bind(window);
  window.setInterval = (f, ms, ...a) => { const id = si(f, ms, ...a); act.set(id, ms); return id; };
  window.clearInterval = id => { act.delete(id); ci(id); };
  window.__intervale = () => [...act.values()].sort((a, b) => a - b);
  window.__ascunde = v => { ascuns = v; document.dispatchEvent(new Event('visibilitychange')); };
})()"""


async def test_bin60_temporizatoare_oprite_cand_ascuns(pg, ctx):
    await pg.add_init_script(_CONTOR_INTERVALE)
    await seteaza(pg, date=DATE_V07)
    await _sw_activ(pg)
    await pg.wait_for_function("window.__intervale().length >= 2", timeout=10000)
    vizibil = await pg.evaluate("window.__intervale()")
    verifica(60000 in vizibil, f"ceasul termenelor rulează când aplicația e vizibilă: {vizibil}")
    await pg.evaluate("window.__ascunde(true)")
    verifica(await pg.evaluate("window.__intervale()") == [], f"niciun temporizator activ cu aplicația ascunsă: {await pg.evaluate('window.__intervale()')}")
    await pg.evaluate("window.__ascunde(false)")
    verifica(await pg.evaluate("window.__intervale()") == vizibil, "temporizatoarele repornesc la revenire, fără dubluri")
    await pg.evaluate("window.__ascunde(true); window.__ascunde(false); window.__ascunde(false)")
    verifica(await pg.evaluate("window.__intervale()") == vizibil, "evenimentele repetate nu dublează temporizatoarele")


_TIPURI = {".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webmanifest": "application/manifest+json",
           ".png": "image/png", ".webp": "image/webp"}


def _antete_headers():
    """Antetele din app/_headers (formatul Cloudflare Static Assets, regula /*)."""
    h = {}
    for l in (RADACINA / "app" / "_headers").read_text(encoding="utf-8").splitlines():
        if l.startswith("  ") and ":" in l:
            k, v = l.strip().split(":", 1); h[k.strip()] = v.strip()
    return h


async def _serveste_app(route, gazda, antete=None):
    """Servește app/ la rădăcina unei gazde (ca Worker-ul cu Static Assets); SPA: căile necunoscute -> index.html."""
    import pathlib
    cale = route.request.url[len(gazda):].split("?")[0].lstrip("/") or "index.html"
    f = RADACINA / "app" / cale
    if not f.is_file() or cale.startswith("_"):
        f = RADACINA / "app" / "index.html"
    await route.fulfill(status=200, body=f.read_bytes(), headers={**(antete or {}), "Content-Type": _TIPURI.get(f.suffix, "application/octet-stream")})


async def test_bin12_csp_fara_incalcari(pg, ctx):
    gazda = "https://bingo-ai.exemplu.workers.dev"
    ant = _antete_headers()
    csp = ant.get("Content-Security-Policy", "")
    for d in ["default-src 'self'", "script-src 'self'", "object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'", "connect-src 'self'"]:
        verifica(d in csp, f"lipsește {d} din CSP")
    verifica("unsafe-inline" not in csp and "'unsafe-eval'" not in csp and "'wasm-unsafe-eval'" in csp, "CSP permite cod inline")
    for k in ["X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy"]:
        verifica(k in ant, f"lipsește antetul {k}")
    html = (RADACINA / "app" / "index.html").read_text(encoding="utf-8")
    import re
    verifica(not re.search(r"<script>|<style>| on[a-z]+=\"| style=\"", html), "cod inline în index.html")
    cereri = []

    async def h(route):
        if route.request.url.endswith("/api/chat"):
            cereri.append(1); return await ai_ok(route, "răspuns CSP")
        await _serveste_app(route, gazda, ant)
    await ctx.route(gazda + "/**", h)
    incalcari, erori = [], []
    pg.on("console", lambda m: m.type == "error" and erori.append(m.text))
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.add_init_script("document.addEventListener('securitypolicyviolation', e => (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + e.blockedURI))")
    await pg.goto(gazda + "/")
    await pg.evaluate("d => { localStorage.clear(); localStorage.setItem('bingo06', JSON.stringify(d)); }", {**DATE_V07, "endpoint": ""})
    await pg.goto(gazda + "/")
    await pg.evaluate("() => navigator.serviceWorker.ready.then(() => true)")
    await pg.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=15000)
    await pg.click("#msg")
    await pg.fill("#msg", "salut"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("() => document.querySelectorAll('#chat .bubble').length >= 3", timeout=10000)
    verifica(await pg.locator("#chat .bubble").last.text_content() == "răspuns CSP" and cereri == [1], "chatul nu funcționează sub CSP")
    for t in ["Acte", "Revizii", "Piese", "Setări", "AI", "Garaj"]:
        await pg.click("#msg" if t=="AI" else f"nav >> text={t}")
    await pg.click("nav >> text=Setări"); await pg.click("text=↻ Intro"); await pg.wait_for_timeout(300)
    incalcari = await pg.evaluate("() => window.__csp || []")
    verifica(incalcari == [], f"încălcări CSP: {incalcari}")
    verifica(erori == [], f"erori în consolă: {erori}")


_A11Y_JS = """()=>{const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return [.2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]),m[3]===undefined?1:m[3]]};
const bg=e=>{while(e){const c=getComputedStyle(e).backgroundColor;const m=c.match(/[\\d.]+/g);if(m&&(m[3]===undefined||+m[3]>0.5))return c;e=e.parentElement}return 'rgb(255,255,255)'};
const out={mici:[],contrast:[]};
for(const s of ['garage','assistant','docs','maintenance','parts','settings']){document.querySelectorAll('section').forEach(x=>x.classList.toggle('hidden',x.id!==s));
document.querySelectorAll('#app button,#app input,#app select').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.height<48||r.width<48))out.mici.push(s+' '+(e.id||e.textContent.trim().slice(0,20)||e.type)+' '+Math.round(r.width)+'x'+Math.round(r.height))});
document.querySelectorAll('#app *').forEach(e=>{if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const r=e.getBoundingClientRect();if(!r.width)return;const cs=getComputedStyle(e);const a=L(cs.color)[0],b=L(bg(e))[0];const k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);const big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&+cs.fontWeight>=700);if(k<(big?3:4.5))out.contrast.push(s+' '+e.tagName+'#'+e.id+'.'+e.className+' '+cs.color+' pe '+bg(e)+' = '+k.toFixed(2))})}
out.mici=[...new Set(out.mici)];out.contrast=[...new Set(out.contrast)];return out}"""


async def test_bin11_accesibilitate(pg, ctx):
    trimise = await _numara_cereri(pg)
    await seteaza(pg, date={**DATE_V07, "name": "Bobo"})
    m = await pg.evaluate(_A11Y_JS)
    await seteaza(pg, date={**DATE_V07, "name": "Bobo"})
    verifica(m["contrast"] == [], f"contrast sub WCAG AA: {m['contrast']}")
    tinte = await pg.evaluate("""() => [...document.querySelectorAll('nav button')].map(b => { const r = b.getBoundingClientRect();
        return Math.round(Math.min(r.width, r.height)); })""")
    verifica(all(h >= 48 for h in tinte), f"ținte tactile nav < 48 px: {tinte}")
    chat = await pg.evaluate("() => { const c = document.getElementById('chat'); return [c.getAttribute('role'), c.getAttribute('aria-live'), c.getAttribute('aria-label')]; }")
    verifica(chat == ["log", "polite", "Conversație"], f"zona de chat: {chat}")
    fara = await pg.evaluate("""() => [...document.querySelectorAll('input,select')].filter(e => e.type !== 'hidden' && !e.getAttribute('aria-label') && !e.closest('label')).map(e => e.id)""")
    verifica(fara == [], f"câmpuri fără etichetă: {fara}")
    await pg.click("#msg")
    await pg.fill("#msg", "salut"); await pg.press("#msg", "Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length >= 3", timeout=10000)
    et = await pg.evaluate("() => [...document.querySelectorAll('#chat .bubble')].slice(1).map(b => b.getAttribute('aria-label'))")
    verifica(et == ["Tu", "Bobo"], f"etichete Tu/asistent: {et}")
    snap = await pg.locator("#assistant").aria_snapshot()
    verifica('log "Conversație"' in snap and 'article "Tu"' in snap, "arbore de accesibilitate: " + snap.replace(chr(10), ' | '))
    await pg.click("nav >> text=Acte")
    cur = await pg.evaluate("() => [...document.querySelectorAll('nav [aria-current]')].map(b => b.textContent)")
    verifica(cur == ["Acte"], f"aria-current: {cur}")
    await pg.keyboard.press("Tab")
    st = await pg.evaluate("() => getComputedStyle(document.activeElement).outlineStyle")
    verifica(st == "solid", f"focus nevizibil: {st}")



async def test_bin19_intro(pg, ctx):
    await seteaza(pg, date=DATE_V07)
    await pg.evaluate("() => localStorage.setItem('bingo06', JSON.stringify({...JSON.parse(localStorage.getItem('bingo06')), lang: 'de'}))")
    await pg.reload()
    verifica(await pg.evaluate("() => document.documentElement.lang") == "de", "html lang nu urmează limba")
    verifica("v0.7" in await pg.text_content("#setup .muted") and "v0.6" not in await pg.content(), "text de versiune")
    await pg.click("#skipIntro")
    await pg.clock.install()
    await pg.click("nav >> text=Setări")
    await pg.click("text=↻ Intro")
    verifica(await pg.text_content("#welcome") == "Willkommen!", "mesaj de bun venit")
    await pg.clock.run_for(1000)
    await pg.evaluate("replay()")
    await pg.clock.run_for(1200)
    verifica(await pg.is_visible("#intro"), "intro închis de un temporizator vechi")
    await pg.clock.run_for(950)
    verifica(await pg.is_visible("#app") and not await pg.is_visible("#intro"), "intro neînchis")
    await pg.click("text=↻ Intro")
    await pg.click("#intro")
    verifica(await pg.is_visible("#app"), "atingerea nu sare peste intro")
    await pg.click("text=↻ Intro"); await pg.keyboard.press("Escape")
    verifica(await pg.is_visible("#app"), "Escape nu sare peste intro")
    await pg.emulate_media(reduced_motion="reduce")
    await pg.click("text=↻ Intro"); await pg.clock.run_for(900)
    verifica(await pg.is_visible("#app"), "intro lung cu „mișcare redusă”")


async def test_bin21_confidentialitate(pg, ctx):
    import re
    js = (RADACINA / "app" / "app.js").read_text(encoding="utf-8")
    pol = (RADACINA / "app" / "confidentialitate.html").read_text(encoding="utf-8")
    # politica trebuie să corespundă codului: câte mesaje se trimit/păstrează și ce câmpuri pleacă
    trimise = int(re.search(r"ISTORIC_TRIMIS\s*=\s*(\d+)", js).group(1)); pastrate = int(re.search(r"MAXCHAT\s*=\s*(\d+)", js).group(1))
    verifica(f"ultimele {trimise} de mesaje" in pol and f"cel mult {pastrate} de mesaje" in pol, "numărul de mesaje din politică diferă de cod")
    verifica("2 zile" in pol and "2 * 86400000" in (RADACINA / "worker" / "src" / "index.js").read_text(encoding="utf-8"), "retenția contorului diferă")
    verifica(not re.search(r"<script|<style| on[a-z]+=\"| style=\"", pol), "cod inline în politică (CSP)")
    gazda = "https://bingo-ai.exemplu.workers.dev"; ant = _antete_headers()
    await ctx.route(gazda + "/**", lambda r: _serveste_app(r, gazda, ant))
    await pg.add_init_script("document.addEventListener('securitypolicyviolation', e => (window.__csp = window.__csp || []).push(e.violatedDirective))")
    await pg.goto(gazda + "/")
    await pg.evaluate("d => localStorage.setItem('bingo06', JSON.stringify(d))", DATE_V07)
    await pg.goto(gazda + "/")
    await pg.evaluate("() => navigator.serviceWorker.ready.then(() => true)")
    await pg.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=15000)
    await pg.click("nav >> text=Setări"); await pg.click("#legal")
    await pg.wait_for_url(gazda + "/confidentialitate.html")
    verifica(await pg.text_content("h1") == "Politica de confidențialitate", "pagina nu s-a deschis")
    await ctx.set_offline(True)
    try:
        await pg.reload()
        verifica(await pg.text_content("h1") == "Politica de confidențialitate", "politica nu e disponibilă offline")
        await pg.click("text=← Înapoi la aplicație")
        await pg.wait_for_selector("#app:not(.hidden)", timeout=10000)
    finally:
        await ctx.set_offline(False)
    verifica(await pg.evaluate("() => window.__csp || []") == [], "încălcări CSP")



async def test_garaj_vin_chat(pg, ctx):
    requests=await _numara_cereri(pg)
    await seteaza(pg, date=DATE_V07)
    await pg.click("#editTop")
    await pg.fill("#vin", "invalid")
    await pg.click("#profile >> text=Salvează")
    verifica("VIN" in await pg.inner_text("#profileErr") and "vin" not in (await stocat(pg))["car"], "VIN invalid acceptat")
    await pg.fill("#vin", "test123456789abcd")
    await pg.click("#profile >> text=Salvează")
    await pg.reload()
    verifica((await stocat(pg))["car"]["vin"]=="TEST123456789ABCD", "VIN nepăstrat")
    await pg.click("nav >> text=Setări")
    await pg.select_option("#personality", "expert")
    await pg.click("#msg");await pg.fill("#msg","Când schimb uleiul?");await pg.press("#msg","Enter")
    await pg.wait_for_function("document.querySelectorAll('#chat .bubble').length === 3",timeout=5000)
    verifica(requests[0]['personality']=="expert" and requests[0]["car"]=={**DATE_V07["car"],"make":"DACIA","model":"LOGAN"},"date neașteptate în profilul trimis")
    verifica("TEST1234" not in json.dumps(requests) and "rca" not in requests[0],"VIN sau termene în chat")
    await pg.click("#editTop");await pg.fill("#model","Temp");await pg.click("#anuleazaProfil")
    verifica((await stocat(pg))["car"]["model"]=="LOGAN","anularea a schimbat profilul")

async def test_garaj_km_si_acte(pg,ctx):
    await _ceas(pg)
    await seteaza(pg,date={**DATE_V07,"rca":"2027-03-18","itp":"2026-12-17","oil":"115000","interval":"8000"})
    verifica("8 / 8" in await pg.inner_text("#garageStatus"),"progres incorect")
    verifica("90 de zile" in await pg.inner_text("#garageAlerts"), "pragul RCA la 90 de zile")
    await pg.click("#garageAlerts button:first-child")
    verifica(await pg.is_visible("#itp") and await pg.evaluate("document.activeElement.id")=="itp","prioritate termen depășit")
    await pg.fill("#itp","");await pg.dispatch_event("#itp","change")
    await pg.click("nav >> text=Revizii");await _km(pg,"122500")
    await pg.click("nav >> text=Garaj")
    verifica("7 / 8" in await pg.inner_text("#garageStatus") and "500 km" in await pg.inner_text("#garageAlerts"),"date desincronizate")
    await pg.click("#msg");verifica(await pg.is_visible("#assistant"), "asistentul nu se deschide din Garaj")

async def test_import_schimbare_server(pg,ctx):
    await seteaza(pg,date={**DATE_V07,"token":"local"})
    await _import(pg,json.dumps({**DATE_V07,"endpoint":"https://alt.example/chat","token":"din fisier"}))
    verifica("token" not in (await stocat(pg)), "un alt server ar primi codul de acces")


async def test_bin38_export_calendar_offline(pg,ctx):
    await _ceas(pg)
    await seteaza(pg,date={**DATE_V07,"rca":"2027-03-18","itp":"2026-12-19","rov":""})
    await _sw_activ(pg)
    await ctx.set_offline(True)
    try:
        await pg.reload()
        await pg.click("nav >> text=Revizii")
        await pg.fill("#service","2026-12-25");await pg.dispatch_event("#service","change")
        verifica(await pg.inner_text("#serviceSt")=="Revizie în 7 zile", "stare revizie")
        await pg.click("#maintenance >> text=Notificări și calendar")
        async with pg.expect_download(timeout=5000) as dl:
            await pg.click("#calendarDownload")
        raw=(await (await dl.value).path()).read_bytes()
        verifica(raw.endswith(b"END:VCALENDAR\r\n") and b"\n" not in raw.replace(b"\r\n",b""), "linii ICS incorecte")
        verifica(raw.count(b"BEGIN:VEVENT")==8 and raw.count(b"BEGIN:VALARM")==8,"ore din trecut sau alerte lipsă")
        verifica(b"DTSTART:20261219T090000" in raw and b"DTSTART:20261225T090000" in raw and b"DTSTART:20261218" not in raw, "momente calendar")
        verifica(b"Logan" not in raw and b"120000" not in raw,"profil inclus în calendar")
        verifica(max(map(len,raw.split(b'\r\n')))<=75,"linii calendar prea lungi")
        await pg.reload()
        verifica("Revizie în 7 zile" in await pg.inner_text("#garageAlerts"),"revizia lipsește din Garaj")
    finally:
        await ctx.set_offline(False)


async def test_bin38_schimbare_ora_si_an_bisect(pg,ctx):
    alte=await ctx.browser.new_context(timezone_id="Europe/Bucharest")
    try:
        page=await alte.new_page()
        await page.goto(APP)
        for date in ["2027-03-28","2027-10-31","2028-02-29"]:
            events=await page.evaluate("""d=>BingoAlerts.plan({rca:d,itp:'invalid'},new Date(2026,0,1))
                .map(e=>[e.lead,e.when.getHours(),zileRamase(d,e.when)])""",date)
            verifica(events==[[x,9,x] for x in [90,60,30,7,1,0]],str(events))
    finally:
        await alte.close()


_MOCK_PUSH = """(() => {
  const sub = {toJSON:()=>({endpoint:"https://fcm.googleapis.com/fcm/send/TESTtoken0000000000",keys:{auth:"exemplu",p256dh:"exemplu"}}),
               unsubscribe:async()=>{window.__sub=false;return true}};
  window.__perm=0;window.__sub=false;
  Object.defineProperty(window,"Notification",{configurable:true,value:{permission:"default",requestPermission:async()=>{
    window.__perm++;return Notification.permission=window.__deny?"denied":"granted";
  }}});
  Object.defineProperty(window,"PushManager",{configurable:true,value:class PushManager{}});
  Object.defineProperty(navigator.serviceWorker,"getRegistration",{value:async()=>({active:true,pushManager:{
    getSubscription:async()=>window.__sub?sub:null,subscribe:async opts=>{
       if(!opts.userVisibleOnly||!opts.applicationServerKey)throw Error('opțiuni incorecte');
       window.__sub=true;return sub
    }
  }})});
})();"""


async def test_bin38_push_opt_in_editare_si_anulare(pg,ctx):
    await pg.add_init_script(_MOCK_PUSH)
    cereri=[]
    async def api(route):
        if route.request.url.endswith("config"):
            return await route.fulfill(json={"publicKey":"B"*87})
        body=route.request.post_data_json
        cereri.append(body)
        await route.fulfill(json={"count":len(body["times"])})
    await ctx.route(BAZA+"/api/alerte**",api)
    await seteaza(pg,date={**DATE_V07,"rca":"2028-07-12","itp":"2028-07-12","rov":"","endpoint":"/api/chat","token":"doar-local"})
    await _sw_activ(pg)
    await pg.click("nav >> text=Setări")
    verifica(await pg.evaluate("window.__perm")==0 and not cereri, "activare fără gest")
    await pg.click("#pushToggle")
    await pg.wait_for_function("pushStatus.textContent.includes('Notificări active')",timeout=5500)
    verifica(await pg.evaluate("window.__perm")==1 and len(cereri)==1,"permisiune sau cerere duplicată")
    verifica(sorted(cereri[0])==["subscription","times"] and len(cereri[0]["times"])==6,"abonament, termene comasate")
    verifica("Logan" not in json.dumps(cereri) and "doar-local" not in json.dumps(cereri),"profil transmis")
    await pg.click("nav >> text=Acte");await pg.fill("#rca","");await pg.dispatch_event("#rca","change")
    await pg.click("#docs >> text=Notificări și calendar")
    await pg.wait_for_timeout(650)
    verifica(len(cereri)==2 and len(cereri[1]["times"])==4, "modificare nesincronizată")
    await pg.click("#pushToggle")
    await pg.wait_for_function("pushStatus.textContent.includes('oprite')",timeout=4500)
    verifica(len(cereri)==3 and cereri[2]["times"]==[] and not await pg.evaluate("window.__sub"),"anulare incompletă")
    verifica(await pg.evaluate("localStorage.getItem('bingo_push_v1')") is None,"preferința nu a fost anulată")


async def test_bin38_push_refuzat(pg,ctx):
    await pg.add_init_script(_MOCK_PUSH)
    await ctx.route(BAZA+"/api/alerte/config",lambda route:route.fulfill(json={"publicKey":"B"*87}))
    await seteaza(pg,date={**DATE_V07,"rca":"2028-07-12","endpoint":"/api/chat","token":"doar-local"})
    await pg.evaluate("window.__deny=true")
    await pg.click("nav >> text=Setări");await pg.click("#pushToggle")
    await pg.wait_for_function("pushStatus.textContent.includes('Permisiunea')",timeout=5000)
    verifica(not await pg.evaluate("window.__sub") and await pg.is_enabled("#calendarDownload"),"refuzul nu a fost respectat")


async def test_bin38_receptie_push_discreta(pg,ctx):
    await seteaza(pg,date=DATE_V07)
    await _sw_activ(pg)
    sw=ctx.service_workers[0]
    res=await sw.evaluate("""async () => {
      let notif=null,prom=null,open=null;
      self.registration.showNotification=async (title,opts)=>{notif={title,...opts}};
      const event=new Event('push');
      event.waitUntil=p=>prom=p;
      self.dispatchEvent(event);await prom;
      const click=new Event('notificationclick');
      click.notification={close(){}};
      click.waitUntil=p=>prom=p;
      self.clients.matchAll=async()=>[];
      self.clients.openWindow=async url=>open=url;
      self.dispatchEvent(click);await prom;
      return {notif,open};
    }""")
    verifica(res["notif"]["title"]=="BINGO AI" and res["open"]==BAZA+"/app/" and "Logan" not in str(res),"conținut neașteptat")


TESTE = [test_harta_si_bara_ai,
    test_bin38_export_calendar_offline,
    test_bin38_schimbare_ora_si_an_bisect,
    test_bin38_push_opt_in_editare_si_anulare,
    test_bin38_push_refuzat,
    test_bin38_receptie_push_discreta,

    test_date_corupte_fara_backup, test_date_corupte_restaurate_din_backup, test_compatibilitate_format_v07,
    test_valori_invalide_in_stocare, test_validare_profil, test_editare_profil,
    test_validare_intretinere_si_documente, test_localstorage_indisponibil, test_cota_depasita,
    test_copie_de_siguranta, test_istoric_chat_pastrat, test_import_valid, test_import_invalid_nu_modifica,
    test_import_anulat_nu_modifica,
    test_regresie_flux_initial, test_regresie_taburi, test_regresie_ulei, test_regresie_cautare_google,
    test_regresie_chat_contract_xp_xss, test_regresie_offline_mesaj, test_regresie_export,
    test_regresie_design_mobil,
    test_android_enter_trimite, test_android_buton_o_singura_cerere, test_android_raspuns_in_vizor,
    test_android_tastatura_mica, test_android_enter_cautare_piese, test_android_atribute,
    test_chat_fara_cereri_simultane, test_chat_timeout_30s, test_chat_erori_in_romana, test_chat_cod_acces_si_export,
    test_chat_istoric_trimis_limitat, test_chat_adresa_automata_workers_dev, test_e2e_interfata_cu_worker_real,
    test_schema_migrare_din_v07, test_schema_invalida_tratata_ca_v07, test_schema_versiune_mai_noua_pastrata,
    test_compatibilitate_inversa_cu_originalul, test_import_instantaneu_si_anulare,
    test_import_anulare_refuzata_nu_modifica, test_import_pastreaza_codul_de_acces, test_dimensiune_maxima_date,
    test_pwa_manifest_valid, test_pwa_pictograme, test_pwa_etichete_head,
    test_pwa_service_worker_si_cache, test_pwa_offline_dupa_prima_incarcare, test_pwa_offline_ai_si_cautare_fara_simulare,
    test_pwa_la_radacina_worker_api_fara_cache, test_pwa_control_fara_service_worker_offline_esueaza,
    test_pwa_actualizare_controlata_fara_pierderea_datelor, test_pwa_versiune_raportata,
    test_pwa_imagini_istorice_si_intro_vectorial, test_pwa_imagini_optimizate, test_pwa_instalabila_dupa_chrome,
    test_bin18_calcul_zile_bisecti_si_fusuri_orare, test_bin18_texte_si_praguri_documente, test_bin18_calcul_ulei,
    test_bin18_documente_afisare_si_culori, test_bin18_documente_modificare_expirat_azi_golire,
    test_bin18_documente_date_vechi_si_corupte, test_bin18_documente_offline,
    test_bin18_ulei_kilometraj_actual, test_bin18_ulei_kilometraj_incorect, test_bin18_ulei_sincron_cu_profilul_si_date_vechi,
    test_bin18_ulei_offline, test_bin18_rezumat_asistent, test_bin18_trecerea_la_ziua_urmatoare, test_bin18_rezumat_offline,
    test_bin60_temporizatoare_oprite_cand_ascuns, test_bin12_csp_fara_incalcari,
    test_bin11_accesibilitate, test_bin19_intro,
    test_bin21_confidentialitate, test_garaj_vin_chat, test_garaj_km_si_acte, test_import_schimbare_server,
]

if __name__ == "__main__":
    # opțional: python test_app.py <filtru>  -> rulează doar testele care conțin filtrul (rezultate separate)
    filtru = sys.argv[1] if len(sys.argv) > 1 else ""
    alese = [t for t in TESTE if filtru in t.__name__]
    fisier = "rezultate_app.json" if not filtru else "rezultate_partial.json"
    sys.exit(1 if asyncio.run(ruleaza(alese, fisier)) else 0)
