import asyncio, os
from playwright.async_api import async_playwright
ARGS=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS,proxy={"server":os.environ.get("HTTPS_PROXY","http://127.0.0.1:39215")})
    g=await (await b.new_context(viewport={"width":390,"height":700},user_agent=UA,has_touch=True,is_mobile=True,ignore_https_errors=True)).new_page(); errs=[]; g.on("pageerror",lambda e: errs.append(str(e)))
    import time; t=time.time(); await g.goto("https://chho97.github.io/doory/"); await g.wait_for_selector("#whSk",timeout=30000); print('첫 화면',round(time.time()-t,1),'초')
    await g.wait_for_timeout(5000); await g.screenshot(path="/tmp/l0.png"); pass
    await g.click("#whSk"); await g.wait_for_timeout(1500); await g.click("#gtNo"); await g.wait_for_timeout(900); await g.click("#twMk"); await g.wait_for_timeout(2500); await g.click("#obNext"); await g.wait_for_timeout(1200); await g.fill("#obName","테스트실사용"); await g.dispatch_event("#obName","input"); await g.click("#obNext"); await g.wait_for_timeout(7000); await g.screenshot(path="/tmp/l2.png")
    await g.evaluate("(()=>{const b=document.getElementById('tdOff');if(b)__doory.closeSheet?__doory.closeSheet():document.getElementById('sheet').classList.remove('open')})()"); await g.wait_for_timeout(600); await g.click(".tabs [data-go=me]"); await g.wait_for_timeout(3000); await g.screenshot(path="/tmp/l3.png")
    await g.reload(); await g.wait_for_timeout(7000); print('새로고침 뒤 내 방:',await g.evaluate("document.querySelector('#card h1').innerText.split('\\n')[0]"),'errors',errs); print('시험 방 지움:',await g.evaluate("(async()=>{try{await __doory.store.deleteAccount();return true}catch(e){return String(e.message)}})()")); await b.close()
asyncio.run(main())
