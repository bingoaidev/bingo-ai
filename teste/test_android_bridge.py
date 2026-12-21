"""Verifică resursele după cap sync, folosind interfața nativă simulată în Chromium."""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

BRIDGE = r"""(() => {
  const calls=window.calls=[], pending=new Map();
  window.androidBridge={};
  window.Capacitor={
    PluginHeaders:Object.entries({
      LocalNotifications:['checkPermissions','requestPermissions','getPending','schedule','cancel','addListener'],
      Filesystem:['writeFile'],Share:['share']
    }).map(([name,names])=>({name,methods:names.map(name=>({name,rtype:name==='addListener'?'callback':'promise'}))})),
    nativeCallback:()=>1,
    nativePromise:async(name,method,options)=>{
      calls.push({name,method,options});
      if(method==='checkPermissions')return {display:'prompt'};
      if(method==='requestPermissions')return {display:'granted'};
      if(method==='getPending')return {notifications:[...pending.values()]};
      if(method==='schedule'){
        for(const n of options.notifications)pending.set(n.id,n);
        return options;
      }
      if(method==='cancel'){for(const n of options.notifications)pending.delete(n.id);return {};}
      if(method==='writeFile')return {uri:'file:///cache/'+options.path};
      if(method==='share')return {};
      throw Error(method);
    }
  };
  localStorage.setItem('bingo06', JSON.stringify({
    lang:'ro',car:{make:'Test',model:'Auto',km:'100'},rca:'2029-03-10',itp:'2029-03-10',token:'test-only'
  }));
})()"""


async def test():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch()
        page=await browser.new_page(**pw.devices["Pixel 7"], offline=True)
        page.set_default_timeout(4000)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        await page.add_init_script(BRIDGE)
        path=Path(__file__).resolve().parents[1]/'mobil/android/app/src/main/assets/public/index.html'
        await page.goto(path.as_uri())
        await page.tap('nav >> text=Setări')
        assert await page.is_hidden('#pushToggle')
        assert await page.evaluate("calls.length")==0
        await page.tap('#localToggle')
        await page.wait_for_function("document.getElementById('localStatus').textContent.includes('Zile programate – 6')")
        assert await page.evaluate("calls.filter(c=>c.method==='requestPermissions').length")==1
        await page.tap('#calendarDownload')
        await page.tap('text=Exportă datele JSON')
        await page.wait_for_function("calls.filter(c=>c.method==='share').length===2")
        files=await page.evaluate("calls.filter(c=>c.method==='writeFile').map(c=>c.options)")
        assert 'BEGIN:VCALENDAR' in files[0]['data'] and files[0]['path'].endswith('.ics')
        assert files[1]['path'].endswith('.json') and 'test-only' not in str(files)
        await page.tap('#localToggle')
        await page.wait_for_function("calls.some(c=>c.method==='cancel')")
        assert await page.evaluate("calls.find(c=>c.method==='cancel').options.notifications.length")==6
        await page.evaluate('''()=>{const entries=Array.from({length:4},(_,i)=>({job:'Piesa '+i,date:'2025-11-08',kind:'part',meter:'100'}));
          data.logbook={[vehicleKey()]:{entries,expires:Date.now()+60000}};render()}''')
        await page.tap('nav >> text=Garaj')
        await page.tap('#openLog')
        await page.tap('#csv')
        await page.wait_for_function("calls.filter(c=>c.method==='share').length===3")
        csv=await page.evaluate("calls.filter(c=>c.method==='writeFile').at(-1).options")
        assert csv['path']=='BINGO-jurnal.csv' and 'Piesa 0' in csv['data'] and 'test-only' not in csv['data']
        assert not errors,errors
        print('Interfață Android simulată. Activare, 6 alerte comasate, anulare, ICS, JSON și CSV verificate.')
        await browser.close()


if __name__=="__main__":
    asyncio.run(asyncio.wait_for(test(),30))
