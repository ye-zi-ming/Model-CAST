from pathlib import Path
import json,urllib.request,concurrent.futures
from urllib.parse import urlparse
catalog=json.loads(Path('model-library.js').read_text().split('window.modelLibrary = ',1)[1].strip()[:-1])
urls=sorted(set(c['url'] for t in catalog['tasks'] for c in t['candidates']))
def check(url):
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=8) as r:
   r.read(900)
   return dict(url=url,status=r.status,destination=r.geturl().split('?')[0])
 except Exception as exc:
  return dict(url=url,status=str(exc))
with concurrent.futures.ThreadPoolExecutor(6) as ex:checks=list(ex.map(check,urls))
print(len(checks),[x for x in checks if x['status']!=200])
Path('tests/checks').mkdir(exist_ok=True)
Path('tests/checks/sources.json').write_text(json.dumps(checks,indent=2))
