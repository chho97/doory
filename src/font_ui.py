"""화면에 쓰는 글자만 모은 주아 글꼴 한 개: python3 font_ui.py → jua-ui.woff2, jua-ui.txt (새 글자가 빠져 있으면 다시 돌릴 것)"""
import re,glob,os,tempfile
from fontTools import subset,merge
from fontTools.ttLib import TTFont
F='/home/claude/doory/node_modules/@fontsource/jua/files'
src=''.join(open(f,encoding='utf-8').read() for f in ['index.src.html','pairs.json']+[x for x in glob.glob('*.js') if not x.startswith(('bundle','part_','mock'))])
used={ord(c) for c in src if 0xAC00<=ord(c)<=0xD7A3 or 32<=ord(c)<127}|{ord(c) for c in '·…‘’“”×'}
d=tempfile.mkdtemp(); L=[]
for f in sorted(glob.glob(F+'/jua-*-400-normal.woff2')):
    if '-korean-' in f: continue
    t=TTFont(f); have=set(t.getBestCmap()); need=used&have
    if not need: continue
    o=subset.Options(); o.layout_features=[]; o.drop_tables+=['GSUB','GPOS','GDEF','vhea','vmtx']; s=subset.Subsetter(o); s.populate(unicodes=need); s.subset(t); t.flavor=None; p=f'{d}/{len(L)}.ttf'; t.save(p); L.append(p); used-=need
m=merge.Merger().merge(L); m.flavor='woff2'; m.save('jua-ui.woff2'); have=sorted(m.getBestCmap())
R=[]; 
for u in have:
    if R and R[-1][1]==u-1: R[-1][1]=u
    else: R.append([u,u])
open('jua-ui.txt','w').write(','.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in R)); print(len(have),os.path.getsize('jua-ui.woff2'),'못 찾음',len(used))
