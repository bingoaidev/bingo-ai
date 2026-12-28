"""Singura întrebare din Setări. Nicio reîncercare, niciun răspuns în jurnalele publice."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect
from cont import TARGET
import json,mimetypes,os,re,sys,unicodedata

ASSETS=Path(__file__).resolve().parents[2]/'mobil/android/app/src/main/assets/public'
ORIGIN='https://localhost'
SERVER='https://'+TARGET+'.workj2564.workers.dev'
QUESTION='Ce rol are filtrul de aer?'

def verify(code,local=None):
    assert re.fullmatch('[a-f0-9]{64}',code) and ASSETS.is_dir()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**({} if local and os.getenv('GITHUB_ACTIONS')!='true' else {'channel':'chrome'}))
        try:
            page=browser.new_page(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,
                                  reduced_motion='reduce',service_workers='block',offline=bool(local))
            page.set_default_timeout(12000)
            if local:page.add_init_script("Object.defineProperty(navigator,'onLine',{value:true})")
            profile=dict(schema=1,lang='ro',car=dict(make='TEST',model='AUTO',year='2019',km='1000',
                         disableSearch=True),endpoint=SERVER+'/api/chat')
            page.add_init_script('localStorage.setItem("bingo06",'+json.dumps(json.dumps(profile))+')')
            errors,posts=[],[]
            page.on('pageerror',lambda _:errors.append('script'))
            expected=[('/api/stare','{}'),('/api/stare','{}'),('/api/chat',json.dumps({'message':QUESTION},separators=(',',':')))]
            def serve(route):
                req=route.request
                url=urlsplit(req.url)
                if url.scheme+'://'+url.netloc==ORIGIN and req.method=='GET':
                    path=(ASSETS/(url.path.lstrip('/') or 'index.html')).resolve()
                    if path.is_relative_to(ASSETS) and path.is_file():
                        return route.fulfill(path=path,content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')
                if len(posts)<len(expected):
                    path,body=expected[len(posts)]
                    if req.url==SERVER+path and req.method=='POST' and req.post_data==body and req.headers.get('origin')==ORIGIN:
                        if not errors and req.headers.get('authorization')==('Bearer '+code if posts else None):
                            posts.append(path)
                            if local:return local(route,code)
                            return route.continue_()
                errors.append('destination')
                route.abort()
            page.route('**/*',serve)
            page.goto(ORIGIN+'/')
            page.tap('nav >> text=Setări')
            assert not posts and page.evaluate('location.origin')==ORIGIN
            page.tap('#deviceCheck summary')
            def press(path,button):
                with page.expect_response(lambda r:r.url==SERVER+path and r.request.method=='POST',timeout=33000) as pending:
                    page.tap(button)
                r=pending.value
                print('BINGO · '+path+' HTTP '+str(r.status),flush=True)
                assert r.headers.get('access-control-allow-origin')==ORIGIN
                assert r.headers.get('cache-control')=='no-store'
                assert code not in r.text()
                return r
            assert press('/api/stare','#checkServer').status==401
            expect(page.locator('#serverResult')).to_have_attribute('data-state','warn')
            assert page.is_hidden('#tryChat')
            page.fill('#token',code)
            page.dispatch_event('#token','change')
            before=page.evaluate("localStorage.bingo06")
            status=press('/api/stare','#checkServer')
            assert status.status==200
            assert status.json()==dict(service='bingo',protocol=1,chat=True,photo=False)
            expect(page.locator('#serverResult')).to_have_attribute('data-state','ok')
            assert not errors and len(posts)==2
            result=press('/api/chat','#tryChat')
            assert result.status==200
            content=result.json()
            assert content['ruta']=='simplu' and content['rezerva'] is False
            reply=content['reply'].strip()
            assert reply and len(reply)<=600 and '<think' not in reply.lower()
            expect(page.locator('#answerTest')).to_have_attribute('data-state','ok')
            assert page.inner_text('#answerTest').strip().endswith(reply)
            assert len(posts)==3 and posts[-1]=='/api/chat' and not errors
            assert before==page.evaluate('localStorage.bingo06')
            plain=''.join(c for c in unicodedata.normalize('NFD',reply.lower()) if not unicodedata.combining(c))
            relevant=all(any(w in plain for w in group) for group in [
                ('aer','admisie'),('motor','cilindr','ardere'),('praf','impurit','particul','murdar','contamin')])
            print('BINGO · '+('Simulare' if local else 'Probă reală')+' · un singur răspuns afișat, '+str(len(reply))+
                  ' caractere, fără rezervă sau schimbarea profilului. Termeni tematici '+('prezenți' if relevant else 'de verificat'))
        finally:
            browser.close()

if __name__=='__main__':
    try:
        verify(Path(sys.argv[1]).read_text().strip())
    except Exception as e:
        print('BINGO · oprire fără reîncercare · '+type(e).__name__)
        sys.exit(1)
