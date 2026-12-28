"""Publică doar controlul izolat, cu acces de cel mult 10 minute. Fără inferență."""
import datetime,json,os,re,secrets,subprocess,sys,tempfile,time
from pathlib import Path

FOLDER=Path(__file__).resolve().parent
NAME='bingo-ai-control-079-28dec26'
BRANCH='refs/heads/verificare-conexiune-079-20261228'
assert os.environ.get('GITHUB_ACTIONS')=='true' and os.environ.get('RUNNER_ENVIRONMENT')=='github-hosted'
assert os.environ.get('GITHUB_REPOSITORY')=='bingoaidev/bingo-ai' and os.environ.get('GITHUB_REF')==BRANCH
assert os.environ.get('GITHUB_EVENT_NAME')=='push' and os.environ.get('GITHUB_RUN_ATTEMPT')=='1'
assert re.fullmatch('[0-9]+',os.environ['GITHUB_RUN_ID'])
target='bingo-ai-control-'+os.environ['GITHUB_RUN_ID']
assert os.environ.get('CLOUDFLARE_API_TOKEN'), 'Conexiunea Cloudflare lipsește din mediul de verificare.'
cfg=json.loads((FOLDER/'wrangler.jsonc').read_text())
assert cfg==dict(name=NAME,main='stare.mjs',compatibility_date='2026-12-01',workers_dev=True,preview_urls=False,
                 ai={'binding':'AI'},observability={'enabled':False})
os.umask(0o077)
out=Path(os.environ['RUNNER_TEMP'])/'bingo-control'
until=int(time.time()*1000)+600000
access=secrets.token_hex(32)
with tempfile.TemporaryDirectory(dir=os.environ['RUNNER_TEMP']) as root:
    params=Path(root)/'temporar.json'
    params.write_text(json.dumps({'PROBA_PANA':str(until),'CONTROL_ACCES':access}))
    result=subprocess.run([str(FOLDER.parent/'node_modules/.bin/wrangler'),'deploy','--config',
        str(FOLDER/'wrangler.jsonc'),'--name',target,'--secrets-file',str(params)],
        cwd=FOLDER,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=140)
if result.returncode:
    # Nu afișăm variabilele de mediu, cereri de administrare sau jurnale brute.
    codes=re.findall(r'\[code: (\d{3,8})\]',result.stdout)
    print('Publicarea nu a fost confirmată. Coduri furnizor',codes)
    sys.exit(1)
if 'https://'+target+'.workj2564.workers.dev' not in result.stdout:
    raise RuntimeError('URL publicat neconfirmat. Proba este oprită.')
with out.open('x') as f:f.write(access)
print('Worker de control separat. Acces până la',datetime.datetime.fromtimestamp(until/1000,datetime.timezone.utc).isoformat())
