"""Atelier 3D și asociere locală. Nu trimite imagini sau VIN pe internet."""
from pathlib import Path
from base64 import b64decode
import json
import sys
import tempfile
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
APP=ROOT/'app'
BASE='https://bingo-test.example/'
VIN='TEST123456789ABCD'

def fixture(p):
    data=p.evaluate("""()=>{const c=document.createElement('canvas');c.width=940;c.height=380;
      const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,940,380);
      g.fillStyle='black';g.font='72px sans-serif';g.fillText('BOSCH',120,110);
      g.fillText('0445110011',120,245);return c.toDataURL('image/jpeg',.92)}""")
    return dict(name='marcaj.jpg',mimeType='image/jpeg',buffer=b64decode(data.split(',')[1]))

def has_room(p):
    assert p.evaluate("""()=>{const d=document.getElementById('lab');
    return d.scrollWidth<=d.clientWidth && document.documentElement.scrollWidth<=innerWidth}""")

def run(html):
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
        p=b.new_page(viewport={'width':393,'height':844},has_touch=True,is_mobile=True,offline=True,reduced_motion='reduce')
        errors=[]
        p.set_default_timeout(6200)
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('request',lambda r: errors.append('conexiune') if r.url.startswith('http') else None)
        p.goto(html.as_uri())
        p.tap('#setup button')
        for k,v in dict(make='vw',model='Passat b8',color='alb',year='2019',km='154120',vin=VIN).items():
            p.fill('#'+k,v)
        p.set_input_files('#profileImage',APP/'icons/bingo-192.png')
        p.tap('#profile >> text=Salvează')
        expect(p.locator('#photoView')).to_be_visible()
        for vin in ['TEST123456789ABCE',VIN]:
            p.tap('#editTop');p.fill('#vin',vin);p.tap('#profile >> text=Salvează')
            if vin==VIN:expect(p.locator('#photoView')).to_be_visible()
            else:expect(p.locator('#photoView')).to_be_hidden()
        p.reload()
        expect(p.locator('#photoView')).to_be_visible()
        p.tap('#labLink')
        expect(p.locator('#labSceneTitle')).to_have_text('Electromotor')
        for w,m,n in [(320,'starter',7),(393,'injector',6),(820,'piston',6)]:
            p.set_viewport_size(dict(width=w,height=820));p.tap('[data-model='+m+']')
            p.wait_for_timeout(270)
            assert p.locator('#componentList button').count()==n
            has_room(p)
            p.tap('#componentList button:last-child')
            assert p.text_content('#componentName') in p.text_content('#componentList button:last-child')
            p.tap('#labExplode');expect(p.locator('#labPct')).to_have_text('0%')
            p.tap('#labExplode');expect(p.locator('#labPct')).to_have_text('100%')
        p.tap('#labMovie')
        expect(p.locator('#labMovie')).to_contain_text('Oprește')
        p.tap('#labMovie')
        p.tap('#leaveLab')
        p.set_viewport_size(dict(width=393,height=840))
        p.fill('#msg','Arată-mi cum se face schimbul de injectoare');p.tap('#chatForm button[type=submit]')
        expect(p.locator('#labSceneTitle')).to_have_text('Injector')
        assert p.locator('#labGuide').evaluate('(e)=>e.open')
        p.set_input_files('#partCamera',fixture(p))
        expect(p.locator('#labMode')).to_have_text('SUPRAPUNERE')
        p.tap('[data-mode=sketch]');p.wait_for_timeout(250)
        assert p.evaluate("""()=>{const c=document.getElementById('mechanic'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
            let dark=0,paper=0;for(let i=0;i<a.length;i+=4)if(a[i]===a[i+1]&&a[i]===a[i+2]){
            if(a[i]<50)dark++;if(a[i]>230)paper++}return dark>20&&paper>500}""")
        p.tap('#labOCR');p.wait_for_selector('#labReading:not([hidden])',timeout=65000)
        assert '0445110011' in p.input_value('#labRaw').replace(' ','')
        p.fill('#labCode','0 445 110 011');p.tap('#labCheck')
        expect(p.locator('#labResult')).to_contain_text('Bosch')
        p.fill('#labCode','9999');p.tap('#labCheck')
        expect(p.locator('#labResult')).to_contain_text('neconfirmat')
        p.fill('#labCode',VIN);p.tap('#labSearch')
        expect(p.locator('#labResult')).to_contain_text('fără VIN')
        p.tap('#labRemove')
        expect(p.locator('#labPhotoActions')).to_be_hidden()
        p.tap('#leaveLab');p.tap('#pinCamera')
        expect(p.locator('#labScene')).to_be_hidden()
        assert p.input_value('#labRaw')=='' and p.input_value('#labCode')==''
        assert p.evaluate("!localStorage.bingo06.includes('base64')&&!localStorage.bingo06.includes('0445110011')")
        assert not errors,errors[:2]
        print('HTML offline · 19 repere, 3 lățimi, conversație, poză per VIN, schiță, OCR real și eliminare OK')
        p.close()
        # Simulare de transport. Datele nu părăsesc procesul de test.
        p=b.new_page(service_workers='block',viewport={'width':390,'height':840},has_touch=True,is_mobile=True)
        p.set_default_timeout(6300)
        p.on('pageerror',lambda e: errors.append(str(e)))
        calls=[]
        csp=next(x.split(': ',1)[1] for x in (APP/'_headers').read_text().splitlines() if 'Content-Security-Policy:' in x)
        def local(route):
            r=route.request;u=r.url
            if u.startswith('https://vpic.nhtsa.dot.gov/'):
                calls.append('vin')
                return route.fulfill(json={'Results':[dict(Make='Volvo',Model='XC60',ModelYear='2009',ErrorCode='0',VIN=VIN)]},headers={'Access-Control-Allow-Origin':BASE[:-1]})
            if u==BASE+'api/piesa':
                calls.append('piesa');payload=r.post_data_json
                assert sorted(payload)==['consent','image'] and payload['consent'] is True
                assert payload['image'].startswith('data:image/jpeg;base64,') and VIN not in r.post_data
                return route.fulfill(json={'family':'injector','confirmed':False})
            if u.startswith(BASE):
                return route.fulfill(path=APP/(u[len(BASE):] or 'index.html'),headers={'Content-Security-Policy':csp})
            errors.append('cerere neașteptată');route.abort()
        p.route('**/*',local)
        p.goto(BASE);p.tap('#setup button');p.fill('#vin',VIN)
        p.once('dialog',lambda d:d.dismiss());p.tap('#vinLookup');assert not calls
        p.on('dialog',lambda d:d.accept());p.tap('#vinLookup')
        expect(p.locator('#make')).to_have_value('VOLVO')
        p.fill('#km','125000');p.fill('#color','negru');p.tap('#profile >> text=Salvează')
        p.evaluate("data.endpoint='/api/chat'")
        p.tap('#pinCamera');p.set_input_files('#partImage',fixture(p))
        expect(p.locator('#labVision')).to_be_visible()
        assert calls==['vin']
        p.tap('#labVision')
        expect(p.locator('#labStatus')).to_contain_text('Sugestie AI')
        assert calls==['vin','piesa']
        expect(p.locator('#labSceneTitle')).to_have_text('Injector')
        assert not errors,errors[:2]
        print('Web · politica de securitate, consimțământ, VIN și analiză online simulată, fără istoric OK')
        b.close()

if __name__=='__main__':
    if len(sys.argv)>1:run(Path(sys.argv[1]).resolve())
    else:
        sys.path.insert(0,str(ROOT/'scripts'))
        from telefon import build
        with tempfile.TemporaryDirectory() as d:
            html=Path(d)/'BINGO.html';html.write_text(build(),encoding='utf-8');run(html)
