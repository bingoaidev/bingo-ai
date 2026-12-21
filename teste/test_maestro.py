"""Verifică fișierul distribuit, OCR real, fotografiile și progresul auto, fără internet sau cont."""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright,expect
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from telefon import build

def check(html):
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        p=browser.new_page(viewport={'width':393,'height':785},is_mobile=True,has_touch=True,offline=True)
        p.set_default_timeout(5000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
        p.goto(html.as_uri())
        p.tap('#setup button')
        for name in ['make','model','year','km','generation','color']:
            assert not p.input_value('#'+name) and not p.get_attribute('#'+name,'placeholder')
        assert not p.locator('#game,#board,#openGame').count()
        assert p.locator('nav #openReels').count()==1
        for k,v in dict(make='Volvo',model='Xc60',year='2009',km='154000',color='negru').items():
            p.fill('#'+k,v)
        p.tap('#moreCar summary')
        for k,v in dict(cc='2400',hp='185',engine='D5',colorCode='Test').items():
            p.fill('#'+k,v)
        p.select_option('#drive','AWD')
        p.select_option('#gear','Automată')
        p.select_option('#fuel','Motorină')
        assert p.input_value('#make')=='VOLVO' and p.input_value('#model')=='XC60'
        p.tap('#profile >> text=Salvează')
        data=lambda:p.evaluate('JSON.parse(localStorage.bingo06)')
        assert data()['car']['color']=='NEGRU' and data()['car']['drive']=='AWD' and data()['car']['colorCode']=='TEST'
        expect(p.locator('#catalogPhoto')).to_be_visible()
        assert p.locator('#catalogPhoto').evaluate("e=>e.naturalWidth>400&&getComputedStyle(e).objectFit==='contain'")
        assert p.locator('#catalogPhoto').get_attribute('src').startswith('data:image/jpeg;base64,')
        assert '2009' in p.locator('#credit a').first.get_attribute('href')
        assert p.evaluate('BingoCatalog.length')==30
        assert p.evaluate('''async ()=>{for (const photo of BingoCatalog){const img=new Image();img.src=photo.src;await img.decode();
          if(img.naturalWidth<300||!photo.by||!photo.terms.startsWith('https://')||!photo.source.startsWith('https://commons.wikimedia.org/'))return false}return true}''')
        p.tap('#wordmark')
        for label in ('Builds','Inspection','Notes','Garage','Owners'):
            assert label in p.locator('.meaning').text_content()
        p.tap('#initials .dismiss')
        p.tap('#openMap')
        expect(p.locator('#mapNotice')).to_contain_text('internet')
        print('Profil, 30 de fotografii, logo și hartă offline OK',flush=True)
        p.tap('#openReels')
        p.wait_for_function("document.querySelector('video').currentTime>0")
        assert p.locator('.reel').count()==10
        assert p.locator('.reel').first.get_attribute('data-id')=='injector'
        assert p.evaluate("document.querySelector('video').duration>39")
        p.locator('.reel').first.locator('.explorePart').tap()
        expect(p.locator('#labSceneTitle')).to_have_text('Injector')
        p.tap('#leaveLab')
        p.tap('#openReels')
        p.wait_for_function("document.querySelector('video').currentTime>0")
        assert p.evaluate("new Set([...document.querySelectorAll('.reel')].slice(0,3).map(e=>e.dataset.topic)).size")==3
        assert set(p.locator('.reel').evaluate_all("els=>els.map(e=>e.dataset.topic)"))=={'0','1','2','3'}
        if p.locator('.reel').first.get_attribute('data-topic')=='3':
            p.tap('#videoOptions')
            p.locator('#topics button').first.tap()
            p.tap('#taste .dismiss')
        p.locator('.like').first.tap()
        assert data()['taste']['likes']
        if p.locator('.reel').first.get_attribute('data-topic')!='3':
            assert p.evaluate("document.querySelector('.reel').dataset.topic===document.querySelectorAll('.reel')[1].dataset.topic")
        p.locator('.next').first.tap()
        p.wait_for_function("document.querySelectorAll('video')[1].currentTime>0")
        p.evaluate("()=>{const v=document.querySelectorAll('video')[1];v.currentTime=v.duration-.15}")
        p.wait_for_function("JSON.parse(localStorage.bingo06).taste.weight.some(v=>v>0)")
        assert p.inner_text('#xp')=='0'
        p.tap('#videoOptions')
        p.locator('#topics button').last.tap()
        assert data()['taste']['focus'][3]
        p.tap('#restartFeed')
        assert 'taste' not in data()
        p.tap('#shorts .dismiss')
        expect(p.locator('video')).to_have_count(0)
        print('Video WebM offline, clasament, reacții, resetare OK',flush=True)
        p.tap('nav >> text=Acte')
        p.tap('#docs .scan')
        png=p.evaluate("""()=>{const c=document.createElement('canvas');c.width=1040;c.height=460;const g=c.getContext('2d');
        g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='46px Arial';
        ['POLITA RCA','Valabil de la 20.12.2026','Pana la 19.12.2027','Total 1.450,50 RON'].forEach((line,i)=>g.fillText(line,40,78+i*91));
        return c.toDataURL().split(',')[1]}""")
        p.set_input_files('#scanFile',{'name':'exemplu.png','mimeType':'image/png','buffer':b64decode(png)})
        p.wait_for_function("!document.getElementById('scanFile').disabled",timeout=30000)
        assert p.input_value('#expiry')=='2027-12-19',(p.input_value('#scanText'),p.inner_text('#scanStatus'))
        assert p.input_value('#amount')=='1450.50',p.input_value('#scanText')
        assert not data().get('rca')
        p.tap('#confirmScan')
        assert data()['rca']=='2027-12-19'
        assert 'POLITA' not in str(data())
        p.tap('nav >> text=Revizii')
        p.tap('#maintenance .scan')
        p.tap('#manualScan summary')
        p.fill('#scanText','Factură service 14.11.2025\nSchimb de ulei\nKilometraj 149.000 km\nTotal de plată 850,00 lei\nRevizie următoare 12.12.2028')
        p.tap('#analyze')
        assert p.input_value('#meter')=='149000' and p.input_value('#issued')=='2025-11-14'
        assert p.input_value('#later')=='2028-12-12'
        assert not p.is_checked('#wasOil')
        p.check('#wasOil')
        p.tap('#confirmScan')
        assert data()['oil']=='149000' and data()['service']=='2028-12-12'
        assert len(data()['receipts'])==2 and data()['receipts'][0]['amount']=='850.00'
        assert p.evaluate("BingoAlerts.plan({weekly:true},new Date(2026,11,21,10)).filter(v=>v.when.getDay()===1&&v.when.getHours()===9).length")==4
        print('OCR română offline, confirmare, factură și alerte OK',flush=True)
        p.tap("nav >> text=Garaj")
        assert p.text_content('#xp')=='40'
        def add(kind,job,km='154000',cost='72,50',fail=False):
            p.tap('#garage .logWork')
            p.select_option('#workKind',kind)
            p.fill('#workJob',job)
            p.fill('#workKm',km)
            p.fill('#workCost',cost)
            p.tap('#workForm button')
            if fail:
                expect(p.locator('#workError')).to_contain_text('deja')
                p.tap('#work .dismiss')
            else:
                expect(p.locator('#earned')).to_contain_text('XP')
                p.tap('#journal .dismiss')
        add('oil','Ulei și filtru')
        assert data()['oil']=='154000' and p.text_content('#xp')=='100'
        add('oil','Revizie motor',fail=True)
        assert p.text_content('#xp')=='100'
        p.tap('#openRank')
        expect(p.locator('#activateTrial')).to_contain_text('24 de ore')
        p.tap('#activateTrial')
        expect(p.locator('#activateTrial')).to_be_hidden()
        p.tap('#maestro .dismiss')
        p.reload()
        p.tap('#openLog')
        expect(p.locator('#analysis')).to_be_visible()
        with p.expect_download() as download:
            p.tap('#csv')
        csv=download.value.path().read_text('utf-8-sig')
        assert 'Ulei și filtru' in csv and '850.00' in csv and len(csv.splitlines())==3
        p.tap('#journal .dismiss')
        add('part','Filtru de aer')
        add('part','  FILTRU de  aer',fail=True)
        add('mod','Jante',cost='300')
        assert p.text_content('#xp')=='145'
        add('service','Revizie periodică')
        assert p.text_content('#xp')=='205'
        p.tap('#openDuel')
        assert p.input_value('#myScore')=='BINGO-205-5'
        p.fill('#peerScore','BINGO-150-6')
        p.tap('#compare')
        expect(p.locator('#comparison')).to_contain_text('Conduci cu 55 XP')
        p.fill('#peerScore','BINGO-999-1')
        p.tap('#compare')
        expect(p.locator('#comparison')).to_contain_text('invalid')
        p.tap('#duel .dismiss')
        p.tap('#openWeek')
        assert p.locator('#weeklyGraph progress').count()==7
        p.tap('#pastWeek')
        p.tap('#week .dismiss')
        p.tap('#myAvatar')
        p.fill('#nickname','Maestro')
        p.tap('#medalsPanel summary')
        for n in range(12,15):p.check('#medals input[value="'+str(n)+'"]')
        p.tap('#avatarForm button')
        assert len(next(iter(data()['logbook'].values()))['pins'])==3
        p.evaluate("()=>{const profile=Object.values(data.logbook)[0];profile.expires=Date.now()-1;persist()}")
        p.reload()
        p.tap('#openLog')
        expect(p.locator('#analysis')).to_be_hidden()
        p.tap('#logRank')
        expect(p.locator('#activateTrial')).to_be_hidden()
        p.tap('#maestro .dismiss')
        print('Jurnal, bonus, dubluri, avatar, duel, CSV, expirare și nereactivare OK',flush=True)
        p.tap('#openStudio')
        p.set_input_files('#photoFile',ROOT/'app/icons/bingo-192.png')
        expect(p.locator('#photoStatus')).to_contain_text('salvată')
        p.tap('#studio .dismiss')
        expect(p.locator('#photoView')).to_be_visible()
        p.reload()
        expect(p.locator('#photoView')).to_be_visible()
        p.tap('#photoSwitch')
        expect(p.locator('#garageScene')).to_be_visible()
        p.tap('#openStudio')
        p.once('dialog',lambda dialog:dialog.accept())
        p.tap('#deletePhoto')
        expect(p.locator('#photoStatus')).to_contain_text('eliminată')
        p.tap('#studio .dismiss')
        assert 'photo' not in str(data()).lower()
        for year,g in [(2012,'B7'),(2019,'B8'),(2025,'B9')]:
            for color in ('alb','gri','negru'):
                p.tap('#editTop')
                for k,v in dict(make='Volkswagen',model='passat',year=str(year),color=color,generation=g.lower() if color=='negru' else '').items():
                    p.fill('#'+k,v)
                p.tap('#profile >> text=Salvează')
                expect(p.locator('#catalogPhoto')).to_be_visible()
                assert g in p.inner_text('#photoCaption') and color.upper() in p.inner_text('#photoCaption')
                assert p.text_content('#xp')=='0' and not data().get('oil') and not data().get('rca')
                assert '154000' not in p.get_attribute('#googlePhoto','href')
        p.tap('#editTop')
        p.fill('#model','Passat B8')
        p.fill('#generation','')
        p.fill('#year','2017')
        p.fill('#color','portocaliu')
        p.tap('#profile >> text=Salvează')
        expect(p.locator('#catalogPhoto')).to_be_hidden()
        assert 'PORTOCALIU' in p.get_attribute('#googlePhoto','href')
        assert p.evaluate("Object.values(data.logbook)[0].entries.length")==5
        p.tap('#editTop')
        for k,v in dict(make='volvo',model='xc-60',year='2009',color='negru').items():p.fill('#'+k,v)
        p.tap('#profile >> text=Salvează')
        assert data()['oil']=='154000' and data()['rca']=='2027-12-19' and p.text_content('#xp')=='205'
        for w in [320,393,820]:
            p.set_viewport_size({'width':w,'height':785})
            for button in ['openRank','openDuel','openLog','openWeek','openStudio','openReels','myAvatar']:
                p.tap('#'+button)
                assert p.evaluate('document.querySelector("dialog[open]").scrollWidth<=document.querySelector("dialog[open]").clientWidth'),(w,button)
                p.tap('dialog[open] .dismiss')
        print('Profiluri separate, nuanțe Passat B7/B8/B9, fotografie personală și ferestre la 3 lățimi OK',flush=True)
        p.evaluate("""()=>{const entries=Array.from({length:36},(_,i)=>({job:'Piesa '+i,date:'2025-11-08',kind:'part',meter:'150000'}));
          data.logbook={[vehicleKey()]:{entries}};persist()}""")
        p.reload()
        p.tap('#openRank')
        assert p.locator('#levels .step').count()==10
        expect(p.locator('#rankName')).to_contain_text('Diamant')
        for n in ['24 de ore','7 zile','14 zile','30 de zile']:
            expect(p.locator('#activateTrial')).to_contain_text(n)
            p.tap('#activateTrial')
        expect(p.locator('#activateTrial')).to_be_hidden()
        assert p.evaluate('Math.round((Object.values(data.logbook)[0].expires-Date.now())/86400000)')==52
        print('Toate pragurile Plus și cumularea perioadelor OK',flush=True)
        assert not errors,errors[:2]
        browser.close()

if __name__=='__main__':
    if len(sys.argv)>1:
        check(Path(sys.argv[1]).resolve())
    else:
        with tempfile.TemporaryDirectory() as d:
            target=Path(d)/'BINGO.html'
            target.write_text(build())
            check(target)
