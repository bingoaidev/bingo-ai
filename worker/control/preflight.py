"""Verifică negocierea CORS înainte de verificarea din Chrome."""
import http.client,time,os
run_id=os.environ['GITHUB_RUN_ID']
assert run_id.isdecimal()
host='bingo-ai-control-'+run_id+'.workj2564.workers.dev'
def check(origin,expected):
    conn=http.client.HTTPSConnection(host,timeout=8)
    try:
        conn.request('OPTIONS','/api/stare',headers={'Origin':origin,'Access-Control-Request-Method':'POST',
                     'Access-Control-Request-Headers':'authorization,content-type'})
        res=conn.getresponse()
        if res.status!=expected:return False
        if expected==204:
            assert res.getheader('Access-Control-Allow-Origin')==origin
            assert 'POST' in res.getheader('Access-Control-Allow-Methods','')
            assert 'authorization' in res.getheader('Access-Control-Allow-Headers','').lower()
        else:assert not res.getheader('Access-Control-Allow-Origin')
        return True
    finally:
        conn.close()
for i in range(12):
    try:
        if check('https://localhost',204):break
    except (OSError,http.client.HTTPException):
        pass
    time.sleep(4)
else:raise SystemExit('Originea Android nu a primit confirmarea temporară.')
assert check('null',403)
print('Control CORS · origine Android acceptată 204, origine nulă refuzată 403.')
