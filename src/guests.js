// Day 259: 오늘의 손님 — 이웃이 없는 날에도 하루 한 명씩 찾아오는 도어리 손님 12명. 말을 나누면 손님 수첩에 도장이 찍혀요(진짜 이웃이 아니라는 걸 늘 적어 둠)
let C = null, mesh = null, tag = null, hs = null, key = '', hi = 0, last = -9; const $ = (id) => document.getElementById(id);
export const initGuests = (c) => { C = c; };
const G = {
  dori: ['도리', 0xffc2d1, 0x6b4030, { hairStyle: 'twin', top: 'hood', bot: 'jeans', shoes: 'high', hat: 'sheep', hold: 'gift' }, '이 방의 첫 손님은 저예요! 집들이 선물을 고르는 중인데, 어떤 게 좋아요?', [['초록초록한 거요', '초록이라… 딱 떠오르는 게 있어요! 내일 가져올게요.'], ['깜짝 선물이요', '비밀 지킬게요. 저 입 무거워요! 내일 봐요.']]],
  santa: ['산타 배달부', 0xcf2f3a, 0xf1ece2, { top: 'santa', hat: 'santa', bag: 'sack', hold: 'gift', shoes: 'boots', eyes: 'smile' }, '이 집은 굴뚝이 없어서 문으로 들어왔어요. 혹시 쿠키 있나요?', [['쿠키 드세요', '냠냠… 착한 어른 명단에 올려 둘게요!'], ['우유도 있어요', '세상에, 우유까지! 순록들한테 자랑해야지.']]],
  fish: ['붕어빵 사장님', 0xe8604a, 0x3b2a24, { top: 'apron', bot: 'jeans', shoes: 'chunky', hat: 'taiyaki', hold: 'bread' }, '팥이랑 슈크림이 딱 하나씩 남았어요. 뭐 드릴까요?', [['팥이요', '역시! 붕어빵은 팥이죠. 꼬리까지 꽉 찼어요.'], ['슈크림이요', '슈크림파 반가워요. 뜨거우니까 호호 불어서!']]],
  mush: ['버섯 우체부', 0xffcf3f, 0x6b4a2f, { top: 'raincoat', bot: 'shorts', botC: 1, sock: 'knee', shoes: 'boots', hat: 'mushroom', bag: 'cross', hairStyle: 'twin' }, '편지를 잃어버렸어요… 아, 모자 속에 있었네! 읽어 드릴까요?', [['읽어 주세요', '“오늘도 수고했어요.” 보낸 사람 이름이 번져서 안 보여요.'], ['제가 읽을게요', '여기요! 봉투에서 비 냄새가 나죠?']]],
  astro: ['길 잃은 우주인', 0xff8a4c, 0x2e2838, { top: 'space', bot: 'jogger', botC: 3, shoes: 'boots', hat: 'helmet' }, '여기가 달인가요? 바닥이 너무 포근한데요.', [['여긴 제 방이에요', '달보다 좋네요. 조금만 쉬었다 가도 될까요?'], ['네, 달이에요', '역시! 토끼는 어디 있죠? …농담이죠?']]],
  photo: ['사진관 단골', 0xffc2d1, 0x8a4f33, { top: 'knit', bot: 'check', botC: 5, sock: 'knee', shoes: 'mary', hat: 'pudding', hold: 'strip', hairStyle: 'long' }, '방이 예뻐서 찍고 싶어졌어요. 하나, 둘… 준비됐어요?', [['브이!', '찰칵! 눈 감은 것도 귀여워요.'], ['잠깐만요, 머리 좀', '천천히 해요. 오늘은 필름이 넉넉해요.']]],
  fairy: ['숲속 요정', 0xbfe3a8, 0xc98b4a, { top: 'dress', shoes: 'mary', hat: 'wreath', bag: 'fairy', hold: 'wand', hairStyle: 'wave' }, '소원 하나만 말해 봐요. 작은 걸로요, 오늘은 요술봉이 졸려요.', [['잠 푹 자고 싶어요', '휘리릭! 오늘 밤 베개가 구름이 될 거예요.'], ['맛있는 거 먹고 싶어요', '휘리릭! 냉장고를 한번 열어 봐요. 혹시 모르잖아요.']]],
  chef: ['요리사 콩이', 0xffffff, 0x3a2a24, { top: 'apron', bot: 'pants', botC: 1, shoes: 'loafer', hat: 'chef', eyes: 'dot', mouth: 'open' }, '새로운 볶음밥을 만들었어요. 비밀 재료가 뭔지 맞혀 볼래요?', [['김치?', '땡! 하지만 그것도 맛있겠다. 적어 둘게요.'], ['마음…?', '정답! …사실은 참기름이에요.']]],
  grad: ['갓 졸업한 이웃', 0x3a4270, 0x2e2838, { top: 'coat', bot: 'pants', botC: 1, shoes: 'loafer', hat: 'grad', hold: 'bouquet' }, '드디어 끝났어요! 그런데 이제 뭐 하죠?', [['일단 쉬어요', '맞아요. 오늘은 아무 계획도 안 세울래요.'], ['축하해요!', '고마워요. 꽃 한 송이 두고 갈게요.']]],
  band: ['골목 연주자', 0x4a5f9e, 0x4a3426, { top: 'varsity', bot: 'cargo', botC: 2, shoes: 'high', hold: 'uke', hat: 'bandana', hairStyle: 'shaggy' }, '새 노래인데 제목을 못 정했어요. 하나만 지어 줄래요?', [['문 앞의 노래', '좋다… 첫 줄이 벌써 떠올랐어요.'], ['배고픈 저녁', '하하, 후렴은 “라면 끓는 소리”로 할게요.']]],
  sleepy: ['잠옷 이웃', 0x9fc4f0, 0x6b4a2f, { top: 'pajama', bot: 'wide', botC: 3, shoes: 'slipper', hat: 'bearhood', hold: 'teddy', eyes: 'sleepy' }, '흐아암… 우리 집인 줄 알고 들어왔어요. 침대가 똑같이 생겨서.', [['더 자고 가요', '그럼 딱 십 분만… 쿨.'], ['문은 저쪽이에요', '아 맞다. 잘 자요, 아니 좋은 하루요!']]],
  seonbi: ['갓 쓴 선비', 0x7fa8b8, 0x2b2028, { top: 'coat', bot: 'wide', botC: 3, hat: 'gat', shoes: 'loafer', eyes: 'dot', mouth: 'calm' }, '허허, 과거 보러 가는 길에 잠시 들렀소. 물 한 잔 얻을 수 있겠소?', [['버들잎 띄워 드릴게요', '급히 마시지 말라는 뜻이로군. 마음이 고맙소.'], ['커피는 어때요?', '이 검은 물은… 정신이 번쩍 드오!']]],
  bunny: ['달토끼', 0xffffff, 0xf1ece2, { top: 'turtle', bot: 'skirt', botC: 7, shoes: 'ugg', hat: 'bunny', hold: 'cotton', hairStyle: 'bob' }, '달에서 떡 찧다가 쉬러 나왔어요. 지구 간식은 뭐가 맛있어요?', [['떡볶이요', '떡을… 빨갛게요?! 당장 달에 전할게요.'], ['귤이요', '작은 달처럼 생겼네요. 까먹는 재미가 있어요.']]],
  kite: ['연 만드는 할아버지', 0x3f74c9, 0xf1ece2, { top: 'durumagi', bot: 'pants', botC: 3, shoes: 'boots', hat: 'bokgeon', hold: 'kite', eyes: 'smile' }, '바람이 참 좋구나. 연 꼬리에 소원 하나 적어 주련?', [['건강하게 해 주세요', '그래, 그게 제일이지. 저 위까지 띄워 주마.'], ['재밌는 일 생기게요', '허허, 연날리기부터 해 보자. 벌써 재밌지?']]],
  sheep: ['양띠 꼬마', 0xffd34d, 0x2b2028, { top: 'saekdong', bot: 'skirt', botC: 6, shoes: 'mary', hat: 'sheep', hold: 'envelope', hairStyle: 'twin' }, '저 새해 주인공이에요! 2027년은 양띠 해거든요. 세배할까요?', [['세배 받을게요', '새해 복 많이 받으세요! …손은 왜 내밀고 있냐면요, 그냥요.'], ['같이 해요', '하나, 둘, 셋! 아야, 머리 부딪쳤다. 헤헤.']]] };
