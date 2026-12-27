from pathlib import Path
import os,subprocess,json,datetime,time,urllib.request,tempfile,gzip,hashlib
root=Path(r'D:/CODING/Web_Application_Development/Lab6_HW/HW6');out=root/'verification/lighthouse-followup-2026-12-28'/__import__('sys').argv[1];out.mkdir(parents=True);rawdir=Path(tempfile.mkdtemp(prefix='hw6-lighthouse-'))
node20=Path(r'C:/Users/me/AppData/Local/npm-cache/_npx/ebaba8b9e55fd0a9/node_modules/node/bin/node.exe');node24=Path(r'C:/Users/me/AppData/Local/npm-cache/_npx/eb62d7a9c49ba99e/node_modules/node/bin/node.exe');cli=Path(os.environ['TEMP'])/'codex-hw5-dependencies-20261227/node_modules/lighthouse/cli/index.js'
assert node20.is_file() and node24.is_file() and cli.is_file()
env=dict(os.environ);env['PATH']=str(Path(os.environ['TEMP'])/'codex-hw6-tools')+';'+str(node20.parent)+';'+env['PATH'];env.pop('NO_COLOR',None)
chrome=subprocess.check_output([str(node20),'--input-type=module','-e',"import {chromium} from '@playwright/test'; process.stdout.write(chromium.executablePath())"],cwd=root,env=env,text=True).strip();env['CHROME_PATH']=chrome
url='http://127.0.0.1:4198/';serverLog=(out/'server.log').open('wb');server=subprocess.Popen([str(node20),'--import','tsx','tests/support/serve-monitoring.ts'],cwd=root,env=env,stdout=serverLog,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW if os.name=='nt' else 0)
record={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'applicationBuildNode':subprocess.check_output([str(node20),'--version'],text=True).strip(),'measurementCliNode':subprocess.check_output([str(node24),'--version'],text=True).strip(),'scope':'Actual HW6 Node20-built production monitoring bundle, fictional demo, real SDK with synthetic DSN/local tunnel. External current Lighthouse CLI on Node24 is read-only to the prior installed tool; main Node20 package/CI dependencies unchanged. No hosted ingestion, field p75 or real feed claim.','sourceCommit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(),'rawDirectory':str(rawdir),'runs':[],'buildHashes':{p.relative_to(root/'dist-monitoring').as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in (root/'dist-monitoring').rglob('*') if p.is_file()}}
try:
 deadline=time.monotonic()+30
 while True:
  try:
   with urllib.request.urlopen(url,timeout=2) as r:
    if r.status==200:break
  except Exception:
   if time.monotonic()>deadline:raise
   time.sleep(0.1)
 for factor in ['mobile','desktop']:
  cmd=[str(node24),str(cli),url,'--quiet','--output=json','--output=html','--output-path='+str(rawdir/factor),'--only-categories=performance,accessibility,best-practices,seo','--chrome-flags=--headless=new','--no-enable-error-reporting']+(['--preset=desktop'] if factor=='desktop' else [])
  with (out/(factor+'-cli.log')).open('wb') as log:r=subprocess.run(cmd,cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT,creationflags=subprocess.CREATE_NO_WINDOW if os.name=='nt' else 0)
  assert r.returncode==0,(factor,r.returncode)
  report=json.loads((rawdir/(factor+'.report.json')).read_text(encoding='utf-8'));assert not report.get('runtimeError') and report['requestedUrl']==url
  artifacts=[]
  for ext in ['json','html']:
   name=factor+'.report.'+ext;raw=(rawdir/name).read_bytes();packed=gzip.compress(raw,mtime=0);(out/(name+'.gz')).write_bytes(packed);artifacts.append({'path':name+'.gz','rawSha256':hashlib.sha256(raw).hexdigest(),'compressedSha256':hashlib.sha256(packed).hexdigest(),'rawBytes':len(raw)})
  scores={k:None if v['score'] is None else round(v['score']*100) for k,v in report['categories'].items()}
  item={'formFactor':factor,'command':cmd,'exitCode':r.returncode,'lighthouseVersion':report['lighthouseVersion'],'fetchTime':report['fetchTime'],'url':url,'browser':report['userAgent'],'config':report['configSettings'],'warnings':report.get('runWarnings',[]),'scores':scores,'artifacts':artifacts,'metrics':{k:report['audits'].get(k,{}).get('numericValue') for k in ['largest-contentful-paint','cumulative-layout-shift','total-blocking-time']},'nonPassing':[{'id':k,'title':v['title'],'score':v['score'],'displayValue':v.get('displayValue')} for k,v in report['audits'].items() if v.get('score') is not None and v['score']<1]}
  record['runs'].append(item);(out/'summary.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8',newline='\n');print(json.dumps({'formFactor':factor,'scores':scores,'nonPassing':item['nonPassing']}),flush=True)
 record['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat();record['inp']='Navigation Lighthouse does not measure INP; use actual interactive web-vitals distribution evidence, not TBT substitution.';(out/'summary.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8',newline='\n')
finally:
 server.terminate()
 try:server.wait(timeout=10)
 except subprocess.TimeoutExpired:server.kill();server.wait()
 serverLog.close()
