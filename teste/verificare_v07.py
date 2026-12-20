"""Verificare automată BINGO 0.7 pe Android emulat (Pixel 7).

Rulare (din rădăcina repository-ului):
    pip install playwright && python -m playwright install chromium
    python teste/verificare_v07.py

- Fiecare test rulează izolat (context nou de browser) și are limita de 60 s.
- Dacă un test eșuează sau depășește limita, eroarea este consemnată și
  se continuă cu următorul test.
- Serverul AI este simulat; nu se apelează niciun serviciu real și nu se publică nimic.
- Rezultatul: JSON afișat pe ecran și salvat în teste/rezultate_v07.json.
  Cheia "defect": true descrie comportamentul actual al versiunii 0.7.
"""
import asyncio
import functools
import http.server
import json
import pathlib
import threading
import time

from playwright.async_api import async_playwright

RADACINA = pathlib.Path(__file__).resolve().parent.parent
PORT = 8765
URL = f"http://127.0.0.1:{PORT}/arhiva/BINGO_v07_telefon.html"
AI = "https://ai.exemplu.test/api/chat"
HDR = {"Access-Control-Allow-Origin": "*"}
LIMITA_TEST_S = 60


class _Silentios(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def porneste_server():
    handler = functools.partial(_Silentios, directory=str(RADACINA))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


async def pregateste_aplicatia(pg, endpoint=None):
    """Sare peste intro scriind direct un profil valid în bingo06."""
    await pg.goto(URL)
    date = {"lang": "ro", "car": {"make": "Volvo", "model": "XC60", "year": "2018", "km": "150000"}}
    if endpoint:
        date["endpoint"] = endpoint
    await pg.evaluate("d => localStorage.setItem('bingo06', JSON.stringify(d))", date)
    await pg.goto(URL)


async def ai_ok(route):
    await route.fulfill(status=200, content_type="application/json", headers=HDR, body='{"reply":"ok"}')


# ---------------- teste ----------------

async def t_flux_initial(pg, ctx):
    await pg.goto(URL)
    await pg.click("text=Continuă")
    await pg.wait_for_selector("#profile:not(.hidden)", timeout=10000)
    await pg.fill("#make", "Volvo"); await pg.fill("#model", "XC60")
    await pg.fill("#year", "-5"); await pg.fill("#km", "-100")
    await pg.click("text=Salvează și continuă")
    car = await pg.evaluate("JSON.parse(localStorage.bingo06).car")
    await pg.reload()
    return {"profil_salvat": car, "profil_pastrat_dupa_reincarcare": await pg.is_visible("#app"),
            "defect": car.get("year") == "-5"}


async def t_tasta_enter(pg, ctx):
    await pregateste_aplicatia(pg)
    await pg.fill("#msg", "salut"); await pg.press("#msg", "Enter")
    trimis = (await pg.input_value("#msg")) == ""
    return {"enter_trimite": trimis, "defect": not trimis}


async def t_concurenta_si_xss(pg, ctx):
    apeluri = []

    async def lent(route):
        apeluri.append(json.loads(route.request.post_data))
        await asyncio.sleep(1)
        await route.fulfill(status=200, content_type="application/json", headers=HDR,
                            body=json.dumps({"reply": "<img src=x onerror=alert(1)> răspuns"}))
    await pg.route(AI, lent)
    await pregateste_aplicatia(pg, AI)
    for m in "abc":
        await pg.fill("#msg", m); await pg.click("#assistant >> text=Trimite")
    await pg.wait_for_timeout(2000)
    return {"cereri_simultane": len(apeluri), "istoric_trimis": [len(a["history"]) for a in apeluri],
            "chei_payload": sorted(apeluri[0]) if apeluri else [],
            "xss_img_randat": await pg.locator("#chat img").count(), "defect": len(apeluri) > 1}


async def t_fara_timeout(pg, ctx):
    # Serverul simulat nu răspunde; după 12 s cererea este anulată de test.
    async def blocat(route):
        await asyncio.sleep(12)
        await route.abort()
    await pg.route(AI, blocat)
    await pregateste_aplicatia(pg, AI)
    await pg.fill("#msg", "timeout?"); await pg.click("#assistant >> text=Trimite")
    await pg.wait_for_timeout(10000)
    stare = await pg.text_content("#state")
    return {"stare_dupa_10s": stare, "defect": bool(stare)}


async def t_layout_chat_lung(pg, ctx):
    await pg.route(AI, ai_ok)
    await pregateste_aplicatia(pg, AI)
    for i in range(12):
        await pg.fill("#msg", f"mesaj {i}"); await pg.click("#assistant >> text=Trimite")
        await pg.wait_for_timeout(100)
    box = await pg.locator("#msg").bounding_box()
    h = pg.viewport_size["height"]
    return {"camp_mesaj_y": round(box["y"]), "inaltime_ecran": h, "defect": box["y"] > h}


async def t_ulei(pg, ctx):
    await pregateste_aplicatia(pg)
    await pg.click("text=Întreținere")
    await pg.fill("#oil", "150000"); await pg.dispatch_event("#oil", "change")
    txt = await pg.text_content("#nextOil")
    return {"ulei": txt, "defect": "160.000" not in txt}


async def t_offline(pg, ctx):
    await pregateste_aplicatia(pg, AI)
    await ctx.set_offline(True)
    await pg.fill("#msg", "x"); await pg.click("#assistant >> text=Trimite")
    mesaj = await pg.locator("#chat .bubble").last.text_content()
    try:
        await pg.reload(timeout=5000)
        reinc = "OK"
    except Exception as e:
        reinc = str(e).split("\n")[0][:80]
    await ctx.set_offline(False)
    return {"mesaj_offline": mesaj, "reincarcare_offline": reinc, "defect": reinc != "OK"}


async def t_date_corupte(pg, ctx):
    erori = []
    pg.on("pageerror", lambda e: erori.append(str(e)))
    await pg.goto(URL)
    await pg.evaluate("localStorage.setItem('bingo06','{corupt')")
    await pg.goto(URL); await pg.wait_for_timeout(300)
    await pg.click("text=Continuă"); await pg.wait_for_timeout(300)
    raspunde = await pg.is_visible("#intro")
    return {"erori": erori[:1], "aplicatia_raspunde": raspunde, "defect": not raspunde}


TESTE = [t_flux_initial, t_tasta_enter, t_concurenta_si_xss, t_fara_timeout,
         t_layout_chat_lung, t_ulei, t_offline, t_date_corupte]


async def main():
    rezultate = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for test in TESTE:
            t0 = time.time()
            ctx = await browser.new_context(**p.devices["Pixel 7"])
            pg = await ctx.new_page()
            try:
                r = await asyncio.wait_for(test(pg, ctx), timeout=LIMITA_TEST_S)
                r["stare"] = "executat"
            except asyncio.TimeoutError:
                r = {"stare": "EȘUAT", "eroare": f"depășit limita de {LIMITA_TEST_S} s"}
            except Exception as e:
                r = {"stare": "EȘUAT", "eroare": str(e).split("\n")[0][:200]}
            r["durata_s"] = round(time.time() - t0, 1)
            try:
                await asyncio.wait_for(ctx.close(), timeout=10)
            except Exception:
                pass
            rezultate[test.__name__] = r
            print(f"{test.__name__}: {r['stare']} ({r['durata_s']} s)", flush=True)
        await browser.close()
    text = json.dumps(rezultate, ensure_ascii=False, indent=1)
    (RADACINA / "teste" / "rezultate_v07.json").write_text(text + "\n", encoding="utf-8")
    print(text)


if __name__ == "__main__":
    server = porneste_server()
    try:
        asyncio.run(main())
    finally:
        server.shutdown()