// Day 330: 말을 나눈 손님은 다음 날 문 앞에 상자를 두고 가요 — [가구, 첫 번째 대답을 골랐을 때 편지, 두 번째 대답을 골랐을 때 편지]
const L = {
  dori: ['plantshelf', '초록초록한 걸로 골랐어요. 물은 가끔, 말은 자주 걸어 주세요.', '짠! 깜짝 선물은 화분 선반이에요. 어제 말할 뻔해서 혼났어요.'],
  santa: ['snowglobe', '쿠키 부스러기까지 잘 먹었어요. 눈 오는 마을을 통에 담아 두고 가요.', '우유 덕분에 순록들이 날아다녀요. 눈 오는 마을을 통에 담아 두고 가요.'],
  fish: ['snackcart', '팥파 손님께. 가게를 하나 더 냈는데, 이 방에 두면 딱이겠더라고요.', '슈크림파 손님께. 가게를 하나 더 냈는데, 이 방에 두면 딱이겠더라고요.'],
  mush: ['phonebooth', '어제 그 편지, 보낸 사람을 찾았어요. 저였어요! 다음엔 여기서 전화할게요.', '읽어 줘서 고마워요. 다음엔 편지 말고 전화로 할게요. 여기서요.'],
  astro: ['moonlamp', '좋은 방이었어요. 진짜 달을 찾아서 작은 조각 하나 보내요.', '속은 건 아니에요. 진짜 달을 찾아서 작은 조각 하나 보내요.'],
  photo: ['photos', '브이 하신 거, 정말 잘 나왔어요. 줄에 걸어서 드려요.', '기다린 보람이 있었어요. 머리가 완벽해요. 줄에 걸어서 드려요.'],
  fairy: ['dream', '푹 잤어요? 혹시 몰라서 나쁜 꿈 걸러 주는 걸 걸어 두고 가요.', '맛있는 거 먹었어요? 이번엔 맛있는 꿈만 걸러 주는 걸 두고 가요.'],
  chef: ['sink', '김치 넣어 봤더니 훨씬 맛있어요! 고마워서 꼬마 주방 하나 보내요.', '마음이 부족해서 참기름을 더 넣었어요. 꼬마 주방 하나 보내요.'],
  grad: ['flowercart', '하루 푹 쉬고 나니 꽃집을 하고 싶어졌어요. 첫 수레는 여기 둘게요.', '받은 축하가 너무 많아서 꽃이 한 수레예요. 나눠 드릴게요.'],
  band: ['boombox', '‘문 앞의 노래’ 완성했어요. 여기에 녹음해 뒀으니 틀어 봐요.', '‘배고픈 저녁’ 완성했어요. 라면 끓는 소리도 진짜로 넣었어요.'],
  sleepy: ['hammock', '십 분이 두 시간이 됐어요. 미안해서 제 두 번째 침대를 두고 가요.', '집에 잘 왔어요. 이번엔 진짜로요. 낮잠용 침대 하나 두고 가요.'],
  seonbi: ['soban', '버들잎 덕에 천천히 마셨소. 과거는 떨어졌으나 다과상은 붙었소.', '그 검은 물 덕에 밤을 새웠소. 답례로 다과상을 놓고 가오.'],
  bunny: ['kotatsu', '떡볶이 소식에 달이 뒤집혔어요. 추울 때 드시라고 이불상을 보내요.', '귤을 달에 심었어요! 첫 수확이에요. 이불상째로 보내요.'],
  kite: ['lantern', '건강하라는 소원, 제일 높이 띄웠단다. 밤길도 환하라고 등을 두고 간다.', '재밌는 일은 불 켜진 집에 찾아오는 법이지. 등을 하나 두고 간다.'],
  sheep: ['pouch', '세뱃돈은 없었지만 재밌었어요! 대신 복을 꽉 채워서 두고 가요.', '이마는 괜찮아요? 저는 혹이 났어요. 대신 복을 꽉 채워서 두고 가요.'] };
