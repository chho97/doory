# 글 링크 미리보기 그림 (python3 ogpost.py <@fontsource/jua 폴더>)
import base64,asyncio,sys
from playwright.async_api import async_playwright
b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
import re,os
T=sys.argv[1]; FT=re.sub(r'url\(\./files/([^)]+\.woff2)\) format\(woff2\)',lambda m:'url(data:font/woff2;base64,'+b(os.path.join(T,'files',m.group(1)))+')',open(os.path.join(T,'400.css')).read().replace("'",'')).replace('font-family: Jua','font-family: J')
R=b('site/poster-eg-minji-d-1.webp'); D=b('site/card-doll-1.webp'); E=b('site/card-doll-3.webp')
HT='<svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.500 2.600c0 6.200-8.500 11.300-8.500 11.300z" fill="#f0506e"/></svg>'
H=f'''<style>{FT}*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#ffdf8a;font-family:J;color:#26213a;position:relative;overflow:hidden}}
.fl{{position:absolute;left:0;right:0;bottom:0;height:112px;background:#f4bd55}}
.l{{position:absolute;left:66px;top:56px;font-size:40px;color:#7a4a00}}h1{{position:absolute;left:64px;top:128px;font-weight:400;font-size:86px;line-height:1.16}}
.c{{position:absolute;right:62px;top:40px;width:520px;height:548px;background:#fff;border-radius:38px;box-shadow:0 10px 0 #26213a22;padding:24px;transform:rotate(2deg)}}
.h{{display:flex;align-items:center;gap:16px;font-size:34px}}.av{{width:66px;height:66px;border-radius:50%;background:#bfe0ff url(data:image/webp;base64,{D}) 50% 24%/190%}}.h small{{font-size:24px;color:#7b7590;margin-left:auto}}
.p{{margin-top:18px;height:330px;border-radius:26px;background:#cfe6ff url(data:image/webp;base64,{R}) 50% 50%/auto 106% no-repeat}}
.b{{display:flex;align-items:center;gap:12px;margin-top:20px;font-size:32px}}.b svg{{width:48px}}.q{{margin-left:auto;background:#eeebf6;border-radius:99px;padding:12px 24px;font-size:28px}}
.d{{position:absolute;bottom:22px;height:292px}}</style>
<div class="fl"></div><div class="l">doory</div><h1>친구가 새 글을<br>올렸어요</h1>
<img class="d" style="left:54px" src="data:image/webp;base64,{D}"><img class="d" style="left:262px" src="data:image/webp;base64,{E}">
<div class="c"><div class="h"><span class="av"></span>내 친구<small>방금</small></div><div class="p"></div><div class="b">{HT}좋아요<span class="q">댓글 남기기</span></div></div>'''
async def m():
  async with async_playwright() as p:
    w=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=['--no-sandbox']); g=await w.new_page(viewport={'width':1200,'height':630}); await g.set_content('<meta charset=utf-8>'+H); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(2500); await g.screenshot(path='og-post-1.jpg',type='jpeg',quality=88); await w.close()
asyncio.run(m())
