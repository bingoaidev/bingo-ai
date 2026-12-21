"""Verifică animația din pagină și revenirea din fundal, inclusiv în HTML-ul offline."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright


# Măsurăm deschiderea dialogului, nu ora la care se termină citirea unui HTML mare.
INIT = """() => {
  window.timings = []
  new MutationObserver(() => {
    const open = document.getElementById('intro')?.open
    if(open === undefined || open === Boolean(timings.length % 2))return
    timings.push(performance.now())
  }).observe(document, {subtree:true, childList:true, attributes:true, attributeFilter:['open']})
}"""
PROFILE = """() => localStorage.setItem('bingo06', JSON.stringify({
  lang:'ro', car:{make:'DACIA',model:'LOGAN',year:'2015',km:'120000'}
}))"""
FRAMES = """() => {
  const c=document.createElement('canvas'), a=c.getContext('2d',{alpha:false,willReadFrequently:true})
  const w=c.width=640,h=c.height=255
  return [125,305,665,1050,1375,1610,1760,1830].map(t=>{
    BingoIntro.paint(c,t)
    let left=w,right=0,pixels=0
    const d=a.getImageData(0,0,w,h).data
    for(let i=0;i<d.length;i+=4){
      if(d[i]!==d[i+1]||d[i]!==d[i+2])throw Error('Culoare neașteptată')
      if(d[i]>64){
        const x=i/4%w
        left=Math.min(left,x);right=Math.max(right,x);pixels++
      }
    }
    return {left,right,pixels}
  })
}"""
# În Chromium fără interfață, pagina nu este ascunsă doar prin schimbarea filei.
RETURN = """() => {
  Object.defineProperty(document,'hidden',{configurable:true,value:true})
  document.dispatchEvent(new Event('visibilitychange'))
  const hidden=!document.getElementById('intro').open
  delete document.hidden
  document.dispatchEvent(new Event('visibilitychange'))
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
  return hidden && document.getElementById('intro').open
}"""


def check(browser, url, width, height):
    p = browser.new_page(viewport=dict(width=width, height=height), offline=True,
                         is_mobile=True, has_touch=True, device_scale_factor=2)
    errors = []
    p.set_default_timeout(5000)
    p.on('pageerror', lambda err: errors.append(str(err)))
    p.add_init_script('(' + INIT + ')()')
    p.goto(url)
    assert p.locator('#intro').is_visible()
    assert p.evaluate("""() => {
      const r=document.getElementById('skipIntro').getBoundingClientRect()
      return r.width>=innerWidth-1 && r.height>=innerHeight-1 && !r.top && !r.left
    }""")
    b, bin_, bingo, forming, car, go, end, black = p.evaluate(FRAMES)
    assert b['right'] < bin_['right'] < bingo['right'] and bingo['left'] > 0
    assert bingo['pixels'] > forming['pixels'] > car['pixels'] > 2500
    assert car['right'] < go['right'] <= end['right'] == 639 and end['left'] > 410
    assert not black['pixels']
    p.wait_for_function('timings.length===2')
    ms = p.evaluate('timings[1]-timings[0]')
    assert 1800 <= ms < 2000, ms
    assert p.locator('#setup').is_visible()
    p.evaluate(PROFILE)
    p.reload()
    p.tap('#skipIntro')
    assert p.locator('#app').is_visible()
    p.tap('nav >> text=Acte')
    assert p.locator('#docs').is_visible() and p.locator('#intro').is_hidden()
    p.tap('nav >> text=Garaj')
    p.tap('#wordmark')
    assert p.evaluate(RETURN)
    assert p.evaluate("""() => document.elementFromPoint(innerWidth/2,innerHeight/2)
        .closest('dialog').id==='intro' && document.getElementById('initials').open""")
    p.keyboard.press('Escape')
    assert p.locator('#intro').is_hidden() and p.locator('#initials').is_visible()
    p.tap('#initials .dismiss')
    p.fill('#msg', 'Mesaj în lucru')
    assert p.evaluate(RETURN)
    p.tap('#skipIntro')
    assert p.input_value('#msg') == 'Mesaj în lucru' and p.locator('#assistant').is_visible()
    p.tap('#openReels')
    p.wait_for_function("!document.querySelector('#shorts video').paused")
    assert p.evaluate(RETURN)
    p.wait_for_timeout(120)
    assert p.evaluate("document.querySelector('#shorts video').paused")
    p.tap('#skipIntro')
    p.wait_for_function("!document.querySelector('#shorts video').paused")
    p.locator('#shorts .play').first.tap()
    assert p.evaluate(RETURN)
    p.tap('#skipIntro')
    p.wait_for_timeout(120)
    assert p.evaluate("document.querySelector('#shorts video').paused")
    p.emulate_media(reduced_motion='reduce')
    p.evaluate("""() => {
       window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
       window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
    }""")
    assert p.locator('#intro').is_visible()
    still = p.evaluate('goCanvas.toDataURL()')
    p.wait_for_timeout(220)
    assert still == p.evaluate('goCanvas.toDataURL()')
    p.wait_for_function("!document.getElementById('intro').open", timeout=700)
    assert p.evaluate('timings.at(-1)-timings.at(-2)<800')
    assert not errors, errors
    print(width, height, round(ms), 'ms · scriere, GO, plecare, fișă, mesaj, clip, mișcare redusă OK')
    p.close()


if __name__ == '__main__':
    source = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'app/index.html'
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for w, h in [(320,640),(393,852),(1024,600)]:
            check(browser, source.resolve().as_uri(), w, h)
        browser.close()
