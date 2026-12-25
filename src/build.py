import re,base64,os
src=open('index.src.html',encoding='utf-8').read()
js=open('main.js',encoding='utf-8').read()+open('card.js',encoding='utf-8').read()+open('album.js',encoding='utf-8').read()+open('diary.js',encoding='utf-8').read()+open('play.js',encoding='utf-8').read()+open('news.js',encoding='utf-8').read()+open('posts.js',encoding='utf-8').read()+open('profile.js',encoding='utf-8').read()+open('look.js',encoding='utf-8').read()+open('look2.js',encoding='utf-8').read()+open('room.js',encoding='utf-8').read()+open('fun.js',encoding='utf-8').read()+open('life.js',encoding='utf-8').read()+open('town.js',encoding='utf-8').read()+open('hall.js',encoding='utf-8').read()+open('gift.js',encoding='utf-8').read()+open('secret.js',encoding='utf-8').read()+open('roomfeed.js',encoding='utf-8').read()+open('memory.js',encoding='utf-8').read()+open('room3.js',encoding='utf-8').read()+open('look4.js',encoding='utf-8').read()+open('draw.js',encoding='utf-8').read()+open('attic.js',encoding='utf-8').read()+open('themes.js',encoding='utf-8').read()+open('act.js',encoding='utf-8').read()+open('photome.js',encoding='utf-8').read()+open('deco.js',encoding='utf-8').read()+open('stickers.js',encoding='utf-8').read()
used=set(ord(c) for c in src+js if ord(c)>127)
fd='/home/claude/doory/node_modules/@fontsource'
css=[]
def ranges(s):
    out=[]
    for part in s.split(','):
        part=part.strip().replace('U+','')
        if '-' in part: a,b=part.split('-'); out.append((int(a,16),int(b,16)))
        else: out.append((int(part,16),int(part,16)))
    return out
jcss=open(f'{fd}/jua/400.css').read()
blocks=re.findall(r'@font-face \{.*?\}',jcss,re.S)
for b in blocks:
    rng=re.search(r'unicode-range: ([^;]+);',b).group(1)
    rs=ranges(rng)
    if not any(a<=u<=z for u in used for a,z in rs) and 'U+0000' not in rng: continue
    f=re.search(r'url\(\./files/([^)]+\.woff2)\)',b).group(1)
    data=base64.b64encode(open(f'{fd}/jua/files/{f}','rb').read()).decode()
    css.append(f"@font-face{{font-family:'Jua';font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{rng}}}")
fr=base64.b64encode(open(f'{fd}/fredoka/files/fredoka-latin-700-normal.woff2','rb').read()).decode()
css.append(f"@font-face{{font-family:'Fredoka';font-weight:700;src:url(data:font/woff2;base64,{fr}) format('woff2')}}")
import json,sys,shutil,hashlib
fw=open('furn.webp','rb').read(); fn='furn.'+hashlib.sha1(fw).hexdigest()[:8]+'.webp'
dest=sys.argv[2] if len(sys.argv)>2 else 'index.html'
ext = dest != 'index.html'
if ext:
    fdir=os.path.join(os.path.dirname(dest),'fonts'); os.makedirs(fdir,exist_ok=True); css=[]
    for b in blocks:
        rng=re.search(r'unicode-range: ([^;]+);',b).group(1); f=re.search(r'url\(\./files/([^)]+\.woff2)\)',b).group(1)
        shutil.copy(f'{fd}/jua/files/{f}', os.path.join(fdir,f))
        css.append(f"@font-face{{font-family:'Jua';font-weight:400;font-display:swap;src:url(fonts/{f}) format('woff2');unicode-range:{rng}}}")
    h=hashlib.sha1(open('jua-ui.woff2','rb').read()).hexdigest()[:8]; shutil.copy('jua-ui.woff2',os.path.join(fdir,f'jua-ui-{h}.woff2')); css.append(f"@font-face{{font-family:'Jua';font-weight:400;font-display:swap;src:url(fonts/jua-ui-{h}.woff2) format('woff2');unicode-range:{open('jua-ui.txt').read()}}}")
    shutil.copy(f'{fd}/fredoka/files/fredoka-latin-700-normal.woff2', os.path.join(fdir,'fredoka-latin-700-normal.woff2'))
    more=[]
    for pk,fam in (('gaegu','Gaegu'),('do-hyeon','Do Hyeon'),('gowun-batang','Gowun Batang')):
        for b in re.findall(r'@font-face \{.*?\}',open(f'{fd}/{pk}/400.css').read(),re.S):
            f=re.search(r'url\(\./files/([^)]+\.woff2)\)',b).group(1); shutil.copy(f'{fd}/{pk}/files/{f}',os.path.join(fdir,f))
            more.append(f"@font-face{{font-family:'{fam}';font-display:swap;src:url({f}) format('woff2');unicode-range:{re.search(r'unicode-range: ([^;]+);',b).group(1)}}}")
    open(os.path.join(fdir,'more.css'),'w').write('\n'.join(more))
    css.append("@font-face{font-family:'Fredoka';font-weight:700;font-display:swap;src:url(fonts/fredoka-latin-700-normal.woff2) format('woff2')}")
