# 테마 그림 다시 뽑기(스킨·집 모양·벽까지) → furn.themes8.webp
import asyncio,os,io,base64
from PIL import Image
s=open('shot416.py').read(); i=s.index("    b=await p.chromium"); H=s[:i]
o='''    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=ARGS,proxy={"server":os.environ.get("HTTPS_PROXY","http://127.0.0.1:39215"),"bypass":"127.0.0.1"}); er=[]
    c=await b.new_context(viewport={"width":393,"height":760},user_agent=UA,has_touch=True,is_mobile=True,reduced_motion="reduce",ignore_https_errors=True,service_workers="block"); A=await c.new_page(); A.on('pageerror',lambda e:er.append(str(e)[:200]))
    await A.add_init_script("localStorage.setItem('doory.nightlock','day');localStorage.setItem('doory.inappN','3')")
    W=A.wait_for_timeout
    await A.goto(os.environ['DU']); await A.wait_for_selector('#who_fish',timeout=60000); await W(3000); await A.evaluate("document.querySelector('#who_fish').click()"); await W(1500); await A.evaluate("document.querySelector('#twMk')?.click()"); await W(2500); await A.evaluate("document.querySelector('#obNext')?.click()") if not await A.evaluate("!!document.querySelector('#obName')") else None; await W(3500); await A.fill('#obName','도리'); await A.dispatch_event('#obName','input'); await A.evaluate("document.querySelector('#obNext').click()"); await W(9000)
    KS=os.environ.get('KS','').split(',') if os.environ.get('KS') else None; keys=[k for k in await A.evaluate("Object.keys(__doory.PRESETS)") if k]+['']; keys=KS or keys; out=Image.new('RGB',(168*len(keys),132),'white')
    for n,k in enumerate(keys):
      u=await A.evaluate("""async(k)=>{const D=__doory,P=D.PRESETS[k],m=D.state.me,w={type:'_wear',...D._fx(k),x:0,z:0,r:0,big:1,fs:D.LVL._fs[k]||"",hs:D.TS[k]||'cloudy',hm:D.TH[k]||'basic',wr:D.TW[k]||'tint'};if(P){m.wall=P.wall;m.floor=P.floor;Object.assign(w,{curtain:P.curtain||'',area:P.area||0,glow:P.glow||'none'});m.items=[...P.items.map(x=>({...x})),w]}else{m.wall='sky';m.floor='wood';m.items=[...D.starter(),w]}const bl=await D.shootLook();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(bl)})}""",k)
      im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((168,168),Image.LANCZOS).crop((0,20,168,152)); out.paste(im,(168*n,0)); Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').save('/tmp/th_%s.png'%k)
    out.save('/tmp/themes.new.png'); (KS is None) and out.save('furn.themes10.webp',quality=86,method=6); o2=Image.new('RGB',(168*15,264)); o2.paste(out.crop((0,0,168*15,132)),(0,0)); o2.paste(out.crop((168*15,0,168*30,132)),(0,132)); o2.save('/tmp/T.jpg'); print(len(keys),er); await b.close()
asyncio.run(main())
'''
exec(H+o)
