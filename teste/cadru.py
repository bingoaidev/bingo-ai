"""Cadru comun de testare BINGO (Playwright, Android emulat Pixel 7).

- server HTTP local pe 127.0.0.1 (nu se publică nimic);
- fiecare test rulează într-un context nou de browser, cu limită de 60 s;
- un test eșuat/depășit este consemnat, iar rularea continuă;
- serverul AI este întotdeauna simulat (nu se consumă Cloudflare Workers AI).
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
BAZA = f"http://127.0.0.1:{PORT}"
AI = "https://ai.exemplu.test/api/chat"
HDR = {"Access-Control-Allow-Origin": "*"}
LIMITA_TEST_S = 60


class _Silentios(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".webmanifest": "application/manifest+json", ".js": "text/javascript", ".webp": "image/webp"}

    def log_message(self, *a):
        pass

    def handle(self):  # browserul poate închide conexiunea la închiderea contextului; nu e o eroare a aplicației
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            pass


def porneste_server():
    handler = functools.partial(_Silentios, directory=str(RADACINA))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


async def ai_ok(route, raspuns="ok"):
    await route.fulfill(status=200, content_type="application/json", headers=HDR,
                        body=json.dumps({"reply": raspuns}))


class Esec(AssertionError):
    pass


def verifica(conditie, mesaj):
    if not conditie:
        raise Esec(mesaj)


async def ruleaza(teste, fisier_rezultate):
    rezultate, esuate = {}, 0
    server = porneste_server()
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            for test in teste:
                t0 = time.time()
                ctx = await browser.new_context(**p.devices["Pixel 7"], accept_downloads=True)
                pg = await ctx.new_page()
                erori_js = []
                pg.on("pageerror", lambda e: erori_js.append(str(e)))
                try:
                    detalii = await asyncio.wait_for(test(pg, ctx), timeout=LIMITA_TEST_S) or {}
                    r = {"stare": "TRECUT", **detalii}
                except asyncio.TimeoutError:
                    r = {"stare": "EȘUAT", "eroare": f"depășit limita de {LIMITA_TEST_S} s"}
                except Exception as e:  # se consemnează și se continuă
                    r = {"stare": "EȘUAT", "eroare": f"{type(e).__name__}: {(str(e).splitlines() or [repr(e)])[0][:200]}"}
                if erori_js and r["stare"] == "TRECUT" and not getattr(test, "permite_erori_js", False):
                    r = {"stare": "EȘUAT", "eroare": "eroare JavaScript: " + erori_js[0][:200]}
                r["durata_s"] = round(time.time() - t0, 1)
                try:
                    await asyncio.wait_for(ctx.close(), timeout=10)
                except Exception:
                    pass
                esuate += r["stare"] != "TRECUT"
                rezultate[test.__name__] = r
                print(f"{r['stare']:7} {test.__name__} ({r['durata_s']} s)"
                      + (f" – {r['eroare']}" if "eroare" in r else ""), flush=True)
            await browser.close()
    finally:
        server.shutdown()
    rezumat = {"total": len(teste), "trecute": len(teste) - esuate, "esuate": esuate}
    text = json.dumps({"rezumat": rezumat, "teste": rezultate}, ensure_ascii=False, indent=1)
    (RADACINA / "teste" / fisier_rezultate).write_text(text + "\n", encoding="utf-8")
    print(json.dumps(rezumat, ensure_ascii=False))
    return esuate
