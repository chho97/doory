// 도어리 금칙어: 말풍선·쪽지·댓글·글·방 이름에 같이 써요
export const BAD = /(씨발|시발|씨빨|시빨|ㅅㅂ|ㅆㅂ|개새|개색|병신|븅신|ㅂㅅ|좆|존나|졸라|ㅈㄴ|닥쳐|꺼져|미친놈|미친년|fuck|shit|bitch)/gi;
const BADN = new RegExp(BAD.source, 'i');
const flat = (t) => String(t || '').replace(/[\s0-9.,!?~^*_\-+=|/\\'"`:;()[\]{}<>@#$%&]/g, '');
export function hasBad(text) { const t = String(text || ''); return BADN.test(t) || BADN.test(flat(t)); }
export function cleanSay(text) { const t = String(text || '').slice(0, 40); if (BADN.test(flat(t)) && !BADN.test(t)) return '♡'.repeat(Math.min(6, t.length)); return t.replace(BAD, (m) => '♡'.repeat(m.length)); }
export class BadWordError extends Error { constructor() { super('고운 말로 적어 주세요'); this.code = 'BAD_WORDS'; } }
