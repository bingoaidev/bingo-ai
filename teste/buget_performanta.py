"""BIN-60: buget de performanță (BINGO AI Quality Standard), test de regresie în CI.

Android EMULAT (Pixel 7, Chromium headless) – nu înlocuiește măsurarea pe telefon real (BIN-15).
Profiluri: „mediu” (CPU ×4) și „slab” (CPU ×6 + rețea 1,6 Mbps / 150 ms). 3 rulări, se ia mediana.
Ieșire cu cod 1 dacă un buget este depășit. Limită totală 58 s. Rezultate: rezultate_performanta.json
"""
import asyncio, json, statistics, sys
sys.path.insert(0, '.')
from cadru import porneste_server, BAZA
from playwright.async_api import async_playwright

DATE = {"lang": "ro", "car": {"make": "Dacia", "model": "Logan", "year": "2015", "km": "150000"}, "schema": 1, "xp": 0}
# Bugete (STANDARD_CALITATE.md: pornire ≤ 2 s). Pragurile de memorie și transfer au marjă față de valorile de bază (~10 MB, ~80 KB).
BUGET = {"fcp_ms": 2000, "aplicatie_vizibila_ms": 2000, "heap_mb": 20, "transfer_kb": 300, "sarcini_lungi_ms": 200}
PROFILURI = [("mediu (CPU x4)", 4, None), ("slab (CPU x6, 1,6 Mbps)", 6, (150, 1.6e6 / 8, 0.75e6 / 8))]
MASURA = """() => { const n = performance.getEntriesByType('navigation')[0];
  const f = performance.getEntriesByName('first-contentful-paint')[0];
  return { fcp_ms: f ? Math.round(f.startTime) : 99999, aplicatie_vizibila_ms: Math.round(window.__vizibil || 99999),
    heap_mb: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 104857.6) / 10 : 0,
    transfer_kb: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + r.transferSize, n.transferSize) / 1024),
    sarcini_lungi_ms: Math.round(window.__lungi || 0) }; }"""
INIT = """window.__lungi = 0; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lungi = Math.max(window.__lungi, e.duration))).observe({type: 'longtask', buffered: true}); } catch (e) {}
new MutationObserver((m, o) => { const a = document.getElementById('app'); if (a && !a.classList.contains('hidden')) { window.__vizibil = performance.now(); o.disconnect(); } }).observe(document, {subtree: true, attributes: true, childList: true});"""


async def main():
    srv = porneste_server(); rez = {"mediu": "Android emulat (Pixel 7, Chromium headless) – NU telefon real", "buget": BUGET, "profiluri": {}}
    esec = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for nume, cpu, retea in PROFILURI:
            v = []
            for _ in range(3):
                ctx = await b.new_context(**p.devices["Pixel 7"]); pg = await ctx.new_page()
                await pg.add_init_script(f"localStorage.setItem('bingo06',{json.dumps(json.dumps(DATE))});" + INIT)
                cdp = await ctx.new_cdp_session(pg)
                await cdp.send("Emulation.setCPUThrottlingRate", {"rate": cpu})
                if retea:
                    await cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": retea[0], "downloadThroughput": retea[1], "uploadThroughput": retea[2]})
                await pg.goto(BAZA + "/app/index.html", wait_until="load", timeout=20000)
                await pg.wait_for_selector("#app:not(.hidden)", timeout=10000)
                await pg.wait_for_timeout(300)
                v.append(await pg.evaluate(MASURA)); await ctx.close()
            med = {k: statistics.median(x[k] for x in v) for k in BUGET}
            rez["profiluri"][nume] = {"mediana": med, "rulari": v}
            esec += [f"{nume}: {k} = {med[k]} > {BUGET[k]}" for k in BUGET if med[k] > BUGET[k]]
        await b.close()
    srv.shutdown()
    rez["depasiri"] = esec
    json.dump(rez, open("rezultate_performanta.json", "w"), ensure_ascii=False, indent=1)
    for n, d in rez["profiluri"].items():
        print(n, d["mediana"])
    print("BUGET DEPĂȘIT:\n  " + "\n  ".join(esec) if esec else "Toate bugetele respectate (emulare).")
    return 1 if esec else 0

sys.exit(asyncio.run(asyncio.wait_for(main(), 58)))
