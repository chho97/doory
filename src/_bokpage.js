import { hasBad } from './badwords.js';
import { THEMES } from './themes.js'; import { THEME_SKIN, THEME_HOUSE, THEME_WR, THEME_PET, THEME_EN } from './skin.js';
var $=function(i){return document.getElementById(i)},U=window.__U,K=window.__K,st=window.__st,B=window.__B,Q=new URLSearchParams(location.search),R=Q.get('to')||'',OPEN=Date.parse('2027-01-01T00:00:00+09:00'),HUNG='🧧 복주머니 · 1월 1일 0시에 열려요',C=['#ffd1dc','#e3d9ff','#c9f2dd'],P=[['#e0384f','#f0596c'],['#2f6fb0','#4c8fd6'],['#2e9a63','#4fbb83']],pick=0,name='',busy=false,L=[],page=0,own=false,fresh=0,seen={};
var ID=/^[0-9a-f]{8}-[0-9a-f-]{27}$/,ST=[[8014388,2826280,{hairStyle:'curtain',top:'duffle',bot:'jeans',shoes:'ugg',bag:'scarf'}],[15911375,7028784,{hairStyle:'silklong',top:'cardigan',bot:'longsk',botC:3,shoes:'mary',eyes:'big'}],[4874142,2826280,{hairStyle:'dandy',top:'varsity',bot:'cargo',botC:2,shoes:'high'}],[8246184,13208410,{hairStyle:'layer',top:'hood',bot:'jogger',botC:1,shoes:'chunky',hat:'headphone'}]];
var late=function(){return Date.now()>=OPEN},H=function(t){return{apikey:K,Authorization:'Bearer '+(t||K),'Content-Type':'application/json'}},esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})},ls=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};
function sess(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var s=JSON.parse(localStorage.getItem(k));if(s&&s.access_token&&s.user)return s}}}catch(e){}return null}
function keep(d){try{localStorage.setItem('sb-orhxhtiioobkvqvvmuoc-auth-token',JSON.stringify(d))}catch(e){}return d.access_token}
function hasRoom(){try{return !!localStorage.getItem('doory.myroom')}catch(e){return false}}
function auth(p,b){return fetch(U+'/auth/v1/'+p,{method:'POST',headers:H(),body:JSON.stringify(b)}).then(function(r){return r.json().then(function(d){return{s:r.status,d:d}})})}
function token(){var s=sess();if(s&&s.expires_at*1000>Date.now()+60000)return Promise.resolve(s.access_token);
  // 이미 계정이 있으면 새로 만들지 않고 이어 써요(새로 만들면 자기 방을 잃어요)
  var up=function(){return auth('signup',{data:{},gotrue_meta_security:{}}).then(function(r){if(!r.d||!r.d.access_token)throw 0;return keep(r.d)})};
  if(s)return auth('token?grant_type=refresh_token',{refresh_token:s.refresh_token}).then(function(r){if(r.d&&r.d.access_token)return keep(r.d);if(r.s>=400&&r.s<500&&!hasRoom()&&(s.user||{}).is_anonymous!==false)return up();throw 0});return up()}