// Day 343: 손님마다 좋아하는 동작이 하나씩 — [동작, 힌트, 맞혔을 때 한마디]
const F = {
  dori: ['five', '첫 방 기념으로 손바닥 한번 마주쳐요', '짝! 이제 우리 친구예요.'],
  santa: ['five', '선물 배달 끝! 손뼉 한번 마주치고 싶어요', '짝! 올해 배달 끝!'],
  fish: ['wow', '이 붕어빵 크기 좀 보라니까요', '놀랐죠? 꼬리까지 팥이에요!'],
  mush: ['cry', '슬픈 편지엔 같이 울어 줄 사람이 필요해요', '같이 울어 줘서 고마워요.'],
  astro: ['jump', '달에서는 다들 이렇게 다녀요. 폴짝', '와, 달에서처럼 뛰네요!'],
  photo: ['laugh', '사진은 이 표정이 제일 잘 나와요', '그 얼굴이에요! 찰칵.'],
  fairy: ['heart', '요술 가루는 사랑을 먹고 반짝여요', '반짝! 가루가 다시 차올랐어요.'],
  chef: ['love', '제 볶음밥을 본 사람은 다 이 얼굴이 돼요', '그 눈빛, 두 그릇 드릴게요.'],
  grad: ['lie', '졸업했더니 딱 이렇게 있고 싶어요', '아… 이거예요. 아무것도 안 하기.'],
  band: ['dance', '음악만 나오면 몸이 먼저 움직여요', '좋아요! 박자 타는 거 봐!'],
  sleepy: ['lie', '흐아암… 바닥도 폭신해 보이는데', '같이 누우니까 좋다… 쿨.'],
  seonbi: ['sit', '글공부는 바른 자세가 먼저라오', '허허, 앉은 태가 곱구려.'],
  bunny: ['jump', '떡방아는 박자에 맞춰 폴짝!', '쿵덕! 우리 박자가 맞아요.'],
  kite: ['wow', '저 높이 뜬 연을 보면 다들 입이 벌어지지', '허허, 높지? 더 풀어 주마.'],
  sheep: ['hi', '세배도 시작은 이거부터래요', '안녕하세요! 새해 복 많이요!'] };
