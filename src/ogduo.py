# 시합 링크 미리보기 그림
import base64,re,asyncio
from playwright.async_api import async_playwright
src=open('play.js',encoding='utf-8').read(); f=re.search(r"const fishSvg = \(k\) => `(.*)`;",src).group(1); f=re.sub(r"\$\{k \? '(.*)' : ''\}",r"\1",f)
b=base64.b64encode(open('og-yut-1.jpg','rb').read()).decode(); import glob,sys
FT=base64.b64encode(open(sys.argv[1],'rb').read()).decode()
H=f'''<style>@font-face{{font-family:J;src:url(data:font/ttf;base64,{FT})}}*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#deeefb;font-family:J;color:#26213a;position:relative;overflow:hidden}}i{{position:absolute;top:0;height:630px;background:url(data:image/jpeg;base64,{b}) no-repeat}}.a{{left:0;width:352px;background-position:0 0}}.b{{right:0;width:390px;background-position:-810px 0}}
h1{{position:absolute;left:340px;width:480px;top:46px;text-align:center;font-weight:400;font-size:76px;line-height:1.12}}p{{position:absolute;left:340px;width:480px;top:232px;text-align:center;font-size:29px;color:#1f4fb3}}
.s{{position:absolute;left:372px;top:296px;width:416px;display:flex;gap:14px}}.s b{{flex:1;height:84px;border-radius:24px;display:grid;place-items:center;font-weight:400;font-size:54px;color:#fff}}
.g{{position:absolute;left:372px;top:402px;width:416px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;background:#3a3436;border-radius:24px;padding:14px;height:172px}}.g div{{background:#57504f;border-radius:16px;display:grid;place-items:center}}.g svg{{width:100px}}.k .fB{{fill:#f0a63c}}.k .fL{{stroke:#a65f14}}.k .fE{{fill:#6b3a08}}.w .fB{{fill:#ffeeba}}.w .fL{{stroke:#e8d28f}}.w .fE{{fill:#e8d28f}}</style>
<i class="a"></i><i class="b"></i><h1>붕어빵 시합<br>붙어 볼래요?</h1><p>30초 · 가입 없이 바로 시작</p><div class="s"><b style="background:#2a62d6">나</b><b style="background:#d9742a">너</b></div><div class="g"><div class="k">{f}</div><div class="w">{f}</div><div class="k">{f}</div></div>'''
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=['--no-sandbox']); g=await b.new_page(viewport={'width':1200,'height':630}); await g.set_content(H); await g.wait_for_timeout(600); await g.screenshot(path='og-duel-1.jpg',type='jpeg',quality=88); await b.close()
asyncio.run(m())
