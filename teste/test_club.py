"""Trei sesiuni de browser, un singur Worker local. Mai întâi rulează npm run verifica-config în worker/."""
from pathlib import Path
import json
import subprocess
from playwright.sync_api import sync_playwright,expect

ROOT=Path(__file__).resolve().parents[1]
APP=ROOT/'app'

def run():
    proc=subprocess.Popen(['node','test/club-local.mjs','--browser'],cwd=ROOT/'worker',
        stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
    try:
        base,token=json.loads(proc.stdout.readline())
        assert base.startswith('http://127.0.0.1:')
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            errors=[]
            requests=[]
            def serve(route):
                path=route.request.url.removeprefix(base+'/')
                if path=='api/club':
                    requests.append(json.loads(route.request.post_data))
                    route.continue_()
                elif (APP/(path or 'index.html')).is_file() and '..' not in path:
                    route.fulfill(path=APP/(path or 'index.html'))
                else:
                    route.abort()
            def user(name,model,year,width):
                p=browser.new_page(viewport={'width':width,'height':785},has_touch=True,is_mobile=True,service_workers='block')
                p.set_default_timeout(4500)
                p.on('pageerror',lambda e: errors.append(str(e)))
                p.route('**/*',serve)
                p.goto(base+'/')
                p.evaluate("d=>localStorage.setItem('bingo06', JSON.stringify(d))",{
                    'lang':'ro','car':{'make':'Volvo','model':model,'year':year,'km':'128765','vin':'ABC12345678901234'},
                    'itp':'2027-01-31','chat':[{'role':'user','content':'text-privat'}],'token':token})
                p.reload()
                before=len(requests)
                p.tap('#openClub')
                p.tap('#clubProfile')
                p.fill('#nickname',name)
                p.select_option('#hair',index=4)
                p.select_option('#extra',index=3)
                p.tap('#avatarForm button')
                expect(p.locator('#alias')).to_have_text(name)
                assert len(requests)==before
                p.tap('#joinClub')
                expect(p.locator('#social')).to_be_visible(timeout=5000)
                assert p.evaluate("document.getElementById('club').clientWidth>=document.getElementById('club').scrollWidth")
                return p
            a=user('Nord','XC60','2009',320)
            b=user('Sud','xc-60','2018',393)
            c=user('Est','XC90','2018',820)
            for p in (a,b,c):
                p.tap('#duoPanel summary')
                p.evaluate("Math.random=()=>.999999")
            a.tap('#makeDuo')
            expect(a.locator('#invite')).to_contain_text('Cod pentru')
            code=a.locator('#invite').inner_text().split()[-1]
            c.fill('#duoCode',code)
            c.tap('#joinDuo')
            expect(c.locator('#teamNotice')).to_contain_text('indisponibil')
            b.fill('#duoCode',code)
            b.tap('#joinDuo')
            expect(b.locator('#invite')).to_contain_text('formată')
            a.tap('#readClub')
            expect(a.locator('#teamPlay')).to_be_enabled()
            def win(p):
                p.tap('#teamPlay')
                p.wait_for_selector('#game[open]')
                p.evaluate("""()=>{const deck=document.querySelectorAll('#board button');
                 for(let i=0;i<4;i++){deck[i].click();deck[i+4].click()}}""")
                expect(p.locator('#duoGame')).to_contain_text('înregistrată')
                p.tap('#game .dismiss')
            win(a)
            assert a.locator('#duoMeter').evaluate('el=>el.value')==0
            win(b)
            assert b.locator('#duoMeter').evaluate('el=>el.value')==1
            win(a)
            assert a.locator('#duoMeter').evaluate('el=>el.value')==1
            win(b)
            expect(b.locator('#duoInfo')).to_contain_text('îndeplinită')
            a.tap('#readClub')
            expect(a.locator('#duoInfo')).to_contain_text('îndeplinită')
            for p in (a,b):
                assert p.evaluate("JSON.parse(localStorage.bingo06).maestro.totals.duo")==1
                assert p.locator('#duoMeter').evaluate('el=>el.value')==2
                p.tap('#duoPanel summary')
            a.tap('#clubProfile')
            a.tap('#medalsPanel summary')
            a.check('#medals input[value="8"]')
            a.tap('#avatarForm button')
            a.fill('#postText','Ce suport de plafon aveți? <b>text</b>')
            a.tap('#publish')
            expect(a.locator('.post.mine')).to_have_count(1)
            b.tap('#readClub')
            expect(b.locator('.post')).to_have_count(1)
            assert b.locator('#feed b').count()==0
            expect(b.locator('#feed')).to_contain_text('Nord')
            expect(b.locator('#feed')).to_contain_text('Partener')
            assert b.locator('.post.mine').count()==0
            b.tap('#feed >> text=Răspunde')
            b.fill('#postText','Am ales un set pentru bare integrate.')
            b.tap('#publish')
            expect(b.locator('.post')).to_have_count(2)
            a.tap('#readClub')
            expect(a.locator('blockquote')).to_contain_text('Nord')
            c.tap('#readClub')
            expect(c.locator('#clubStatus')).to_have_text('')
            expect(c.locator('.post')).to_have_count(0)
            a.tap('#feed >> text=Ascunde autorul')
            expect(a.locator('.post')).to_have_count(1)
            a.tap('#unmute')
            expect(a.locator('.post')).to_have_count(2)
            a.on('dialog',lambda dialog:dialog.accept())
            a.tap('#feed >> text=Șterge')
            expect(a.locator('blockquote')).to_have_text('Mesaj indisponibil')
            b.tap('#readClub')
            expect(b.locator('.post')).to_have_count(1)
            b.tap('#leaveClub')
            expect(b.locator('#feed')).to_be_empty()
            b.reload()
            b.tap('#myAvatar')
            expect(b.locator('#nickname')).to_have_value('Sud')
            assert b.locator('#extra').evaluate('el=>el.selectedIndex')==3
            content=json.dumps(requests)
            assert not any(key in content for key in ['128765','ABC12345678901234','2027-01-31','text-privat','"year"','"chat"','"vin"',token])
            assert not errors,errors
            browser.close()
            print('Club OK · 3 sesiuni, 2 modele, 4 runde Duo sincronizate, avatar, izolare, răspuns, ascundere, ștergere, verificarea câmpurilor trimise.')
    finally:
        proc.stdin.close()
        proc.wait(timeout=10)

if __name__=='__main__':
    run()
