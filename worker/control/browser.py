"""Verifică exclusiv starea din interfața Android în Chromium. Nicio întrebare AI."""
from pathlib import Path
from urllib.parse import urlsplit
import json,mimetypes,os,sys
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[2]
ASSETS=ROOT/'mobil/android/app/src/main/assets/public'
ORIGIN='https://localhost'

def server():
    run_id=os.environ['GITHUB_RUN_ID']
    assert run_id.isdecimal()
    return 'https://bingo-ai-control-'+run_id+'.workj2564.workers.dev'

def verify(base,code,local=None):
    if not local and base!=server():
        raise ValueError('Destinație de control incorectă')
    if local and base!='https://bingo.example':
        raise ValueError('Origine simulată incorectă')
    assert code and ASSETS.is_dir()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**({} if local else {'channel':'chrome'}))
        try:
            page=browser.new_page(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,
                                  reduced_motion='reduce',service_workers='block',offline=bool(local))
            page.set_default_timeout(12000)
            if local:page.add_init_script("Object.defineProperty(navigator,'onLine',{value:true})")
            profile=dict(schema=1,lang='ro',car=dict(make='TEST',model='AUTO',year='2019',km='1000',
                        disableSearch=True),endpoint=base+'/api/chat')
            page.add_init_script('localStorage.setItem("bingo06",'+json.dumps(json.dumps(profile))+')')
            errors,posts=[],[]
            page.on('pageerror',lambda _:errors.append('script'))
            def serve(route):
                req=route.request
                url=urlsplit(req.url)
                if url.scheme+'://'+url.netloc==ORIGIN and req.method=='GET':
                    path=(ASSETS/(url.path.lstrip('/') or 'index.html')).resolve()
                    if path.is_relative_to(ASSETS) and path.is_file():
                        return route.fulfill(path=path,content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')
                if req.url==base+'/api/stare' and req.method=='POST' and req.post_data=='{}':
                    assert req.headers.get('origin')==ORIGIN
                    posts.append(True)
                    if local:return local(route,code)
                    return route.continue_()
                errors.append('destination')
                route.abort()
            page.route('**/*',serve)
            page.goto(ORIGIN+'/')
            page.tap('nav >> text=Setări')
            assert not posts and page.evaluate('location.origin')==ORIGIN
            page.tap('#deviceCheck summary')
            def check(status):
                with page.expect_response(lambda r:r.url==base+'/api/stare' and r.request.method=='POST') as pending:
                    page.tap('#checkServer')
                r=pending.value
                assert r.status==status
                assert r.headers.get('access-control-allow-origin')==ORIGIN
                assert r.headers.get('cache-control')=='no-store'
                assert code not in r.text()
                expect(page.locator('#checkServer')).to_be_enabled()
                assert page.is_hidden('#tryChat')
            check(401)
            expect(page.locator('#serverResult')).to_have_attribute('data-state','warn')
            page.fill('#token',code)
            page.dispatch_event('#token','change')
            check(200)
            expect(page.locator('#serverResult')).to_have_attribute('data-state','ok')
            expect(page.locator('#serverResult')).to_contain_text('Conexiune verificată')
            assert len(posts)==2 and not errors
            print('Chromium · interfața Android, acces fără cod 401, acces temporar 200, chat și foto oprite.')
        finally:
            browser.close()

if __name__=='__main__':
    try:
        verify(server(),Path(sys.argv[1]).read_text().strip())
    except Exception as e:
        print('Verificarea prin browser a eșuat · '+type(e).__name__)
        sys.exit(1)