const K = Object.keys(G), book = () => { const v = (C.wear() || {}).vg; return { k: v && Array.isArray(v.k) ? v.k.filter((x) => G[x]) : [], d: (v && v.d) || '', f: v && Array.isArray(v.f) ? v.f.filter((x) => F[x]) : [], b: v && Array.isArray(v.b) ? v.b.filter((x) => Array.isArray(x) && L[x[0]] && typeof x[2] === 'string') : [] }; };
const box = () => book().b.find((x) => x[2] < C.today()) || null; let bx = null, bt = null, bh = null, said = false;
// 하루 한 명: 성탄에는 산타, 다른 날은 아직 못 만난 손님부터
function today() { const d = C.today(), b = book(), md = d.slice(5); if (C.born() === d && b.d !== d && !b.k.includes('dori')) return 'dori'; if (md === '12-24' || md === '12-25') return 'santa'; if (md === '01-01') return 'sheep'; const ny = md >= '12-27' || md < '03-01'; if (ny && (md >= '12-27' || md <= '01-10') && b.d !== d) { if (!b.k.includes('kite')) return 'kite'; if (!b.k.includes('sheep')) return 'sheep'; } const n = Math.floor(Date.parse(d) / 864e5), left = K.filter((x) => x !== 'santa' && (ny || (x !== 'kite' && x !== 'sheep')) && (!b.k.includes(x) || (b.d === d && b.k[b.k.length - 1] === x))), L = left.length ? left : K.filter((x) => x !== 'santa' && (ny || (x !== 'kite' && x !== 'sheep'))); if (b.d === d && b.k.length) return b.k[b.k.length - 1]; return L[(n * 7) % L.length]; }
const met = () => book().d === C.today();
function spot() { const L = C.items().filter((q) => q.type && q.type[0] !== '_'), o = C.owner(), P = []; for (let x = -1; x <= 7; x += 0.8) for (let z = -1; z <= 7; z += 0.8) P.push([x, z]); let best = [3.4, 3.4], bs = -1; for (const [x, z] of P) { let m = 9; for (const q of L) m = Math.min(m, Math.hypot(q.x - x, q.z - z) - (/rug/.test(q.type) ? -2 : ['sofa', 'bed', 'tent', 'piano', 'drum', 'kotatsu'].includes(q.type) ? 1 : 0.3)); const d = Math.hypot(o.position.x - x, o.position.z - z); m = Math.min(m, d - 0.9) - Math.abs(d - 2.6) * 0.2 - Math.abs(x + z - o.position.x - o.position.z) * 0.22; if (m > bs) { bs = m; best = [x, z]; } } return best; }
function drop() { if (mesh && mesh.parent) mesh.parent.remove(mesh); mesh = null; if (tag) tag.remove(); tag = null; hs = null; dropBox(); }
function dropBox() { if (bx && bx.parent) bx.parent.remove(bx); bx = null; if (bt) bt.remove(); bt = null; bh = null; }
function drawBox() { const q = box(); if (!q) { if (bx) dropBox(); return; } if (bx && bx.parent === C.group() && C.hasLabel(bh)) return; dropBox(); bx = C.gift(); const [dx, dz] = C.door(), I = C.items().filter((o) => o.type && o.type[0] !== '_'); let best = [dx, dz + 1.4], s = -9; const o0 = C.owner(), far = (m, x, z, w) => (m ? Math.max(0, w - Math.abs(x - z - m.position.x + m.position.z)) : 0); for (let x = dx - 3; x <= dx + 3; x += 0.4) for (let z = dz + 1; z <= dz + 5; z += 0.4) { let m = 2; for (const o of I) m = Math.min(m, Math.hypot(o.x - x, o.z - z) - (/rug/.test(o.type) ? -2 : 0.6)); m -= Math.hypot(x - dx, z - dz) * 0.15 + far(mesh, x, z, 3.4) * 0.8 + far(o0, x, z, 2) * 0.8; if (m > s) { s = m; best = [x, z]; } } bx.position.set(best[0], 0, best[1]); bx.scale.setScalar(0.8); C.group().add(bx); bt = document.createElement('div'); bt.className = 'nameTag vg'; bt.textContent = '선물'; bh = C.label(bt, bx, 0.95); C.shadow(); if (!said) { said = true; setTimeout(() => { const n = box(); if (n && C.show()) C.toast(`${G[n[0]][0]}님이 상자를 두고 갔어요`, { label: '열어 보기', keep: true, run: openBox }); }, 7500); } }
function openBox() { const q = box(); if (!q) return; const g = G[q[0]], l = L[q[0]]; C.jingle('bells'); C.sheet(`${g[0]}의 편지`, '지난번에 말을 나눈 손님이 두고 갔어요.', `<div class="vbS on">${art(q[0], 'big')}<span class="sw sw-${l[0]}"></span></div><p class="vgS lt">${l[1 + (q[1] ? 1 : 0)]}</p><p class="vgP">상자 안에는 <b>${C.name(l[0])}</b></p><div class="actions"><button class="btn" id="vgNo">안 받을래요</button><button class="btn primary" id="vgOk">방에 놓기</button></div>`);
  const done = () => { const b = book(); C.stamp({ k: b.k, d: b.d, f: b.f, b: b.b.filter((x) => x[0] !== q[0] || x[2] !== q[2]) }); dropBox(); C.close(); }; $('vgNo').onclick = done; $('vgOk').onclick = () => { if (C.full()) return; done(); C.place(l[0]); }; }
