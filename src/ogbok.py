# 복주머니 나무 링크 미리보기 그림(1200×630)
import asyncio,re,base64,glob,sys
from boktree import tree,bag
from playwright.async_api import async_playwright
s,sl=tree()
FT=base64.b64encode(open(sys.argv[1],'rb').read()).decode()
nm=['하루','보리','도리','모모','엄마','단짝']
def B(i):
    x,y,l=sl[i]; return bag(x,y,l,i).replace('이름%d'%i,nm[i%6])
h=f'''<style>@font-face{{font-family:J;src:url(data:font/woff2;base64,{FT})}}*{{margin:0}}body{{width:1200px;height:630px;background:#1d2752;position:relative;overflow:hidden;font-family:J;color:#fff}}</style><svg viewBox="0 24 360 426" preserveAspectRatio="xMidYMid slice" style="position:absolute;right:0;top:0;width:560px;height:630px">{s}{''.join(B(i) for i in range(8))}</svg><div style="position:absolute;left:0;top:0;width:640px;height:630px;background:#fff3d6;color:#26213a;border-right:8px solid #26213a;box-sizing:border-box;padding:96px 0 0 62px"><div style="font-size:88px;line-height:1.16">내 나무에<br><span style="color:#c92f45">복주머니</span> 하나<br>걸어 줘!</div><div style="margin-top:44px;font-size:33px;color:#4b4560">덕담은 1월 1일 0시에 열려요</div></div>'''
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=['--no-sandbox']); g=await b.new_page(viewport={'width':1200,'height':630}); await g.set_content(h); await g.wait_for_timeout(600); await g.screenshot(path='og-bok-1.jpg',type='jpeg',quality=88); await b.close()
asyncio.run(m())
