"""Așteaptă propagarea doar prin OPTIONS. Nicio întrebare sau acreditare."""
import http.client,time
from cont import TARGET
host=TARGET+'.workj2564.workers.dev'

def probe(origin):
    conn=http.client.HTTPSConnection(host,timeout=6)
    try:
        conn.request('OPTIONS','/api/stare',headers={'Origin':origin,'Access-Control-Request-Method':'POST',
                     'Access-Control-Request-Headers':'authorization,content-type','Cache-Control':'no-cache'})
        res=conn.getresponse()
        return res.status,res.headers
    finally:
        conn.close()

def check(origin,expected):
    status,h=probe(origin)
    allowed=h.get('Access-Control-Allow-Origin')
    if origin=='null' and allowed is not None:
        raise SystemExit('Originea nulă are un antet de acces neașteptat.')
    if status==410:
        return False
    if status!=expected:
        raise SystemExit('Răspuns CORS neașteptat, HTTP '+str(status))
    if status==204:
        methods={v.strip().upper() for v in h.get('Access-Control-Allow-Methods','').split(',')}
        headers={v.strip().lower() for v in h.get('Access-Control-Allow-Headers','').split(',')}
        if allowed!=origin or 'POST' not in methods or not {'authorization','content-type'}<=headers:
            raise SystemExit('Antete CORS neconforme.')
    return True

def wait_ready():
    consecutive=0
    for _ in range(12):
        try:
            ok=check('https://localhost',204) and check('null',403)
        except (OSError,http.client.HTTPException):
            ok=False
        consecutive=consecutive+1 if ok else 0
        if consecutive==2:
            print('Control CORS · origine Android acceptată 204, origine nulă refuzată 403, două verificări consecutive.')
            return
        time.sleep(3)
    raise SystemExit('Negocierea CORS nu a fost confirmată în intervalul permis.')

if __name__=='__main__':
    time.sleep(8)
    wait_ready()