let sayTo = 0, sayT = '', sayA = null;
// Day 348: 첫날 도리는 옆에서 다음에 해 볼 일을 하나씩 권해요(누르면 바로). 한 가지는 두 번까지만
const CO = { dress: ['미니미 옷도 골라 볼래요?', '입혀 보기', '우와, 잘 어울려요!'], pet: ['펫이 배고픈가 봐요!', '밥 주기', '오독오독, 잘 먹네요!'], dot: ['그림 하나 그려 볼래요?', '그려 보기', '우와, 진짜 물건이 됐어요!'], visit: ['옆집 구경 갈래요?', '놀러 가기', '재밌었어요? 저도 가 볼걸!'], feel: ['오늘 기분은 어땠어요?', '남기기', '적어 두길 잘했어요!'], photo: ['벽에 사진 한 장 걸어요', '사진 고르기', '벽이 환해졌어요!'], share: ['친구도 부르면 좋겠다!', '링크 보내기', '친구가 오면 좋겠다!'] };
let coN = {}, coAt = 0, coLast = null;
function coach() { if (key !== 'dori' || !mesh || sayTo || C.busy()) return; const now = Date.now(), k = C.next(); if (coLast && k !== coLast.k) { const p = C.did(coLast.k); if (p) { C.act(mesh, 'jump'); say(CO[coLast.k][2]); coAt = now + 11000; } coLast = k ? { k } : null; return; } if (!k || !CO[k]) return; if (!coLast) coLast = { k }; if (!coAt) coAt = now + 11000; if (now < coAt || (coN[k] || 0) >= 2) return; coN[k] = (coN[k] || 0) + 1; coAt = now + 50000; say(CO[k][0], { label: CO[k][1], run: () => C.todo(k) }); }
function setTag() { if (!tag) return; const on = sayTo > Date.now(); tag.className = 'nameTag vg' + (on ? ' say' : met() ? ' ok' : ''); tag.textContent = on ? sayT : met() || box() ? G[key][0] : `오늘의 손님 · ${G[key][0]}`; if (on && sayA) { const b = document.createElement('button'), a = sayA; b.type = 'button'; b.textContent = a.label; b.onclick = (e) => { e.stopPropagation(); sayTo = 0; sayA = null; setTag(); a.run(); }; tag.appendChild(b); tag.classList.add('go'); } }
function addTag() { if (tag) tag.remove(); tag = document.createElement('div'); setTag(); hs = C.label(tag, mesh); }
export const hush = () => { if (sayTo) { sayTo = 0; sayA = null; setTag(); } };
export function say(t, a) { sayT = t; sayA = a || null; sayTo = Date.now() + (a ? 9000 : 4200); setTag(); }
export function tick(t) { if (t - last > 0.6 || t < last) { last = t; const want = C.show(); if (!want) { if (mesh) drop(); return; } if (!mesh || mesh.parent !== C.group() || key !== today()) { const pos = mesh && key === today() ? [mesh.position.x, mesh.position.z] : null; drop(); key = today(); const g = G[key], [x, z] = pos || spot(), o = C.owner(); mesh = C.minimi(g[1], g[2], g[3]); mesh.position.set(x, 0, z); mesh.rotation.y = Math.atan2(5, 5); mesh.userData.heading = mesh.rotation.y; C.group().add(mesh); addTag(); C.shadow(); if (!hi) { hi = 1; setTimeout(() => { if (mesh) C.act(mesh, 'hi'); }, 900); const b0 = C.born(); if (key === 'dori' && b0 === C.today() && !met()) setTimeout(() => { if (mesh) say('방 생긴 거 축하해요!'); }, 2600); else if (b0 && b0 < C.today() && !met() && !box()) setTimeout(() => { if (mesh) say(key === 'kite' ? '또 왔구나! 기다렸단다' : key === 'seonbi' ? '다시 만났구려, 반갑소!' : '또 왔네요! 기다렸어요'); }, 2600); } } else if (!C.hasLabel(hs)) addTag(); if (sayTo && Date.now() > sayTo) { sayTo = 0; sayA = null; setTag(); } coach(); drawBox(); } if (mesh) C.limbs(mesh, t); if (bx) bx.position.y = Math.max(0, Math.sin(t * 2.4)) ** 6 * 0.22; }
export function tap(ray) { if (bx && bx.parent && ray.intersectObject(bx, true).length) { openBox(); return true; } if (!mesh || !mesh.parent || !ray.intersectObject(mesh, true).length) return false; talk(); return true; }
// Day 551: 손님 수첩 — 3D 손님 카드. 아직 못 만난 손님은 그림자와 힌트만
export const GUESTS = G; const art = (k, c = '') => `<i class="vbA vb-${k} ${c}" aria-hidden="true"></i>`;
const HT = { dori: '머리에 복슬복슬한 모자', santa: '12월 24일과 25일에만 와요', fish: '고소한 냄새가 나요', mush: '비 냄새 나는 편지', astro: '별이 많은 밤에서 왔어요', photo: '찰칵 소리가 들려요', fairy: '반짝이는 가루가 떨어져요', chef: '참기름 냄새가 솔솔', grad: '꽃다발을 안고 있어요', band: '작은 기타 소리', sleepy: '하품 소리가 들려요', seonbi: '먼 길을 가는 중이에요', bunny: '달에서 내려왔어요', kite: '바람 좋은 겨울에 와요', sheep: '새해 첫날에 와요' };
const mark = (k, on, now) => { const b = book(), lk = b.f.includes(k), see = on || lk; return `<li><button type="button" class="vbC ${see ? 'on' : ''}${now ? ' now' : ''}" data-vb="${k}" aria-label="${see ? G[k][0] : '아직 못 만난 손님'}">${art(k)}<b>${see ? G[k][0] : '???'}</b>${lk ? `<span class="ac ac-${F[k][0]}"></span>` : ''}</button></li>`; };
function one(k) { const b = book(), on = b.k.includes(k), lk = b.f.includes(k), g = G[k], l = L[k], i = K.indexOf(k), see = on || lk; C.sheet(see ? g[0] : '누구일까요?', '', `<div class="vbS ${see ? 'on' : ''}">${art(k, 'big')}</div>${see ? `<p class="vgS">${g[4]}</p>` : `<p class="vgS">${HT[k]}</p>`}<div class="vbR"><div class="${lk ? 'on' : ''}"><span class="ac ac-${lk ? F[k][0] : 'wow'}"></span><small>좋아하는 동작</small><b>${lk ? '알아냈어요' : see ? F[k][1] : '만나면 알 수 있어요'}</b></div><div class="${on ? 'on' : ''}"><span class="sw sw-${on ? l[0] : 'gift'}"></span><small>두고 가는 선물</small><b>${on ? C.name(l[0]) : '말을 나누면 알 수 있어요'}</b></div></div><div class="actions"><button class="btn" id="vbP" aria-label="앞 손님">이전</button><button class="btn primary" id="vbB">수첩으로</button><button class="btn" id="vbN" aria-label="다음 손님">다음</button></div>`);
  $('vbB').onclick = openBook; $('vbP').onclick = () => one(K[(i + K.length - 1) % K.length]); $('vbN').onclick = () => one(K[(i + 1) % K.length]); }
