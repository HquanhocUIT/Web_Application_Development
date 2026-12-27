from pathlib import Path
import json,subprocess,hashlib,gzip,os,datetime,re,urllib.request,urllib.error,shutil,tomllib
repo=Path(r'D:/CODING/Web_Application_Development');root=repo/'Lab6_HW/HW6';out=root/'verification/final-review-2026-12-28';out.mkdir()
def git(*args):return subprocess.check_output(['git',*args],cwd=repo,text=True,encoding='utf-8').strip()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
head=git('rev-parse','HEAD');assert head.startswith('e48afac')
older=[f'Lab6_HW/HW{i}' for i in range(1,6)]
assert not git('diff','8ef1ae9','HEAD','--',*older)
assert not git('status','--short','--',*older)
snapshot=json.loads((Path(os.environ['TEMP'])/'hw6-readonly-review-inputs.json').read_text())
for hw in snapshot['homeworks'][:5]:
 for name,value in hw['docs'].items():assert sha(repo/f"Lab6_HW/HW{hw['homework']}"/name)==value
shutil.copy2(Path(os.environ['TEMP'])/'hw6-readonly-review-inputs.json',out/'readonly-input-snapshot.json')
shutil.copy2(Path(os.environ['TEMP'])/'hw6-hw3-url-review.json',out/'hw3-url-availability.json')
shutil.copy2(Path(os.environ['TEMP'])/'hw6_deploy_verify.py',out/'deployment-verification-harness.py')
paths=git('ls-files','Lab6_HW/HW6').splitlines()
code=[repo/p for p in paths if '/verification/' not in p and (Path(p).suffix in ['.ts','.tsx','.css','.json','.toml'] or Path(p).name in ['.npmrc','.env.example'])]
code += [repo/p for p in ['.github/workflows/ci.yml','.github/workflows/lab6-pr.yml','AGENTS.md','Lab6_HW/project_rules.md']]
hashes={p.relative_to(repo).as_posix():sha(p) for p in code}
(out/'source-config-sha256.json').write_text(json.dumps(hashes,indent=2)+'\n',encoding='utf-8',newline='\n')
assert json.loads((root/'tsconfig.json').read_text())['compilerOptions']['strict'] is True
manifest=json.loads((root/'package.json').read_text());lock=json.loads((root/'package-lock.json').read_text());assert manifest['scripts']['typecheck']=='tsc --noEmit'
assert not any(v.get('link') or str(v.get('resolved','')).startswith('file:') for v in lock['packages'].values())
store=Path(os.environ['TEMP'])/'codex-hw6-dependencies-20261227'
assert all((root/n).read_bytes()==(store/n).read_bytes() for n in ['package.json','package-lock.json','.npmrc'])
assert tomllib.loads((root/'netlify.toml').read_text())['build']['base']=='Lab6_HW/HW6'
links=[]
for name in ['README.md','AI_Failure_Audit.md','REPOSITORY_REVIEW.md','DEPLOYMENT.md','TASK_DECOMPOSITION.md']:
 for label,url in re.findall(r'\[([^\]]+)\]\(([^)]+)\)',(root/name).read_text(encoding='utf-8')):
  if re.match(r'https?://|#',url):continue
  from urllib.parse import unquote
  target=(root/unquote(url.split('#')[0])).resolve();assert target.exists(),(name,url);links.append({'file':name,'target':url})
report_count=0
for stage in ['before','after-layout','after-bootstrap','after-utc','after-stories']:
 d=json.loads((root/'verification/lighthouse-followup-2026-12-28'/stage/'summary.json').read_text())
 for run in d['runs']:
  for art in run['artifacts']:
   raw=(root/'verification/lighthouse-followup-2026-12-28'/stage/art['path']).read_bytes();assert hashlib.sha256(raw).hexdigest()==art['compressedSha256'];assert hashlib.sha256(gzip.decompress(raw)).hexdigest()==art['rawSha256'];report_count+=1
