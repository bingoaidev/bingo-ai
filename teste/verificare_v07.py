"""Verificare automată BINGO 0.7 pe Android emulat (Pixel 7).

Rulare (din rădăcina repository-ului):
    pip install playwright && python -m playwright install chromium
    python teste/verificare_v07.py

Scriptul pornește un server local, nu apelează niciun serviciu AI real
(serverul AI este simulat) și nu publică nimic. Afișează rezultatele în JSON.
Valorile marcate DEFECT descriu comportamentul actual al versiunii 0.7.
"""
import asyncio
import functools
import http.server
import json
import pathlib
import threading

from playwright.async_api import async_playwright

RADACINA = pathlib.Path(__file__).resolve().parent.parent
PORT = 8765
URL = f"http://127.0.0.1:{PORT}/BINGO_v07_telefon.html"
AI_SIMULAT = "https://ai.exemplu.test/api/chat"


def porneste_server():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(RADACINA))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


async def main():
    r = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        dev = p.devices["Pixel 7"]
        ctx = await browser.new_context(**dev)
        pg = await ctx.new_page()
        erori = []
        pg.on("pageerror", lambda e: erori.append(str(e)))
        hdr = {"Access-Control-Allow-Origin": "*"}

        await pg.goto(URL)
        await pg.click("text=Continuă")
        await pg.wait_for_timeout(5000)
        r["profil_dupa_intro"] = await pg.is_visible("#profile")

        await pg.fill("#make", "Volvo")
        await pg.fill("#model", "XC60")
        await pg.fill("#year", "-5")
        await pg.fill("#km", "-100")
        await pg.click("text=Salvează și continuă")
        r["profil_salvat_fara_validare (DEFECT daca an=-5)"] = await pg.evaluate("JSON.parse(localStorage.bingo06).car")

        await pg.fill("#msg", "salut")
        await pg.press("#msg", "Enter")
        r["enter_trimite_mesajul"] = (await pg.input_value("#msg")) == ""

        apeluri = []

        async def lent(route):
            apeluri.append(json.loads(route.request.post_data))
            await asyncio.sleep(1.5)
            await route.fulfill(status=200, content_type="application/json", headers=hdr,
                                body=json.dumps({"reply": "<img src=x onerror=alert(1)> răspuns"}))

        await pg.route(AI_SIMULAT, lent)
        await pg.click("text=Setări")
        await pg.fill("#endpoint", AI_SIMULAT)
        await pg.dispatch_event("#endpoint", "change")
        await pg.click("text=Asistent")
        for m in ["a", "b", "c"]:
            await pg.fill("#msg", m)
            await pg.click("#assistant >> text=Trimite")
        await pg.wait_for_timeout(2500)
        r["cereri_simultane (DEFECT daca >1)"] = len(apeluri)
        r["lungime_istoric_trimis"] = [len(a["history"]) for a in apeluri]
        r["chei_payload"] = sorted(apeluri[0].keys()) if apeluri else []
        r["xss_img_randat (trebuie 0)"] = await pg.locator("#chat img").count()

        async def blocat(route):
            await asyncio.sleep(40)

        await pg.unroute(AI_SIMULAT)
        await pg.route(AI_SIMULAT, blocat)
        await pg.fill("#msg", "timeout?")
        await pg.click("#assistant >> text=Trimite")
        await pg.wait_for_timeout(20000)
        r["stare_dupa_20s_fara_raspuns (DEFECT daca inca asteapta)"] = await pg.text_content("#state")
        await pg.unroute(AI_SIMULAT)

        async def ok(route):
            await route.fulfill(status=200, content_type="application/json", headers=hdr, body='{"reply":"ok"}')

        await pg.route(AI_SIMULAT, ok)
        for i in range(12):
            await pg.fill("#msg", f"mesaj {i}")
            await pg.click("#assistant >> text=Trimite")
            await pg.wait_for_timeout(150)
        box = await pg.locator("#msg").bounding_box()
        r["camp_mesaj_y / inaltime_ecran"] = [round(box["y"]), dev["viewport"]["height"]]

        await pg.click("text=Întreținere")
        await pg.fill("#oil", "150000")
        await pg.dispatch_event("#oil", "change")
        r["ulei"] = await pg.text_content("#nextOil")

        await ctx.set_offline(True)
        await pg.click("text=Asistent")
        await pg.fill("#msg", "x")
        await pg.click("#assistant >> text=Trimite")
        r["mesaj_offline"] = await pg.locator("#chat .bubble").last.text_content()
        try:
            await pg.reload(timeout=5000)
            r["reincarcare_offline"] = "OK"
        except Exception as e:  # fără service worker
            r["reincarcare_offline (DEFECT)"] = str(e).split("\n")[0][:80]
        await ctx.set_offline(False)

        await pg.goto(URL)
        r["profil_pastrat_dupa_reincarcare"] = await pg.is_visible("#app")
        r["istoric_chat_dupa_reincarcare"] = await pg.locator("#chat .bubble").count()

        await pg.evaluate("localStorage.setItem('bingo06','{corupt')")
        erori.clear()
        await pg.goto(URL)
        await pg.wait_for_timeout(500)
        await pg.click("text=Continuă")
        await pg.wait_for_timeout(300)
        r["date_corupte_erori (DEFECT daca exista)"] = erori[:1]
        r["date_corupte_aplicatia_raspunde"] = await pg.is_visible("#intro")
        await browser.close()
    print(json.dumps(r, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    server = porneste_server()
    try:
        asyncio.run(main())
    finally:
        server.shutdown()
