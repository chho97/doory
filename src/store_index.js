// 설정(DOORY_CONFIG)에 수파베이스 주소가 있으면 수파베이스, 없으면 Claude 공유 저장소/이 기기
import * as art from './store.js';
import * as sb from './store_sb.js';
const useSb = typeof window !== 'undefined' && window.DOORY_CONFIG && window.DOORY_CONFIG.supabaseUrl;
const be = useSb ? sb : art;
export const { init, info, today, loadMyRoom, saveMyRoom, setErrorHandler, listRooms, getNotes, addNote, deleteNote, watchMyNotes, visit, knock, counts, uploadPhoto, photoUrl, getRoom, myIlchons, ilchonCount, requestIlchon, acceptIlchon, removeIlchon, watchIlchons, addPhotoHistory, listPhotos, shareUrl, supports, listDiaries, addDiary, deleteDiary, listPyeongs, savePyeong, deletePyeong, todayHot, joinLive, listVisitors, deleteMyRoom, searchRooms, mediaUrl, uploadMedia, listFeed, createPost, deletePost, like, listComments, addComment, deleteComment, listStories, addStory, deleteStory, listGroups, createGroup, joinGroup, leaveGroup, groupMembers, myBlocks, block, unblock, coins, listShop, myPurchases, buy, report, myPostActivity, watchMyPosts, weekHot, visitStats, claimInvite, inviteCount, replyNote, myReplies, watchMyReplies, removeMedia, deleteAccount, moveLink, checkIn, myCheckins, noteHearts, heartNote } = be;
