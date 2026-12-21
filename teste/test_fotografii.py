"""Căutare la salvare, potrivire, izolare și redeschidere offline. Răspuns API simulat."""
import json
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright,expect

APP=Path(__file__).resolve().parents[1]/'app'
BASE='https://garaj.example/'
SRC='https://thumb.wikimedia.org/wikipedia/commons/thumb/test/test.jpg'
def fixture(filename,src=SRC):
    return {'title':'File:'+filename+'.jpg','imageinfo':[{'thumburl':src,'width':960,'height':520,
        'extmetadata':{'Artist':{'value':'<b>Autor test</b>'},'LicenseShortName':{'value':'CC BY-SA 4.0'},
                       'LicenseUrl':{'value':'https://creativecommons.org/licenses/by-sa/4.0/'}}}]}

def test():
    with sync_playwright() as pw:
        b=pw.chromium.launch()
        p=b.new_page(service_workers='block',has_touch=True,is_mobile=True,viewport={'width':393,'height':785})
        p.set_default_timeout(3900)
        calls=[];errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        def serve(route):
            url=route.request.url
            if url.startswith(BASE):
                return route.fulfill(path=APP/(url[len(BASE):] or 'index.html'))
            calls.append(url)
            headers={'Access-Control-Allow-Origin':'*'}
            if url.startswith('https://commons.wikimedia.org/w/api.php?'):
                if '429' in url:return route.fulfill(status=429,headers=headers)
                pages=[fixture('2019 Toyota Corolla white front','https://invalid.example/a.jpg'),
                       fixture('2019 Toyota Corolla black front'),fixture('1980 Toyota Corolla white front'),
                       fixture('2019 Toyota Corolla white engine'),fixture('2019 Toyota Corolla white front')]
                return route.fulfill(body=json.dumps({'query':{'pages':dict(enumerate(pages))}}),headers=headers,content_type='application/json')
            if url==SRC:
                return route.fulfill(path=APP/'auto/passat-b8-sedan-alb.jpg',headers=headers)
            errors.append(url);route.abort()
        p.route('**/*',serve)
        p.goto(BASE);p.tap('#setup button')
        for k,v in dict(make='Toyota',model='Corolla',color='alb',year='2019',km='123456',vin='TEST123456789ABCD').items():
            p.fill('#'+k,v)
        assert not calls
        p.tap('#profile >> text=Salvează')
        expect(p.locator('#catalogPhoto')).to_be_visible()
        assert '2019 Toyota Corolla white front' in p.get_attribute('#catalogPhoto','alt')
        expect(p.locator('#credit')).to_contain_text('Autor test')
        assert len(calls)==2 and calls[1]==SRC
        query=parse_qs(urlparse(calls[0]).query)['gsrsearch'][0]
        assert all(x in query for x in ('TOYOTA COROLLA','WHITE','2019'))
        addresses=str(calls)+p.get_attribute('#googlePhoto','href')
        assert '123456' not in addresses and 'TEST123' not in addresses
        p.wait_for_function("async ()=>!!(await BingoPhoto.catalog('get'))")
        p.reload()
        expect(p.locator('#catalogPhoto')).to_be_visible()
        assert len(calls)==2
        p.tap('#editTop');p.fill('#year','2020');p.uncheck('#onlinePhoto');p.tap('#profile >> text=Salvează')
        expect(p.locator('#catalogPhoto')).to_be_hidden()
        assert len(calls)==2
        p.tap('#editTop');p.check('#onlinePhoto');p.fill('#model','Tip 429');p.tap('#profile >> text=Salvează')
        expect(p.locator('#photoCaption')).to_contain_text('nu a răspuns')
        assert len(calls)==3
        assert not errors,errors
        print('Filtre, sursă, fără VIN și km, miniatură la redeschidere, schimb de profil, opțiune offline și eroare 429 OK')
        b.close()

if __name__=='__main__':test()
