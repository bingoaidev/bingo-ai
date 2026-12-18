"""Măsurarea pornirii (BINGO AI Quality Standard, BIN-60): Android emulat Pixel 7, CPU ×4 și ×6 + rețea lentă.

Doar măsurare; nu modifică aplicația și nu folosește rețeaua externă. Limită totală 58 s.
Rulare: cd teste && python masurare_pornire.py
"""
import asyncio, json, sys
sys.path.insert(0,'.')
from cadru import porneste_server, BAZA
from playwright.async_api import async_playwright
DATE={"lang":"ro","car":{"make":"Dacia","model":"Logan","year":"2015","km":"150000"},"schema":1,"xp":0}
async def main():
    srv=porneste_server(); rez={}
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for prof,cpu in [("mediu (CPU x4)",4),("slab (CPU x6, 3G rapid)",6)]:
            v=[]
            for i in range(3):
                ctx=await b.new_context(**p.devices["Pixel 7"]); pg=await ctx.new_page()
                await pg.add_init_script(f"localStorage.setItem('bingo06',{json.dumps(json.dumps(DATE))})")
                cdp=await ctx.new_cdp_session(pg)
                await cdp.send("Emulation.setCPUThrottlingRate",{"rate":cpu})
                if cpu==6: await cdp.send("Network.emulateNetworkConditions",{"offline":False,"latency":150,"downloadThroughput":1.6e6/8,"uploadThroughput":0.75e6/8})
                await pg.goto(BAZA+"/app/index.html",wait_until="load",timeout=50000)
                await pg.wait_for_selector("#app:not(.hidden)",timeout=20000)
                m=await pg.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0];const f=performance.getEntriesByName('first-contentful-paint')[0];return {fcp:f?Math.round(f.startTime):null,dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576*10)/10:null,transferKB:Math.round(performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,n.transferSize)/1024)}}""")
                v.append(m); await ctx.close()
            rez[prof]=v
        await b.close()
    srv.shutdown(); print(json.dumps(rez,indent=1))
asyncio.run(asyncio.wait_for(main(),58))