export function openBook() { const b = book(), n = b.k.length, now = met() ? b.k[b.k.length - 1] : ''; C.sheet('손님 수첩', '하루에 한 명씩 찾아오는 도어리 손님이에요. 진짜 이웃은 아니에요.', `<div class="vbH"><div><b>${n}</b> / ${K.length}명 만남</div><div class="vbG"><i style="width:${n / K.length * 100}%"></i></div><small>좋아하는 동작 ${b.f.length}개 알아냄</small></div><ul class="vbL">${K.map((k) => mark(k, b.k.includes(k), now === k)).join('')}</ul>`); for (const q of document.querySelectorAll('[data-vb]')) q.onclick = () => one(q.dataset.vb); }
function talk() { const k = key, g = G[k], b = book(); C.face2(mesh); C.act(mesh, 'laugh'); if (met()) return C.sheet(g[0], '오늘은 충분히 놀았어요. 내일 뭔가 두고 간대요.', '<div class="actions"><button class="btn" id="vgBk">손님 수첩</button></div>'), void ($('vgBk').onclick = openBook);
  C.sheet(g[0], '도어리가 보낸 오늘의 손님이에요. 진짜 이웃은 아니에요.', `<div class="vbS on">${art(k, 'big')}</div><p class="vgS">${g[4]}</p><div class="vgA">${g[5].map((a, i) => `<button type="button" class="btn" data-vg="${i}">${a[0]}</button>`).join('')}</div>`);
  for (const q of document.querySelectorAll('[data-vg]')) q.onclick = () => { const a = g[5][+q.dataset.vg], first = !b.k.includes(k), Q = [...b.k.filter((x) => x !== k), k]; C.stamp({ k: Q, d: C.today(), f: b.f, b: [...b.b.slice(-2), [k, +q.dataset.vg, C.today()]] }); C.act(mesh, 'love'); sayTo = 0; setTag(); C.jingle(Q.length === K.length && first ? 'coin' : 'bells'); if (Q.length === K.length && first) C.party(`손님 ${K.length}명을 모두 만났어요!`);
    C.sheet(g[0], '', `<div class="vbS on">${art(k, 'big')}<em>만남</em></div><p class="vgS">${a[1]}</p><div class="vgSt"><b>${first ? '수첩에 도장을 찍었어요' : '또 만나서 반가워요'}</b><small>${Q.length} / ${K.length}명 · 내일 뭔가 두고 간대요</small></div><div class="actions"><button class="btn primary" id="vgBk">손님 수첩</button></div>`); $('vgBk').onclick = openBook; }; }
export const left = () => !!C && C.ready() && (!met() || !!box());

// Day 342: 내 방에서 손님과 놀기
export const who = () => (mesh && mesh.parent && key && G[key] ? { id: 'vg:' + key, name: G[key][0], m: mesh, met: met(), like: F[key][0], hint: F[key][1], got: book().f.includes(key) } : null);
// 좋아하는 동작을 맞히면 한마디 하고 수첩에 적어 둬요. 처음이면 true
export function liked() { if (!mesh || !F[key]) return false; const b = book(), first = !b.f.includes(key); if (first) C.stamp({ k: b.k, d: b.d, b: b.b, f: [...b.f, key] }); C.act(mesh, 'love'); const m = mesh, l = F[key][2]; setTimeout(() => { if (mesh === m) say(l); }, 1300); return first; }
export const chat = () => { if (mesh) talk(); };