cfgf=sys.argv[1] if len(sys.argv)>1 else None
cfg=('window.DOORY_CONFIG='+json.dumps(json.load(open(cfgf)))+';') if cfgf else ''
bjs=open('bundle.js',encoding='utf-8').read()
src=src.replace('/*FURN*/',open('furn.css').read().replace('url(FURN)','url('+(fn if ext else 'data:image/webp;base64,'+base64.b64encode(fw).decode())+')'))
if ext:
    import glob
    for o in glob.glob(os.path.join(os.path.dirname(dest) or '.','furn.*.webp')): os.remove(o)
    open(os.path.join(os.path.dirname(dest) or '.',fn),'wb').write(fw)
if ext:
    import hashlib, glob
    d=os.path.dirname(dest) or '.'; vtag=vpre=''
    for old in glob.glob(os.path.join(d,'vendor.*.js')): os.remove(old)
    if os.environ.get('SPLIT'):
        bjs=open('bundle.app.js',encoding='utf-8').read(); v=open('vendor.js',encoding='utf-8').read(); vh=hashlib.sha1(v.encode()).hexdigest()[:10]; open(os.path.join(d,f'vendor.{vh}.js'),'w',encoding='utf-8').write(v)
        vtag=f'<script src="vendor.{vh}.js" onerror="__spFail(this)"></script>\n'; vpre=f'<link rel="preload" href="vendor.{vh}.js" as="script">\n'
    h=hashlib.sha1(bjs.encode()).hexdigest()[:10]
    for old in glob.glob(os.path.join(d,'app.*.js')): os.remove(old)
    open(os.path.join(d,f'app.{h}.js'),'w',encoding='utf-8').write(bjs)
    out=src.replace('/*CONFIG*/',cfg).replace('/*FONTS*/','\n'.join(css)).replace('<script>/*BUNDLE*/</script>',vtag+f'<script src="app.{h}.js" onerror="__spFail(this)"></script>').replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+vpre+f'<link rel="preload" href="app.{h}.js" as="script">\n'+(f'<link rel="preconnect" href="{json.loads(cfg.split("=",1)[1].rstrip(";").strip()).get("supabaseUrl","")}" crossorigin>\n' if 'supabaseUrl' in cfg else ''),1)
else:
    out=src.replace('/*CONFIG*/',cfg).replace('/*FONTS*/','\n'.join(css)).replace('/*BUNDLE*/',bjs.replace('</script','<\\/script'))
open(dest,'w',encoding='utf-8').write(out)
print(len(css),'font faces', os.path.getsize(dest)//1024,'KB')