expected=d['buildHashes'];actual={p.relative_to(root/'dist-monitoring').as_posix():sha(p) for p in (root/'dist-monitoring').rglob('*') if p.is_file()};assert expected==actual
bad=[];markers=[b'hw6-private-build-canary-do-not-publish',b'synthetic-sensitive',b'-----BEGIN PRIVATE KEY-----']
for directory in ['dist','dist-monitoring']:
 for p in (root/directory).rglob('*'):
  if not p.is_file():continue
  raw=p.read_bytes()
  if p.suffix=='.map' or p.name.startswith('.env') or any(m in raw for m in markers) or re.search(rb'AKIA[A-Z0-9]{16}|ghp_[A-Za-z0-9]{36}|sk_live_[A-Za-z0-9]{20,}',raw):bad.append(p.relative_to(root).as_posix())
assert not bad,bad
checks=json.loads((root/'verification/final-followup-2026-12-28/commands.json').read_text());assert len(checks['checks'])==9 and all(c['exitCode']==0 for c in checks['checks'])
spike=json.loads((root/'verification/matchday/corrected-hw6-2026-12-28/summary.json').read_text());assert all(spike['budgetsMet'].values())
fsck=subprocess.run(['git','fsck','--connectivity-only','--no-reflogs'],cwd=repo,capture_output=True);assert fsck.returncode==0;(out/'git-connectivity.log').write_bytes(fsck.stdout+fsck.stderr)
remote=[]
for suffix in ['/actions/runs?per_page=100','/commits/'+head+'/check-runs']:
 url='https://api.github.com/repos/HquanhocUIT/Web_Application_Development'+suffix
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'Accept':'application/vnd.github+json','User-Agent':'HW6-read-only-final-review'}),timeout=20) as r:
   value=json.load(r);remote.append({'url':url,'status':r.status,'totalCount':value.get('total_count'),'matchingSourceRuns':sum(v.get('head_sha')==head for v in value.get('workflow_runs',[])),'runs':[{k:v.get(k) for k in ['id','head_sha','name','status','conclusion','html_url']} for v in value.get('workflow_runs',[])]})
 except urllib.error.HTTPError as e:remote.append({'url':url,'status':e.code})
review={'reviewedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'testedImplementationCommit':head,'scope':'HW6 documentation/evidence only since final tested implementation; HW1-HW5 read-only, no older tests rerun.','sourceConfigFiles':len(hashes),'localDocumentationLinks':links,'verifiedLosslessLighthouseReports':report_count,'compiledMonitoringBuildMatchesFinalLighthouse':True,'ownLockMatchesCleanIndependentStore':True,'noLocalFileLinkDependencies':True,'publicOutputChecks':{'filesWithKnownPrivateMarkersOrPatterns':bad,'limitations':'Bounded known-marker/pattern/filename inspection, not a proof of absence of every possible secret.'},'olderHomeworksUnchangedFromPlanningAndClean':True,'olderDocsMatchReadOnlySnapshot':True,'gitConnectivityExitCode':fsck.returncode,'danglingObjectLines':len(fsck.stdout.splitlines()),'github':remote,'configurationPresence':{k:k in os.environ for k in ['VITE_SENTRY_DSN','SENTRY_AUTH_TOKEN','GITHUB_TOKEN','GH_TOKEN','NETLIFY_AUTH_TOKEN']},'localEnvFilenames':[p.name for p in root.glob('.env*') if p.name!='.env.example'],'unrelatedStatusLeftUnstaged':[l for l in git('status','--short').splitlines() if 'Lab6_HW/HW6/' not in l],'history':git('log','-12','--format=%h %s','--','Lab6_HW/HW6').splitlines(),'limitations':['No matching hosted HW6 CI run; remote commit unavailable.','No real feed, hosted Sentry project/receipt or HW6 publication/URL.','Local Chromium/Windows/synthetic sessions are not Ubuntu/physical-device/field-p75/full human WCAG certification.','Historical HW1-HW5 findings are not fresh test/audit execution; documented HW1 critical advisories remain unresolved.']}
(out/'review.json').write_text(json.dumps(review,indent=2)+'\n',encoding='utf-8',newline='\n');print(json.dumps({k:review[k] for k in ['testedImplementationCommit','sourceConfigFiles','verifiedLosslessLighthouseReports','compiledMonitoringBuildMatchesFinalLighthouse','olderHomeworksUnchangedFromPlanningAndClean','gitConnectivityExitCode']}));print('Local links:',len(links))
