"""Actualizează exclusiv Workerul de control expirat. Fără inferență în acest proces."""
from cont import TARGET,verify,stop
from pathlib import Path
import datetime,http.client,json,os,re,secrets,subprocess,tempfile,time

def prepare():
    account,free=verify()
    if not free and os.environ.get('PLAN_CONFIRMAT')!='workers-free':
        stop('plan gratuit neconfirmat, publicarea a fost oprită')
    root=Path(__file__).resolve().parent
    os.umask(0o077)
    config=json.loads((root/'unica.jsonc').read_text())
    if (config['name']!=TARGET or config['main']!='unica.mjs' or
        set(config)!={'name','main','compatibility_date','workers_dev','preview_urls','observability','ai',
                     'ratelimits','durable_objects','migrations'}):
        stop('destinație incorectă')
    host=TARGET+'.workj2564.workers.dev'
    c=http.client.HTTPSConnection(host,timeout=12)
    try:
        c.request('OPTIONS','/api/stare',headers={'Origin':'https://localhost','Access-Control-Request-Method':'POST'})
        if c.getresponse().status!=410:stop('controlul precedent nu este închis')
    finally:
        c.close()
    out=Path(os.environ['RUNNER_TEMP'])/'unica-079'
    if out.exists():stop('fișier temporar existent')
    until=int(time.time()*1000)+120000
    access=secrets.token_hex(32)
    with tempfile.TemporaryDirectory(dir=os.environ['RUNNER_TEMP']) as private:
        params=Path(private)/'temporar.json'
        params.write_text(json.dumps({'PROBA_PANA':str(until),'CONTROL_ACCES':access}))
        result=subprocess.run([str(root.parent/'node_modules/.bin/wrangler'),'deploy','--config',
            str(root/'unica.jsonc'),'--name',TARGET,'--secrets-file',str(params)],env={
                **os.environ,'CLOUDFLARE_ACCOUNT_ID':account},cwd=root,
                stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=75)
    if result.returncode:
        codes=re.findall(r'\[code: (\d{3,8})\]',result.stdout)
        stop('actualizare neconfirmată, coduri furnizor '+str(codes))
    if 'https://'+host not in result.stdout:stop('destinație neconfirmată')
    with out.open('x') as f:f.write(access)
    print('BINGO · control separat până la '+datetime.datetime.fromtimestamp(until/1000,datetime.timezone.utc).isoformat())

if __name__=='__main__':
    try:prepare()
    except Exception as exc:stop('oprire la pregătire · '+type(exc).__name__)
