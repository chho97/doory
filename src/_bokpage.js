import { hasBad } from './badwords.js';
var $=function(i){return document.getElementById(i)},U=window.__U,K=window.__K,st=window.__st,Q=new URLSearchParams(location.search),R=Q.get('to')||'',OPEN=Date.parse('2027-01-01T00:00:00+09:00'),late=Date.now()>=OPEN,C=['#ffd1dc','#e3d9ff','#c9f2dd'],pick=0,name='',busy=false;
var H=function(t){return{apikey:K,Authorization:'Bearer '+(t||K),'Content-Type':'application/json'}};
function sess(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var s=JSON.parse(localStorage.getItem(k));if(s&&s.access_token&&s.user)return s}}}catch(e){}return null}
function show(id){['bkL','bkF','bkD','bkX','bkO'].forEach(function(k){$(k).hidden=k!==id})}
function cnt(){fetch(U+'/rest/v1/notes?room=eq.'+R+'&body=like.'+encodeURIComponent('🧧')+'*&select=id&limit=200',{headers:H()}).then(function(r){return r.json()}).then(function(d){var n=Array.isArray(d)?d.length:0;[].forEach.call(document.querySelectorAll('.bkN'),function(e){e.textContent=n?'지금까지 복주머니 '+n+'개가 걸렸어요':'첫 복주머니를 걸어 주세요'})}).catch(function(){})}
function bad(){show('bkX');$('D').textContent='앗, 방을 못 찾았어요'}
if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(R))bad();
else fetch(U+'/rest/v1/rooms?user_id=eq.'+R+'&select=name',{headers:H()}).then(function(r){return r.json()}).then(function(d){if(!d||!d[0])return bad();name=String(d[0].name||'이웃').slice(0,12);var s=sess(),own=s&&s.user.id===R;
  [].forEach.call(document.querySelectorAll('.bkW'),function(e){e.textContent=name});cnt();
  if(own){show('bkO');$('D').textContent='내 복주머니 링크예요!';st('2 복주머니 내 링크 열어 봄');return}
  $('D').textContent=name+'님이 복주머니를 기다려요!';document.querySelector('h1').textContent=name+'님 방에 복주머니 걸기';show('bkF');st('2 복주머니 걸기 화면');try{$('bkWho').value=localStorage.getItem('doory.cardName')||''}catch(e){}}).catch(bad);
[].forEach.call(document.querySelectorAll('[data-bk]'),function(b){b.onclick=function(){pick=+b.dataset.bk;[].forEach.call(document.querySelectorAll('[data-bk]'),function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})}});
$('bkMsg').oninput=function(){$('bkC').textContent=$('bkMsg').value.length+'/38'};
function err(m){$('bkE').textContent=m;$('bkE').hidden=false;busy=false;$('bkGo').disabled=false;$('bkGo').textContent='복주머니 걸기'}
function keep(d){try{localStorage.setItem('sb-orhxhtiioobkvqvvmuoc-auth-token',JSON.stringify(d))}catch(e){}return d.access_token}
function hasRoom(){try{return !!localStorage.getItem('doory.myroom')}catch(e){return false}}
function auth(p,b){return fetch(U+'/auth/v1/'+p,{method:'POST',headers:H(),body:JSON.stringify(b)}).then(function(r){return r.json().then(function(d){return{s:r.status,d:d}})})}
function token(){var s=sess();if(s&&s.expires_at*1000>Date.now()+60000)return Promise.resolve(s.access_token);
  // 이미 계정이 있으면 새로 만들지 않고 이어 써요(새로 만들면 자기 방을 잃어요)
  var up=function(){return auth('signup',{data:{},gotrue_meta_security:{}}).then(function(r){if(!r.d||!r.d.access_token)throw 0;return keep(r.d)})};
  if(s)return auth('token?grant_type=refresh_token',{refresh_token:s.refresh_token}).then(function(r){if(r.d&&r.d.access_token)return keep(r.d);if(r.s>=400&&r.s<500&&!hasRoom()&&(s.user||{}).is_anonymous!==false)return up();throw 0});return up()}
$('bkGo').onclick=function(){if(busy)return;var w=$('bkWho').value.replace(/\s+/g,' ').trim().slice(0,10),m=$('bkMsg').value.replace(/https?:\S+/g,'').replace(/\s+/g,' ').trim().slice(0,38);$('bkE').hidden=true;
  if(!w)return err('누가 보내는지 이름을 적어 주세요');if(m.length<2)return err('덕담을 한 줄 적어 주세요');if(hasBad(w)||hasBad(m))return err('고운 말로 적어 주세요');
  busy=true;$('bkGo').disabled=true;$('bkGo').textContent='거는 중…';try{localStorage.setItem('doory.cardName',w)}catch(e){}
  token().then(function(t){return fetch(U+'/rest/v1/notes',{method:'POST',headers:Object.assign(H(t),{Prefer:'return=minimal'}),body:JSON.stringify({room:R,who:w,body:'🧧'+m,color:C[pick]})})}).then(function(r){if(!r.ok)throw 0;st('3 복주머니 걸었음');show('bkD');$('D').textContent='복주머니를 걸었어요!';if(window.__p)window.__p();cnt();busy=false;$('bkGo').disabled=false;$('bkGo').textContent='복주머니 걸기';$('bkMsg').value='';$('bkC').textContent='0/38'}).catch(function(){st('x 복주머니 걸기 실패');err('걸지 못했어요. 잠시 뒤 다시 눌러 주세요')})};
$('bkMore').onclick=function(){show('bkF');$('D').textContent=name+'님이 복주머니를 기다려요!'};
function mine(){st('4 복주머니 건 뒤 내 방 만들기');try{sessionStorage.setItem('doory.want','twMk')}catch(e){}location.href='./?r=bok'}
$('bkMine').onclick=mine;if($('bkMine2'))$('bkMine2').onclick=mine;
$('bkSh').onclick=function(){var u='https://chho97.github.io/doory/bok.html?to='+R,t='내 방에 복주머니 하나 걸어 줘! 덕담은 1월 1일에 열어 볼게';st('3 복주머니 링크 보내기');if(navigator.share)navigator.share({text:t,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(t+' '+u).then(function(){$('bkSh').textContent='링크를 복사했어요'})};
