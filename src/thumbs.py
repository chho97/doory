"""가구 그림 시트 만들기: python3 thumbs.py (새 가구를 넣으면 다시 돌릴 것) → furn.webp, furn.css"""
import asyncio,base64,io,math
from PIL import Image
from playwright.async_api import async_playwright
ARGS=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS); pg=await b.new_page()
    await pg.goto("file:///home/claude/doory3d/index.html"); await pg.wait_for_timeout(3000); d=await pg.evaluate("({...window.__doory.shootThumbs(160),...window.__doory.shootWear(160)})"); await b.close()
  C=8; S=120; R=math.ceil(len(d)/C); im=Image.new('RGBA',(C*S,R*S)); css=[]
  for i,(k,v) in enumerate(d.items()):
    t=Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA').resize((S,S),Image.LANCZOS); x,y=i%C,i//C; im.paste(t,(x*S,y*S)); css.append(f".sw-{k}{{background-position:{x/(C-1)*100:.3f}% {y/max(1,R-1)*100:.3f}%}}")
  im.save('furn.webp',quality=86,method=6); im.save('/tmp/furn.png')
  open('furn.css','w').write(f'.sw[class*="sw-"]{{background-image:url(FURN);background-size:{C*100}% {R*100}%;background-color:transparent;border:0;border-radius:0}}'+''.join(css)); print(len(d),C,R)
asyncio.run(main())
