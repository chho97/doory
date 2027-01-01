# 첫 화면 동네 그림 찍기(낮·밤) → poster-day.webp, poster-night.webp
import asyncio,os
from playwright.async_api import async_playwright
src=open('shot306.py').read(); exec(src[:src.index('async def main')])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS,proxy={"server":os.environ.get("HTTPS_PROXY","http://127.0.0.1:39215"),"bypass":"127.0.0.1"})
    for m in ('day','night'):
      c=await b.new_context(viewport={"width":393,"height":740},device_scale_factor=2,user_agent=UA,has_touch=True,is_mobile=True,ignore_https_errors=True); g=await c.new_page()
      await g.add_init_script("(()=>{const D=Date,O=%s*3600e3;const N=function(...a){return new.target?(a.length?new D(...a):new D(D.now()+O)):String(new D(D.now()+O))};N.prototype=D.prototype;N.now=()=>D.now()+O;N.parse=D.parse;N.UTC=D.UTC;window.Date=N})()"%os.environ.get('OFF','0'))
      await g.add_init_script("localStorage.setItem('doory.nightlock','%s')"%m)
      await g.route(lambda u:'town_homes' in u or 'gift_town' in u or 'wish_list' in u, lambda r:r.fulfill(status=200,json=[] if 'gift' not in r.request.url else {'on':False},headers={'access-control-allow-origin':'*'}))
      await g.goto(os.environ['DU']); await g.wait_for_selector('#who_fish',timeout=60000); await g.wait_for_timeout(11000)
      print(m, await g.evaluate("[Math.round(document.querySelector('#townCard').getBoundingClientRect().top),innerHeight,Object.keys(localStorage).join()]"))
      await g.add_style_tag(content=".top,#labels,#twLab,#twLab *,#twNy,.dock,#xmasBar,.toast,#toast{visibility:hidden!important}#townCard{visibility:hidden!important}"); await g.evaluate("(()=>{const T=__doory._town();T.scene.traverse(o=>{if(o.userData&&o.userData.body)o.visible=false});dispatchEvent(new Event('resize'))})()"); await g.wait_for_timeout(1500)
      await g.screenshot(path='/tmp/p%s_%s.png'%(os.environ.get('TAG',''),m)); await c.close()
    await b.close()
asyncio.run(main())
