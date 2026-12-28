"""Verificare numai în citire, cu rezultat limitat la starea serviciului de probă."""
import http.client,json,os,re,sys

TARGET='bingo-ai-control-52269538376'
BRANCH='refs/heads/verificare-conexiune-079-20261228'
def stop(reason):
    sys.exit('BINGO · '+reason)
def get(path):
    conn=http.client.HTTPSConnection('api.cloudflare.com',timeout=15)
    try:
        conn.request('GET','/client/v4'+path,headers={'Authorization':'Bearer '+os.environ['CLOUDFLARE_API_TOKEN']})
        r=conn.getresponse()
        data=json.loads(r.read(1024*1024))
        if r.status==200 and data.get('success'):
            return data.get('result')
    except Exception:
        return None
    finally:
        conn.close()
    return None

def verify():
    e=os.environ
    if not (e.get('GITHUB_ACTIONS')=='true' and e.get('RUNNER_ENVIRONMENT')=='github-hosted'
        and e.get('GITHUB_REPOSITORY')=='bingoaidev/bingo-ai' and e.get('GITHUB_REF')==BRANCH
        and e.get('GITHUB_EVENT_NAME')=='push' and e.get('GITHUB_RUN_ATTEMPT')=='1'
        and e.get('CLOUDFLARE_API_TOKEN')):
        stop('mediu nevalid')
    if (get('/user/tokens/verify') or {}).get('status')!='active':
        stop('autorizare neconfirmată')
    accounts=get('/accounts') or []
    if not accounts:
        accounts=[x.get('account',{}) for x in get('/memberships') or []]
    if len(accounts)!=1 or not re.fullmatch('[a-f0-9]{32}',accounts[0].get('id','')):
        stop('cont unic neconfirmat')
    account=accounts[0]['id']
    prefix='/accounts/'+account+'/workers/'
    info=get(prefix+'account-settings') or {}
    plan=str(info.get('plan') or info.get('default_usage_model') or '').lower()
    free=plan in ('free','workers_free','workers free')
    paid=plan in ('paid','workers_paid','workers paid','unbound')
    print('BINGO · plan Workers '+('gratuit explicit' if free else 'cu plată' if paid else 'neprecizat'))
    if paid:
        stop('proba oprită')
    if (get(prefix+'subdomain') or {}).get('subdomain')!='workj2564':
        stop('destinație neconfirmată')
    cfg=get(prefix+'scripts/'+TARGET+'/settings') or {}
    bindings={x.get('name'):x for x in cfg.get('bindings',[])}
    quota=bindings.get('CONTOR_PROBA',{})
    if (not {'CONTROL_ACCES','PROBA_PANA','AI','LIMITA_CHAT','CONTOR_PROBA'}<=bindings.keys()
        or quota.get('type')!='durable_object_namespace' or quota.get('class_name')!='ContorZilnic'
        or quota.get('script_name') not in (None,'',TARGET) or cfg.get('migration_tag') not in (None,'proba079')):
        stop('contorul instalat nu a fost confirmat')
    print('BINGO · cont unic, aceeași destinație și contor de probă existente')
    return account,free

if __name__=='__main__':
    verify()
