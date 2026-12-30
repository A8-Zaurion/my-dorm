import json,base64,subprocess
from pathlib import Path
def b64(p):return base64.b64encode((Path('assets')/p).read_bytes()).decode()
subprocess.run(['node','node_modules/esbuild/bin/esbuild','src/app.js','--bundle','--minify','--outfile=cache/game.js'],check=True)
mats=json.loads(Path('assets/mats.json').read_text('utf8'))
pics=sorted({m['tex'] for _,m in mats if m['tex']}|{'skin.jpg','jersey.jpg','contact.png'})
assets={n:'data:image/'+('jpeg' if n.endswith('.jpg') else 'png')+';base64,'+b64(n) for n in pics}
data='const assets='+json.dumps(assets)+',mats='+json.dumps(mats,ensure_ascii=False)+',blob="'+b64('room.gz')+'";'
html=Path('src/template.html').read_text('utf8').replace('__DATA__',data).replace('__CODE__',Path('cache/game.js').read_text('utf8').replace('</script>','<\\/script>'))
Path('index.html').write_text(html+'\\n<!--\\n'+Path('THREE-LICENSE.txt').read_text('utf8')+'\\n-->',encoding='utf8')
