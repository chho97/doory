// 설정(DOORY_CONFIG)에 수파베이스 주소가 있으면 수파베이스, 없으면 Claude 공유 저장소/이 기기
import * as art from './store.js';
import * as sb from './store_sb.js';
const useSb = typeof window !== 'undefined' && window.DOORY_CONFIG && window.DOORY_CONFIG.supabaseUrl;
const be = useSb ? sb : art;
export const { myInvitees, myMates, pairTally, partyRsvp, atticOf, atticSet, atticUnsay, atticSay: _as, drawList, drawPost, drawGuess, drawDel, roomLike, memoryBox, secretInfo, secretTry, roomCards, secretSet: _ss, giftsOf, giftOpen, giftSend: _gs, keyToday, keyHere, keyTake, duelPick, duelMine, awards, lastAwards, trophies, myKeyFinds, timelines, tlItems, tlDel, tlItemDel, myLock, setLock, roomDoor, fanLists, fanSet, fanState, pollVote, pollCounts, gameScore, gameRank, chalList, chalSend, chalPlay, chalStat, onPing, ping, rt, setAud, townHomes, homeTake, giftTown, snowTown, homeLook, homeBell, myBells, newsAll, pushKey, pushSave, pushDrop, pushPoke, chainList, chainUndo, myBalance, balancePick, balanceCounts, fishScore, fishRank, diaryCmts, delDiaryCmt, heartDiary, myDiaryHearts, diaryActivity, removePhoto, photoCmts, delPhotoCmt, heartPhoto, myPhotoHearts, albumActivity, wishList, wishDel, myDesignLikes, likeDesign, keepGet, keepSet, roomNewer, roomStamp, login, idFree, join, recover, changePw, newCode, myHandle, logout, ensure, facesOf, myDesignUses, friendsOf, _mockDesign, designList, designDel, designUse, salonRooms, salonEnter, salonDrop, salonSeat, salonLeave, salonInvite, staysOf, stayDel, _mockRoom, _mockStay, dmList, dmHeads, dmSeen, dmDel, dmWatch, beat, beatOff, beatsOf, salonLast, salonList, salonDel, salonWatch, salonPeek, init, info, today, loadMyRoom, saveMyRoom, setErrorHandler, listRooms, getNotes, deleteNote, watchMyNotes, visit, knock, counts, uploadPhoto, photoUrl, getRoom, myIlchons, ilchonCount, requestIlchon, acceptIlchon, removeIlchon, watchIlchons, addPhotoHistory, listPhotos, shareUrl, supports, listDiaries, deleteDiary, listPyeongs, deletePyeong, todayHot, joinLive, listVisitors, deleteMyRoom, searchRooms, mediaUrl, uploadMedia, listFeed, deletePost, like, listComments, deleteComment, listStories, deleteStory, listGroups, joinGroup, leaveGroup, groupMembers, myBlocks, block, unblock, coins, listShop, myPurchases, buy, report, myPostActivity, watchMyPosts, weekHot, visitStats, claimInvite, inviteCount, myReplies, watchMyReplies, removeMedia, deleteAccount, moveLink, checkIn, openGift, myVows, yearStats, myCheckins, noteHearts, heartNote, watchNoteHearts, myHeartActivity, care, myCares, watchCares, waterWeek, likeComment, myReplyActivity, myBookmarks, bookmark, postUrl, setAudience, viewStory, storyViewers, listHighlights, setHighlight, pinNote, myWrittenNotes, watchRoomNotes, myHiddenPosts, roomsByTag } = be;

