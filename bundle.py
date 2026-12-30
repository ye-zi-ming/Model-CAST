"""Bundle local styles and scripts into the self-contained Pages application."""
from pathlib import Path
import re

def read(file):
    return Path(file).read_text(encoding='utf-8')

html = read('index.html')
scripts = re.compile(r'[ \t]*<script defer src="(.*?)"></script>\n?')
files = scripts.findall(html)
html = scripts.sub('', html)
html = re.sub(r'<link rel="stylesheet" href="(.*?)">',
              lambda m: '<style>\n' + read(m[1]) + '\n</style>', html)
code = ['<script>window.singleGuide=true;</script>']
for file in files:
    code.append('<script>\n' + read(file).replace('</script>', r'<\/script>') + '\n</script>')
html = html.replace('</body>', '\n'.join(code) + '</body>')
assert files and 'src="' not in html
Path('docs').mkdir(exist_ok=True)
Path('docs/Model-CAST.html').write_text(html, encoding='utf-8')
