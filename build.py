"""Build a light GitHub Pages client plus an offline, self-contained edition."""
from pathlib import Path
import base64
import hashlib
import json
import shutil
import subprocess

cache = Path('cache')
cache.mkdir(exist_ok=True)
chunks = Path('play')
chunks.mkdir(exist_ok=True)
subprocess.run(['node','tools/encode.mjs'],check=True)
subprocess.run(['node','node_modules/esbuild/bin/esbuild','src/app.js','--bundle',
                '--minify','--outfile=cache/game.js'],check=True)
mats = json.loads(Path('assets/mats.json').read_text('utf8'))
textures = sorted({m['tex'] for _,m in mats if m['tex']} | {'skin.jpg','jersey.jpg','contact.png'})
payload = bytearray((cache/'geometry.bin').read_bytes())
mesh_size = len(payload)
files = []
for name in textures:
    path = Path('assets') / name
    data = path.read_bytes()
    mime = 'image/jpeg' if name.endswith('.jpg') else 'image/png'
    # Keep the face and small labels unmodified. Re-encode only large PNGs.
    if path.suffix == '.png' and len(data)>29500 and name!='contact.png' and shutil.which('ffmpeg'):
        converted = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),
            '-c:v','libwebp','-quality','89','-f','webp','-'])
        if len(converted)<len(data):
            mime,data = 'image/webp',converted
    files.append([name,mime,len(payload),len(data)])
    payload.extend(data)
parts = []
for off in range(0,len(payload),512*1024):
    block = payload[off:off+512*1024]
    path = chunks/(hashlib.sha256(block).hexdigest()[:16]+'.bin')
    path.write_bytes(block)
    parts.append([path.as_posix(),len(block),off])
template = Path('src/template.html').read_text('utf8')
loader = Path('src/load.js').read_text('utf8')
game = (cache/'game.js').read_text('utf8').replace('</script>','<\\/script>')
credits = '\n'.join(Path(file).read_text('utf8') for file in ['THREE-LICENSE.txt','MESHOPT-LICENSE.md'])
for offline in [False,True]:
    target = Path('offline.html' if offline else 'index.html')
    data = 'let geometry;const assets={},geometrySize=%d,mats=%s,files=%s,parts=%s,embedded="%s";'%(
        mesh_size,json.dumps(mats,ensure_ascii=False),json.dumps(files),json.dumps(parts),
        base64.b64encode(payload).decode() if offline else '')
    code = 'function runGame(){\n'+game+'\n}\n'+loader
    target.write_text(template.replace('__DATA__',data).replace('__CODE__',code)+'\n<!--\n'+credits+'\n-->',encoding='utf8',newline='\n')
    print(target,target.stat().st_size)
print('payload',len(payload))