// Day 91: 글을 남기는 모든 곳에 같은 금칙어 검사(서버에 보내기 전에 막음)
import { hasBad, BadWordError } from './badwords.js';
const guard = (...texts) => { if (texts.some((t) => hasBad(t))) { try { window.dispatchEvent(new CustomEvent('doory-bad')); } catch (e) {} throw new BadWordError(); } };
// Day 108: 요청이 서버에 닿지도 못한 실패(연결 끊김)만 1초 뒤 한 번 더 보내요(중복 글 막으려고 서버 거절은 다시 안 보냄)
const netFail = (e) => !e || e.name === 'TypeError' || /Failed to fetch|NetworkError|Load failed|network/i.test(String((e && (e.message || e.details)) || ''));
const retry1 = async (fn) => { try { return await fn(); } catch (e) { if (e && e.code === 'BAD_WORDS') throw e; if (!netFail(e)) throw e; await new Promise((r) => setTimeout(r, 1000)); return fn(); } };
const sent = (id) => (r) => { try { window.dispatchEvent(new CustomEvent('doory-sent', { detail: id })); } catch (e) {} return r; };
export const addNote = async (roomId, note) => { guard(note && note.text); return retry1(() => be.addNote(roomId, note)).then(sent('noteInput')); };
export const saveVow = async (y, body) => { guard(body); return be.saveVow(y, body); };
export const addDiary = async (body, ...a) => { guard(body); return retry1(() => be.addDiary(body, ...a)).then(sent('dyIn')); };
export const savePyeong = async (roomId, who, body) => { guard(body); return be.savePyeong(roomId, who, body); };
export const tlAdd = async (o) => { guard(o.title); return be.tlAdd(o); };
export const tlEdit = async (id, o) => { guard(o.title); return be.tlEdit(id, o); };
export const tlItemSave = async (tl, id, o) => { guard(o.title, o.body); return be.tlItemSave(tl, id, o); };
export const createPost = async (o) => { guard(o && o.caption, ...((o && o.poll) || [])); return be.createPost(o); };
export const editPost = async (id, t, d) => { guard(t); return be.editPost(id, t, d); };
export const editCaption = async (id, caption) => { guard(caption); return be.editCaption(id, caption); };
export const addComment = async (postId, who, body, parent) => { guard(body); return retry1(() => be.addComment(postId, who, body, parent)).then(sent('cmIn')); };
export const addStory = async (o) => { guard(o && o.caption); return be.addStory(o); };
export const createGroup = async (g, who) => { guard(g && g.name, g && g.intro); return be.createGroup(g, who); };
export const replyNote = async (id, text) => { guard(text); return retry1(() => be.replyNote(id, text)); };
export const renameFolder = async (from, to) => { guard(to); return be.renameFolder(from, to); };

export const dmSay = async (o, text) => { guard(text); return be.dmSay(o, text); };
export const salonSay = async (text, room) => { guard(text); return be.salonSay(text, room); };
export const salonMake = async (t, o, p) => { guard(t, o); return be.salonMake(t, o, p); };
export const salonEdit = async (id, t, o, l, p) => { guard(t, o); return be.salonEdit(id, t, o, l, p); };
export const staySet = async (r, t, x, z) => { guard(t); return be.staySet(r, t, x, z); };

export const designAdd = async (o) => { guard(o && o.title); return be.designAdd(o); };

export const wishAdd = async (t, k) => { guard(t); return be.wishAdd(t, k); };

export const checkText = (t) => guard(t);

export const addAlbumPhoto = async (b, o) => { guard(o.album, o.caption); return be.addAlbumPhoto(b, o); };
export const editPhoto = async (id, o) => { guard(o.album, o.caption); return be.editPhoto(id, o); };
export const addPhotoCmt = async (id, t) => { guard(t); return be.addPhotoCmt(id, t); };

export const editDiary = async (d, v) => { guard(v.body); return be.editDiary(d, v); };
export const addDiaryCmt = async (id, t) => { guard(t); return be.addDiaryCmt(id, t); };

export const chainAdd = async (w, f) => { guard(w); return be.chainAdd(w, f); };

export const savePro = async (p) => { guard(p.i, ...Object.values(p.q || {})); return be.savePro(p); };
export const atticSay = async (r, t) => { guard(t); return _as(r, t); };
export const secretSet = async (k, t) => { guard(t); return _ss(k, t); };
export const giftSend = async (r, k, t) => { guard(t); return _gs(r, k, t); };
