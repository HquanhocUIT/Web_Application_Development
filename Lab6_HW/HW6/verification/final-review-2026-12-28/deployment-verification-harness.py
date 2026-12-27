from pathlib import Path
import tomllib,json,subprocess,os,datetime,urllib.request,urllib.error
root=Path(r'D:/CODING/Web_Application_Development/Lab6_HW/HW6');out=root/'verification/deployment-2026-12-28';out.mkdir()
cfg=tomllib.loads((root/'netlify.toml').read_text());assert cfg['build']['base']=='Lab6_HW/HW6' and cfg['build']['publish']=='dist';assert cfg['build']['environment']['NODE_VERSION'].startswith('20.');assert 'redirects' not in cfg
node=Path(r'C:/Users/me/AppData/Local/npm-cache/_npx/ebaba8b9e55fd0a9/node_modules/node/bin/node.exe');npm=r'D:/node/node_modules/npm/bin/npm-cli.js';env=dict(os.environ);env['PATH']=str(Path(os.environ['TEMP'])/'codex-hw6-tools')+';'+str(node.parent)+';'+env['PATH'];env.pop('NO_COLOR',None)
record={'date':datetime.datetime.now(datetime.timezone.utc).isoformat(),'hostingConfig':cfg,'checks':[],'configurationPresence':{n:n in env for n in ['VITE_SENTRY_DSN','SENTRY_AUTH_TOKEN','GITHUB_TOKEN','GH_TOKEN','NETLIFY_AUTH_TOKEN']},'localEnvFiles':[p.name for p in root.glob('.env*') if p.name!='.env.example']}
for args in [['run','typecheck'],['run','lint'],['run','test','--','--run','src/application/release.test.ts','src/application/ci.test.ts','src/application/preserved-hw3-ci.test.ts'],['run','build']]:
 cmd=[str(node),npm,*args];r=subprocess.run(cmd,cwd=root,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT);(out/(args[1]+'.log')).write_bytes(r.stdout.rstrip()+b'\n');record['checks'].append({'command':cmd,'exitCode':r.returncode});assert r.returncode==0
sha=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip();record['sourceCommit']=sha;record['github']=[]
for suffix in ['/actions/runs?per_page=100','/commits/'+sha+'/check-runs']:
 url='https://api.github.com/repos/HquanhocUIT/Web_Application_Development'+suffix
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'Accept':'application/vnd.github+json','User-Agent':'HW6-read-only-verification'}),timeout=20) as r:
   d=json.load(r);record['github'].append({'url':url,'status':r.status,'totalCount':d.get('total_count'),'runs':[{k:x.get(k) for k in ['id','head_sha','name','status','conclusion','html_url']} for x in d.get('workflow_runs',[])],'matchingSourceRuns':sum(x.get('head_sha')==sha for x in d.get('workflow_runs',[]))})
 except urllib.error.HTTPError as e: record['github'].append({'url':url,'status':e.code})
record['limitations']=['No matching HW6 remote run or Sentry configuration/hosted receipt available. Public historical HW3 successes are not HW6 results.','Netlify configuration parsed and paths reviewed locally; no Netlify deployment/hosted headers verified.']
record['actualVerificationFailure']={'error':'ModuleNotFoundError: No module named tomllib','runtime':'default Python3.10.11','impact':'Shell continued to finish helper and premature c076c42 completion claim without evidence. Status reopened and actual Python3.11 checks executed; historical assertion superseded.','fix':'Explicit py -3.11; dependent commits invoked only after successful tool exit.'}
(out/'review.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8',newline='\n');print(json.dumps(record['checks']));print(record['github'][-1])
