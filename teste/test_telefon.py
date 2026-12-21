"""Verifică fișierul HTML autonom în Chromium fără rețea, pe telefon și tabletă."""
import asyncio
import datetime
import json
from pathlib import Path
import tempfile
import sys
from playwright.async_api import async_playwright

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from telefon import build


async def run():
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp)/"BINGO-AI.html"
        target.write_text(build(),encoding='utf-8')
        async with async_playwright() as p:
            b=await p.chromium.launch()
            for width in [320,393,820]:
                ctx=await b.new_context(is_mobile=True,has_touch=True,viewport={"width":width,"height":780},offline=True,accept_downloads=True)
                pg=await ctx.new_page()
                pg.set_default_timeout(4000)
                errors=[]
                pg.on("pageerror",lambda e: errors.append(str(e)))
                pg.on("request",lambda r: errors.append(r.url) if r.url.startswith("http") else None)
                await pg.goto(target.as_uri())
                assert await pg.evaluate("document.querySelector('.brand img').naturalWidth") == 192
                await pg.tap('text=Continuă')
                for k,v in {"make":"Test","model":"Automobil","year":"2018","km":"154000"}.items():
                    await pg.fill('#'+k,v)
                await pg.tap("#profile >> text=Salvează")
                assert await pg.is_visible("#garage")
                for dest in ['assistant','maintenance','parts','settings','garage','docs']:
                    await pg.tap('#msg' if dest=='assistant' else 'nav [data-on="click:tab:'+dest+'"]')
                    assert await pg.is_visible('#'+dest)
                    assert await pg.evaluate('document.documentElement.scrollWidth <= innerWidth'),dest
                today=datetime.date.today()
                await pg.fill('#rca',(today+datetime.timedelta(days=60)).isoformat())
                await pg.dispatch_event("#rca","change")
                await pg.reload()
                assert "RCA" in await pg.inner_text('#garageAlerts')
                await pg.tap("nav >> text=Revizii")
                for k,v in {"oil":"146200","interval":"8000","service":(today+datetime.timedelta(days=9)).isoformat()}.items():
                    await pg.fill('#'+k,v)
                    await pg.dispatch_event('#'+k,"change")
                await pg.tap('nav >> text=Garaj')
                assert "200 km" in await pg.inner_text('#garageAlerts')
                await pg.tap('nav >> text=Setări')
                assert await pg.is_hidden('#pushToggle')
                async with pg.expect_download() as download:
                    await pg.tap('#calendarDownload')
                raw=(await (await download.value).path()).read_text()
                assert 'BINGO - RCA' in raw and 'BINGO - Revizie' in raw
                async with pg.expect_download() as download:
                    await pg.tap('text=Exportă datele JSON')
                backup=json.loads((await (await download.value).path()).read_text())
                assert backup['car']['km']=='154000' and 'token' not in backup
                await pg.tap('#legal')
                assert await pg.is_visible('#legalPanel')
                await pg.tap('#legalPanel button')
                assert not await pg.is_visible('#legalPanel')
                assert not errors,errors
                await ctx.close()
                print('HTML offline OK',width,'px',flush=True)
            await b.close()


if __name__ == '__main__':
    asyncio.run(asyncio.wait_for(run(),55))
