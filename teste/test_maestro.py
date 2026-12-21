"""Verifică fișierul distribuit, OCR real și jocul, fără internet sau cont."""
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
        for k,v in dict(make='Volvo',model='XC60',year='2009',km='154000').items():
            p.fill('#'+k,v)
        p.tap('#moreCar summary')
        for k,v in dict(cc='2400',hp='185',engine='D5',colorCode='Test').items():
            p.fill('#'+k,v)
        p.select_option('#drive','AWD')
        p.select_option('#gear','Automată')
        p.select_option('#fuel','Motorină')
        p.locator('#paint').evaluate("e=>{e.value='#695a55';e.dispatchEvent(new Event('input'))}")
        p.tap('#profile >> text=Salvează')
        data=lambda:p.evaluate('JSON.parse(localStorage.bingo06)')
        assert data()['car']['paint']=='#695a55' and data()['car']['drive']=='AWD'
        assert 'SUV' in p.get_attribute('#garageScene','aria-label')
        p.tap('#wordmark')
        for label in ('Builds','Inspection','Notes','Garage','Owners'):
            assert label in p.locator('.meaning').text_content()
        p.tap('#initials .dismiss')
        p.tap('#openStudio')
        p.tap('#kit_cargo')
        p.tap('#kit_sport')
        expect(p.locator('#kit_bars')).to_have_attribute('aria-pressed','true')
        expect(p.locator('#kit_noir')).to_be_disabled()
        p.tap('#saveKit')
        assert data()['kit']['bars'] and data()['kit']['sport']
        p.tap('#openMap')
        expect(p.locator('#mapNotice')).to_contain_text('internet')
        print('Profil, Garaj, kituri, logo și hartă offline OK',flush=True)
        p.tap('#openReels')
        p.wait_for_function("document.querySelector('video').currentTime>0")
        assert p.locator('.reel').count()==9
        assert p.evaluate("new Set([...document.querySelectorAll('.reel')].slice(0,3).map(e=>e.dataset.topic)).size")==3
        p.locator('.like').first.tap()
        assert p.evaluate("document.querySelector('.reel').dataset.topic===document.querySelectorAll('.reel')[1].dataset.topic")
        p.locator('.next').first.tap()
        p.wait_for_function("document.querySelectorAll('video')[1].currentTime>0")
        p.evaluate("document.querySelectorAll('video')[1].currentTime=8.85")
        p.wait_for_function("JSON.parse(localStorage.bingo06).maestro.totals.watch===1")
        p.tap('#videoOptions')
        p.locator('#topics button').last.tap()
        assert data()['taste']['focus'][2]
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
        p.evaluate("Math.random=()=>.999999")
        p.tap('#openGame')
        p.select_option('#difficulty','6')
        p.tap('#flashPanel summary')
        p.tap('#flashStart')
        expect(p.locator('#flashStart')).to_be_disabled()
        def win():
            p.evaluate("""()=>{const deck=document.querySelectorAll('#board button'),n=deck.length/2;
            for(let i=0;i<n;i++){deck[i].click();deck[i+n].click()}}""")
            assert 'câștigat' in p.inner_text('#result')
        win()
        assert data()['xp']==90,data()['xp']
        assert data()['maestro']['five'] and data()['maestro']['perfect']
        assert data()['maestro']['miss']==1
        assert p.inner_text('#rankName').endswith('Pilot')
        p.tap('#echoPanel summary')
        p.tap('#playEcho')
        expect(p.locator('#echoFrame')).to_contain_text('Atingerea')
        p.tap('#game .dismiss')
        p.tap('#openWeek')
        p.tap('#claim')
        p.tap('#scratch')
        offer=data()['maestro']['offer']
        p.tap('#reroll')
        assert data()['maestro']['offer']!=offer
        expect(p.locator('#reroll')).to_be_disabled()
        p.tap('#accept')
        expect(p.locator('#scratch')).to_be_disabled()
        p.tap('#maestro .dismiss')
        p.tap('#openWeek')
        expect(p.locator('#claim')).to_be_disabled()
        p.tap('#week .dismiss')
        p.tap('#openGame')
        for _ in range(7):
            p.evaluate("document.querySelector('#newRound').click()")
            win()
        assert data()['maestro']['chests']==1
        assert data()['maestro']['miss']==0
        assert data()['game']['wins']==8
        p.tap('#game .dismiss')
        p.tap('#openRank')
        p.evaluate("document.getElementById('rewardsList').open=true")
        p.tap('#openChest')
        assert data()['maestro']['ice'] and data()['maestro']['chests']==0
        p.tap('#vault')
        assert data()['maestro']['vault']==3
        expect(p.locator('#vault')).to_be_disabled()
        p.tap('#maestro .dismiss')
        p.evaluate("()=>{const d=JSON.parse(localStorage.bingo06);d.game.wins=24;localStorage.bingo06=JSON.stringify(d)}")
        p.reload()
        p.tap('#openRank')
        expect(p.locator('#near')).to_contain_text('96%')
        p.tap('#startGame')
        p.evaluate("Math.random=()=>.999999")
        p.tap('#newRound')
        win()
        expect(p.locator('#near')).to_contain_text('100%')
        p.tap('#game .dismiss')
        p.tap('#myAvatar')
        p.fill('#nickname','Pilot')
        p.tap('#medalsPanel summary')
        for i in (0,1,3,4):
            p.locator('#medals input').nth(i).evaluate('e=>e.click()')
        assert p.locator('#medals input:checked').count()==3
        p.tap('#avatarForm button')
        assert len(data()['maestro']['pins'])==3
        p.reload()
        assert 'Prima victorie' in p.text_content('#showcase')
        for width in [320,393,820]:
            p.set_viewport_size(dict(width=width,height=770))
            for opener in ['openRank','openClub','openWeek','openGame','openStudio','openReels','myAvatar']:
                p.tap('#'+opener)
                assert p.evaluate("()=>{const d=document.querySelector('dialog[open]');return !!d&&d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth}"),(width,opener)
                p.tap('dialog[open] .dismiss')
        print('Prag real, rang, insigne, vitrină, reluare, Flash, seif, cufăr garantat, card, schimb unic și 3 lățimi OK',flush=True)
        p.tap('#openStudio')
        p.tap('#studio details summary')
        p.set_input_files('#photoFile',ROOT/'app/icons/bingo-192.png')
        expect(p.locator('#photoStatus')).to_contain_text('salvată')
        p.tap('#studio .dismiss')
        expect(p.locator('#photoView')).to_be_visible()
        p.reload()
        expect(p.locator('#photoView')).to_be_visible()
        p.tap('#photoSwitch')
        expect(p.locator('#garageScene')).to_be_visible()
        p.tap('#openStudio')
        p.tap('#studio details summary')
        p.once('dialog',lambda dialog:dialog.accept())
        p.tap('#deletePhoto')
        expect(p.locator('#photoStatus')).to_contain_text('eliminată')
        p.tap('#studio .dismiss')
        assert 'photo' not in str(data()).lower()
        p.evaluate("""()=>{Math.random=()=>.999999;let time=1000;
          performance.now=()=>time;window.go=()=>time+=40000;
          Date.prototype.getHours=()=>3}""")
        p.tap('#openGame')
        p.select_option('#difficulty','6')
        win()
        assert data()['maestro']['night']
        p.select_option('#difficulty','4')
        checks=p.evaluate("""()=>{const checks=[];
         for(let r=0;r<8;r++){
           document.getElementById('newRound').click();
           const deck=document.querySelectorAll('#board button');
           for(let i=0;i<4;i++){go();deck[i].click();go();deck[i+4].click();checks.push(document.getElementById('boost').textContent)}
         }return checks}""")
        for mult in ('×1.2','×1.5','×2'):
            assert any(mult in value for value in checks),checks
        p.tap('#game .dismiss')
        p.wait_for_function("!document.getElementById('game').open")
        p.tap('#openGame')
        expect(p.locator('#boost')).to_contain_text('0:00 · ×1')
        p.tap('#game .dismiss')
        print('Fotografie privată, insignă secretă, praguri 10/20/40 de minute simulate și resetare OK',flush=True)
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
