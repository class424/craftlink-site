#!/usr/bin/env python3
"""Publish only built static assets, using the existing cf CLI login in memory."""
from pathlib import Path
import base64,hashlib,json,mimetypes,sys,urllib.request,urllib.error,uuid
root=Path(__file__).resolve().parents[1]
account='4ac13a359aaf8ea4fc701ca2db169141';worker='craftlink-site'
token=json.loads((Path.home()/'.config/cloudflare/config/default.json').read_text())['oauth_token']
def api(path,method='GET',body=None,bearer=None,content=None):
 headers={'Authorization':'Bearer '+(bearer or token),'User-Agent':'CraftLink-static-publisher/1.0'}
 if body is not None:
  headers['Content-Type']=content or 'application/json'
  if content is None:body=json.dumps(body).encode()
 request=urllib.request.Request('https://api.cloudflare.com/client/v4'+path,data=body,method=method,headers=headers)
 try:
  with urllib.request.urlopen(request,timeout=60) as response:result=json.load(response)
 except urllib.error.HTTPError as error:
  try:messages=[e.get('message','Request failed') for e in json.load(error).get('errors',[])]
  except Exception:messages=[]
  raise SystemExit('Cloudflare request failed: HTTP '+str(error.code)+' '+str(messages))
 if not result.get('success'):raise SystemExit('Cloudflare reported failure: '+str(result.get('errors',[])))
 return result.get('result')
def multipart(parts):
 boundary='CraftLink'+uuid.uuid4().hex;body=[]
 for name,mime,value in parts:
  body += [('--'+boundary+'\r\nContent-Disposition: form-data; name="'+name+'"\r\nContent-Type: '+mime+'\r\n\r\n').encode(),value,b'\r\n']
 body.append(('--'+boundary+'--\r\n').encode());return b''.join(body),'multipart/form-data; boundary='+boundary
manifest={};files={}
for file in sorted((root/'dist').rglob('*')):
 if not file.is_file() or file.name=='.nojekyll':continue
 relative='/'+str(file.relative_to(root/'dist'));data=file.read_bytes()
 if len(data)>25*1024*1024:raise SystemExit('Asset exceeds free static-hosting file limit')
 digest=hashlib.sha256(data).hexdigest()[:32]
 manifest[relative]={'hash':digest,'size':len(data)};files[digest]=(file,data)
if '/index.html' not in manifest:raise SystemExit('Run npm run build before publishing')
if '--dry-run' in sys.argv:
 print(json.dumps({'worker':worker,'account':account,'url':'https://'+worker+'.king954320.workers.dev/','assets':len(manifest),'bytes':sum(f['size'] for f in manifest.values()),'mode':'static assets only; no Worker request handler, no paid resources'},indent=2));sys.exit()
session=api(f'/accounts/{account}/workers/scripts/{worker}/assets-upload-session','POST',{'manifest':manifest})
completion=session['jwt']
for bucket in session.get('buckets',[]):
 parts=[]
 for digest in bucket:
  file,data=files[digest];mime=mimetypes.guess_type(file.name)[0] or 'application/octet-stream'
  if file.suffix=='.js':mime='application/javascript'
  parts.append((digest,mime,base64.b64encode(data)))
 body,content=multipart(parts)
 result=api(f'/accounts/{account}/workers/assets/upload?base64=true','POST',body,session['jwt'],content)
 if result.get('jwt'):completion=result['jwt']
 print('Uploaded',len(bucket),'static assets.',flush=True)
metadata={'compatibility_date':'2026-10-22','assets':{'jwt':completion,'config':{'html_handling':'auto-trailing-slash','not_found_handling':'404-page'}},'observability':{'enabled':True,'head_sampling_rate':0.1,'traces':{'enabled':True,'head_sampling_rate':0.1}}}
body,content=multipart([('metadata','application/json',json.dumps(metadata).encode())])
deployed=api(f'/accounts/{account}/workers/scripts/{worker}','PUT',body,content=content)
api(f'/accounts/{account}/workers/scripts/{worker}/subdomain','POST',{'enabled':True,'previews_enabled':False})
report={'worker':worker,'url':'https://'+worker+'.king954320.workers.dev/','assets':len(manifest),'manifest':manifest,'deploymentId':deployed.get('deployment_id'),'staticOnly':True}
(root/'VALIDATION-cloudflare.json').write_text(json.dumps(report,indent=2)+'\n')
print('Published',report['url'],flush=True)