function get(p,t){return fetch(U+'/rest/v1/'+p,{headers:H(t)}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function show(id){['bkL','bkF','bkD','bkO','bkM'].forEach(function(k){$(k).hidden=k!==id})}
function say(t){$('D').textContent=t}
function title(){$('bkT').textContent=name?name+'님의':'';$('bkT').hidden=!name}
function bag(n,x,y,l,i){var c=Math.max(0,C.indexOf(n.color)),w=Math.max(40,14+String(n.who).split('').reduce(function(a,q){return a+(q.charCodeAt(0)<128?6.4:11)},0)),op=late()&&n.body!==HUNG&&!seen[n.id];
  x=Math.max(w/2+4,Math.min(356-w/2,x));
  return '<g transform="translate('+x+' '+y+')"><g class="bg'+(n.id===fresh?' nw':'')+(op?' op':'')+'" style="animation-delay:-'+(i*.7)+'s"'+(late()?' data-n="'+n.id+'" role="button" tabindex="0" aria-label="'+esc(n.who)+'님의 복주머니 열기"':'')+'><path d="M0 0V'+(l+6)+'" stroke="#ffd34d" stroke-width="1.6"/><g transform="translate(-23 '+(l-6)+') scale(.46)"><path d="M22 40C4 60 4 112 50 112S96 60 78 40z" fill="'+P[c][0]+'"/><path d="M22 40c8 6 48 6 56 0-6-8-4-18 2-26-8 4-14 2-18-4-4 6-10 6-12 2-2 4-8 4-12-2-4 6-10 8-18 4 6 8 8 18 2 26z" fill="'+P[c][1]+'"/><path d="M20 40q30 12 60 0" stroke="#ffd34d" stroke-width="6" fill="none"/><circle cx="50" cy="78" r="19" fill="#ffd34d"/><text x="50" y="87" text-anchor="middle" font-size="25" font-weight="700" fill="#a3302f" font-family="serif">福</text></g><rect x="'+(-w/2)+'" y="'+(l+48)+'" width="'+w+'" height="17" rx="8.5" fill="'+(seen[n.id]?'#ffe9a8':'#fff')+'"/><text y="'+(l+60.4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#26213a" font-family="Apple SD Gothic Neo,Noto Sans KR,sans-serif">'+esc(n.who)+'</text></g></g>'}
function draw(l){return B.s+l.map(function(n,i){var s=B.p[i];return bag(n,s[0],s[1],s[2],i)}).join('')}
function tree(){var pg=Math.max(1,Math.ceil(L.length/9));page=Math.min(page,pg-1);$('bkV').innerHTML='<svg viewBox="0 0 360 450" role="img" aria-label="복주머니 '+L.length+'개가 걸린 나무">'+draw(L.slice(page*9,page*9+9))+'</svg>';
  $('bkN').textContent=L.length?'복주머니 '+L.length+'개':'';$('bkN').hidden=!L.length;$('bkP').hidden=pg<2;$('bkPn').textContent=(page+1)+' / '+pg;$('bkZ').hidden=!!L.length;$('bkZ').textContent=own?'링크를 보내면 여기에 걸려요':'첫 복주머니를 걸어 주세요';
  var u=$('bkU');u.hidden=false;if(late())u.textContent=L.length?'복주머니를 눌러서 열어 보세요':'새해 복 많이 받으세요!';else{var h=Math.ceil((OPEN-Date.now())/36e5);u.textContent=h>48?'열리기까지 '+Math.ceil(h/24)+'일':'열리기까지 '+h+'시간'}
  if(late())[].forEach.call($('bkV').querySelectorAll('[data-n]'),function(g){g.onclick=function(){read(g.dataset.n)};g.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();read(g.dataset.n)}}})}
function read(id){var n=L.filter(function(x){return String(x.id)===String(id)})[0];if(!n)return;seen[n.id]=1;ls('doory.bokSeen',JSON.stringify(Object.keys(seen).slice(-300)));$('bkRb').textContent=String(n.body).replace(/^🧧/,'').trim();$('bkRw').textContent=n.who+' 드림';$('bkR').hidden=false;$('bkRx').focus();tree();st('5 복주머니 열어 봄')}
$('bkRx').onclick=function(){$('bkR').hidden=true};$('bkR').onclick=function(e){if(e.target===$('bkR'))$('bkR').hidden=true};document.addEventListener('keydown',function(e){if(e.key==='Escape')$('bkR').hidden=true});
function load(){return get('notes?room=eq.'+R+'&body=like.'+encodeURIComponent('🧧')+'*&select=id,who,color,body&order=id.desc&limit=200').then(function(d){L=Array.isArray(d)?d:[];tree()})}
function start(){return (late()?fetch(U+'/rest/v1/rpc/bok_open',{method:'POST',headers:H(),body:'{}'}).catch(function(){}):Promise.resolve()).then(load)}
function mineView(){own=true;title();tree();$('bkIm').hidden=late();show('bkO');say(late()?'새해 복 많이 받으세요!':L.length?'복주머니가 '+L.length+'개 걸렸어요!':'내 나무가 생겼어요!');$('bkOh').textContent=late()?'친구들이 보낸 덕담이에요.':'링크를 받은 친구는 가입 없이 바로 걸 수 있어요.';$('bkSh').textContent=late()?'새해 인사 보내기':'친구에게 링크 보내기'}
function visitor(){own=false;title();st('2 복주머니 걸기 화면');if(late()){show('bkM');$('bkMh').textContent='복주머니가 모두 열렸어요. 내 방도 만들어 볼까요?';say('새해 복 많이 받으세요!')}else{show('bkF');say(name+'님이 복주머니를 기다려요!')}$('bkWho').value=ls('doory.cardName')||''}
function landing(){R='';name='';own=true;L=[];title();tree();$('bkU').hidden=true;$('bkZ').hidden=true;show('bkM');$('bkMh').textContent='이름만 적으면 내 나무와 링크가 바로 생겨요. 친구들이 덕담을 걸어 주고, 1월 1일 0시에 모두 열려요.';say('내 복주머니 나무를 만들어요!');$('bkNm').value=ls('doory.cardName')||'';st('2 복주머니 나무 만들기 화면')}
function bad(){landing();$('bkMh').textContent='그 방은 없어졌거나 링크가 잘못됐어요. 대신 내 나무를 만들어 볼까요?';say('앗, 방을 못 찾았어요')}
function go(){var s=sess();if(!R){if(s)return get('rooms?user_id=eq.'+s.user.id+'&select=name').then(function(d){if(d[0]){R=s.user.id;history.replaceState(null,'','?to='+R);go()}else landing()}).catch(landing);return landing()}
  if(!ID.test(R))return bad();
  get('rooms?user_id=eq.'+R+'&select=name').then(function(d){if(!d[0])return bad();name=String(d[0].name||'이웃').slice(0,12);return start().then(function(){s=sess();if(s&&s.user.id===R){mineView();st('2 복주머니 내 나무 봄')}else visitor()})}).catch(function(){show('bkL');$('bkL').innerHTML='연결이 잘 안 돼요. <button type="button" class="g" id="bkRe">다시 불러오기</button>';$('bkRe').onclick=function(){location.reload()};say('잠깐만요!')})}
try{JSON.parse(ls('doory.bokSeen')||'[]').forEach(function(k){seen[k]=1})}catch(e){}
[].forEach.call(document.querySelectorAll('[data-bk]'),function(b){b.onclick=function(){pick=+b.dataset.bk;[].forEach.call(document.querySelectorAll('[data-bk]'),function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})}});
[].forEach.call(document.querySelectorAll('[data-mg]'),function(b){b.onclick=function(){$('bkMsg').value=b.textContent;$('bkC').textContent=b.textContent.length+'/38'}});
$('bkMsg').oninput=function(){$('bkC').textContent=$('bkMsg').value.length+'/38'};
$('bkPv').onclick=function(){page=Math.max(0,page-1);tree()};$('bkNx').onclick=function(){page++;tree()};
function wait(b,t){busy=true;b.disabled=true;b.dataset.t=b.textContent;b.textContent=t}
function done(b){busy=false;b.disabled=false;if(b.dataset.t)b.textContent=b.dataset.t}
function err(id,m){$(id).textContent=m;$(id).hidden=false}
var clean=function(t,n){return String(t||'').replace(/https?:\S+/g,'').replace(/\s+/g,' ').trim().slice(0,n)};
$('bkGo').onclick=function(){if(busy)return;var b=$('bkGo'),w=clean($('bkWho').value,10),m=clean($('bkMsg').value,38);$('bkE').hidden=true;
  if(m.length<2){err('bkE','덕담을 한 줄 적어 주세요');return $('bkMsg').focus()}if(!w){err('bkE','누가 보내는지 이름을 적어 주세요');return $('bkWho').focus()}if(hasBad(w)||hasBad(m))return err('bkE','고운 말로 적어 주세요');
  wait(b,'거는 중…');ls('doory.cardName',w);
  token().then(function(t){return fetch(U+'/rest/v1/notes',{method:'POST',headers:Object.assign(H(t),{Prefer:'return=minimal'}),body:JSON.stringify({room:R,who:w,body:'🧧'+m,color:C[pick]})})}).then(function(r){if(r.ok)return;return r.json().catch(function(){return{}}).then(function(d){throw d})}).then(function(){st('3 복주머니 걸었음');done(b);$('bkMsg').value='';$('bkC').textContent='0/38';$('bkNm').value=w;page=0;
    var e=$('bkV');return load().catch(function(){L.unshift({id:-1,who:w,color:C[pick],body:HUNG});tree()}).then(function(){fresh=(L[0]||{}).id;tree();fresh=0;show('bkD');say('복주머니를 걸었어요!');e.scrollIntoView({block:'start',behavior:'smooth'});if(window.__p)window.__p();mk()})})
  .catch(function(d){done(b);st('x 복주머니 걸기 실패');var m=d&&d.message||'';err('bkE',/다섯/.test(m)?'한 방에 다섯 개까지 걸 수 있어요':/고운/.test(m)?'고운 말로 적어 주세요':d&&d.code==='42501'?'이 방은 친구만 글을 남길 수 있어요':'걸지 못했어요. 잠시 뒤 다시 눌러 주세요')})};
$('bkMore').onclick=function(){show('bkF');say('하나 더 걸어 볼까요?')};
// 걸고 난 친구가 그 자리에서 자기 나무를 만들어요(방이 이미 있으면 바로 자기 나무로)
function mk(){var s=sess();$('bkDn').textContent='나도 내 나무 만들기';if(s)get('rooms?user_id=eq.'+s.user.id+'&select=name').then(function(d){if(d[0]){$('bkDn').textContent='내 나무 보러 가기';$('bkDn').dataset.o=1}}).catch(function(){})}
$('bkDn').onclick=function(){if($('bkDn').dataset.o){location.href='bok.html';return}st('4 복주머니 건 뒤 내 나무 누름');show('bkM');say('내 나무도 만들어 봐요!');$('bkMh').textContent='이름만 적으면 내 나무와 링크가 바로 생겨요.';$('bkM').scrollIntoView({block:'center',behavior:'smooth'})};
$('bkMk').onclick=function(){if(busy)return;var b=$('bkMk'),n=clean($('bkNm').value,10);$('bkE2').hidden=true;if(!n){err('bkE2','이름을 한 글자 이상 적어 주세요');return $('bkNm').focus()}if(hasBad(n))return err('bkE2','고운 이름으로 적어 주세요');
  wait(b,'만드는 중…');var q=ST[Math.floor(Math.random()*ST.length)],me='',tk='',body;
  token().then(function(t){tk=t;me=sess().user.id;return get('rooms?user_id=eq.'+me+'&select=name',t)}).then(function(d){if(d[0])return;var tk0=Object.keys(THEMES),th=tk0[Math.floor(Math.random()*tk0.length)],p=THEMES[th];body={user_id:me,name:n,bio:'',tags:[],wall:p.wall,floor:p.floor,shirt:q[0],hair:q[1],photo_path:null,photo_day:null,bgm:'lofi',mood:'',items:p.items.concat([Object.assign({type:'_wear',x:0,z:0,r:0,big:1,area:p.area||0,curtain:p.curtain||'',glow:p.glow||'none',hs:THEME_SKIN[th]||'',wr:THEME_WR[th]||'tint',hm:THEME_HOUSE[th]||'basic',pet:THEME_PET[th]||'none',en:THEME_EN[th]||'party',et:'pop'},q[2])])};
    return fetch(U+'/rest/v1/rooms',{method:'POST',headers:Object.assign(H(tk),{Prefer:'return=minimal'}),body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw 0;st('6 방 만듦(복주머니)');ls('doory.terms1229','1');ls('doory.cardName',n);ls('doory.myroom',JSON.stringify({id:me,name:n,bio:'',tags:[],wall:body.wall,floor:body.floor,shirt:body.shirt,hair:body.hair,items:body.items,mood:'',bgm:'lofi',photoPath:null,photoDay:null,createdAt:Date.now()}))})}).then(function(){done(b);R=me;name=n;L=[];page=0;history.replaceState(null,'','?to='+R);return load().catch(tree).then(function(){mineView();$('bkV').scrollIntoView({block:'start',behavior:'smooth'});if(window.__p)window.__p()})}).catch(function(){done(b);st('x 복주머니 나무 만들기 실패');err('bkE2','만들지 못했어요. 잠시 뒤 다시 눌러 주세요')})};
var link=function(){return'https://chho97.github.io/doory/bok.html?to='+R},TX=function(){return late()?'새해 복 많이 받아! 내 복주머니 나무 구경 올래?':'내 나무에 복주머니 하나 걸어 줘! 덕담은 1월 1일에 열어 볼게'};
function tip(t){$('bkTi').textContent=t;$('bkTi').hidden=false}
function copy(t){try{return navigator.clipboard.writeText(t).then(function(){return true},function(){return old(t)})}catch(e){return Promise.resolve(old(t))}}
function old(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var r=false;try{r=document.execCommand('copy')}catch(e){}a.remove();return r}
$('bkSh').onclick=function(){st('3 복주머니 링크 보내기');if(navigator.share)navigator.share({text:TX(),url:link()}).catch(function(e){if(!e||e.name!=='AbortError')cp()});else cp()};
function cp(){return copy(link()).then(function(k){tip(k?'링크를 복사했어요. 친구에게 붙여 보내세요.':link())})}
$('bkCp').onclick=function(){st('3 복주머니 링크 복사');cp()};
// 인스타 스토리에 올릴 그림(1080×1920)
$('bkIm').onclick=function(){if(busy)return;var b=$('bkIm');wait(b,'그리는 중…');st('3 복주머니 스토리 그림');var i=new Image(),s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 450" width="1080" height="1350">'+draw(L.slice(0,9))+'</svg>';
  i.onerror=function(){done(b);tip('그림을 만들지 못했어요')};i.onload=function(){var f=function(){var c=document.createElement('canvas');c.width=1080;c.height=1920;var g=c.getContext('2d');g.fillStyle='#1d2752';g.fillRect(0,0,1080,1920);g.drawImage(i,0,490,1080,1350);g.fillStyle='#dbe4fb';g.fillRect(0,1838,1080,82);g.fillStyle='rgba(255,255,255,.7)';for(var q=0,z=7;q<46;q++){z=z*48271%2147483647;var X=z%1080;z=z*48271%2147483647;g.beginPath();g.arc(X,z%480,1.4+z%3,0,7);g.fill()}
      g.textAlign='center';g.fillStyle='#ffd98a';g.font='700 52px sans-serif';g.fillText(name+'님의 나무에',540,210);g.fillStyle='#fff';g.font='400 104px J, sans-serif';g.fillText('복주머니 걸어 줘!',540,340);
      g.fillStyle='#fff';g.beginPath();g.roundRect(230,408,620,84,42);g.fill();g.fillStyle='#26213a';g.font='700 40px sans-serif';g.fillText('덕담은 1월 1일 0시에 열려요',540,464);g.font='700 38px sans-serif';g.fillText('doory  ·  가입 없이 바로 걸 수 있어요',540,1868);
      c.toBlob(function(x){done(b);var F=new File([x],'doory-bok.png',{type:'image/png'}),end=function(k){tip('스토리에 그림을 올리고, 스티커 → 링크에 주소를 붙여 넣으세요.'+(k?' 주소는 복사해 뒀어요.':''))};
        copy(link()).then(function(k){if(navigator.canShare&&navigator.canShare({files:[F]}))navigator.share({files:[F]}).then(function(){end(k)},function(e){if(e&&e.name==='AbortError')end(k);else dl(x,k)});else dl(x,k)});function dl(x,k){var a=document.createElement('a');a.href=URL.createObjectURL(x);a.download='doory-bok.png';a.click();end(k)}},'image/png')};
    if(document.fonts&&document.fonts.load)document.fonts.load('104px J','복주머니걸어줘').then(f,f);else f()};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)};
$('bkHm').onclick=function(){st('4 복주머니에서 내 방으로');location.href='./'};
setInterval(function(){if(!document.hidden&&own&&R&&$('bkR').hidden){var n=L.length;load().then(function(){if(L.length>n){mineView();if(window.__p)window.__p()}}).catch(function(){})}},25000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&own&&R)load().then(mineView).catch(function(){})});
document.querySelector('h1').before($('bkT'));go();
