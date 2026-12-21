"""Verificări locale pe trei dimensiuni și răspunsuri controlate pe o origine fictivă."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from test_android_bridge import BRIDGE


ROOT=Path(__file__).resolve().parents[1]
PROFILE=dict(lang='ro',car=dict(make='DACIA',model='LOGAN',year='2016',km='130000'),
             token='local-test',endpoint='https://bingo.example/api/chat',
             chat=[{'role':'user','content':'istoric privat'}])


def settings(p):
    p.set_default_timeout(5500)
    if p.locator('#skipIntro').is_visible():
        p.tap('#skipIntro')
    p.tap('nav >> text=Setări')
    p.tap('#deviceCheck summary')
    p.wait_for_selector('#checkPhotos[data-state=ok]')
    assert p.locator('#checkStorage').get_attribute('data-state')=='ok'
    assert p.evaluate("!Object.keys(localStorage).some(k=>k.startsWith('bingo-test-'))")
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def offline(b,path):
    for w,h in [(320,640),(393,852),(900,580)]:
        p=b.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,offline=True)
        p.add_init_script('localStorage.setItem("bingo06",'+json.dumps(json.dumps(PROFILE))+')')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(path.as_uri())
        before=p.evaluate("localStorage.getItem('bingo06')")
        settings(p)
        assert not p.locator('#sampleAlert').is_visible()
        p.tap('#checkAgain')
        p.wait_for_selector('#checkPhotos[data-state=ok]')
        p.tap('#checkServer')
        assert 'Fișierul local' in p.inner_text('#serverResult')
        assert p.locator('#testQuestion').is_hidden()
        assert p.evaluate("localStorage.getItem('bingo06')")==before and not errors,errors
        print('HTML offline OK',w)
        p.close()


def native(b):
    p=b.new_page(has_touch=True,is_mobile=True,viewport=dict(width=393,height=852),offline=True)
    p.add_init_script(BRIDGE)
    p.goto((ROOT/'mobil/www/index.html').as_uri())
    settings(p)
    assert p.evaluate("!calls.some(c=>c.method==='requestPermissions'||c.method==='schedule')")
    p.tap('#sampleAlert')
    p.wait_for_function("document.getElementById('sampleResult').textContent.includes('trimisă')")
    samples=p.evaluate("calls.filter(c=>c.method==='schedule').map(c=>c.options.notifications)")
    assert len(samples)==len(samples[0])==1 and samples[0][0]['id']==9079 and 'schedule' not in samples[0][0]
    assert samples[0][0]['isExactNotification'] is False
    assert p.evaluate("!localStorage.getItem('bingo_alarme_android_v1')")
    print('Adaptor Android simulat · proba este separată de programări')
    p.close()


def connection(b, path):
    requests=[]
    errors=[]
    p=b.new_page(has_touch=True,is_mobile=True,viewport=dict(width=393,height=852))
    p.add_init_script('localStorage.setItem("bingo06",'+json.dumps(json.dumps(PROFILE))+')')
    p.on('pageerror',lambda e:errors.append(str(e)))
    reply={'service':'bingo','protocol':1,'chat':True,'photo':False}
    code=200
    def route(r):
        req=r.request
        if req.url=='https://bingo.example/':
            return r.fulfill(path=path,content_type='text/html')
        if req.url in ('https://bingo.example/api/stare','https://bingo.example/api/chat'):
            requests.append((req.url,req.post_data_json,req.headers.get('authorization')))
            if req.url.endswith('chat'):
                return r.fulfill(json={'reply':'<b>Răspuns de probă</b>'})
            return r.fulfill(json=reply,status=code)
        r.abort()
    p.route('**/*',route)
    p.goto('https://bingo.example/')
    settings(p)
    before=p.evaluate("localStorage.getItem('bingo06')")
    assert requests==[]
    p.tap('#checkServer')
    p.wait_for_selector('#tryChat')
    assert requests==[('https://bingo.example/api/stare',{},'Bearer local-test')]
    assert 'oprită' in p.inner_text('#serverResult')
    p.tap('#tryChat')
    p.wait_for_selector('#answerTest[data-state=ok]')
    assert requests[-1]==('https://bingo.example/api/chat',{'message':'Ce rol are filtrul de aer?'},'Bearer local-test')
    assert len(requests)==2 and p.locator('#answerTest b').count()==0
    assert p.evaluate("localStorage.getItem('bingo06')")==before
    for code,txt in [(401,'codul'),(403,'acces'),(404,'adresa'),(429,'Limita')]:
        p.tap('#checkServer')
        p.wait_for_selector('#serverResult[data-state=warn]')
        assert txt in p.inner_text('#serverResult') and p.locator('#tryChat').is_hidden()
    code=200
    reply={'ok':True}
    p.tap('#checkServer')
    p.wait_for_selector('#serverResult[data-state=warn]')
    assert 'nu a confirmat' in p.inner_text('#serverResult')
    p.fill('#endpoint','https://celalalt.example/api/chat')
    p.dispatch_event('#endpoint','change')
    assert p.input_value('#token')=='' and p.evaluate("!JSON.parse(localStorage.getItem('bingo06')).token")
    assert not errors,errors
    print('Server simulat OK · fără apel automat, coduri de eroare, cerere izolată, schimbare server')
    p.close()


if __name__=='__main__':
    path=Path(sys.argv[1]).resolve()
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        offline(browser,path)
        native(browser)
        connection(browser,path)
        browser.close()
