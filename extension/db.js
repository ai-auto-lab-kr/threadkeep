/*
 * 파일: db.js
 * PC 경로: D:\Claude_모든작업\하위도메인_만들기\불편함_해결책_ai_auto_lab\스레드앱_저장_정리\크롬확장_스레드\v2.8\db.js
 *          (대표님 설치본: ...\크롬확장_스레드\v2.7\db.js 에 덮어씀 · 확장 ID 유지)
 * 버전: v2.8 (v2.0 새 파일 + 실타래 + 스레드 같은 카드·사진·주제 + 영상 보관·반응 줄·글꼴 + ThreadKeep 마크·로딩 + 온보딩 가이드 + 여러 글 한꺼번에)
 * v2.6 (2026-12-03 13:20): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.5 (2026-12-03 12:40): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.4 (2026-12-03 12:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.2 (2026-12-02 22:10): DB 버전 2 · 작은 사진 저장소(thumbs) 추가 · needThumbs/putThumbs/getThumbs
 * 작성: 2026-12-02 16:45 (KST) · Claude로 제작
 * 대화 주소: https://claude.ai/code/session_01VoK9EDnpR8dzMXaHbZaf5E
 * 하는 일: 보관 자료의 기준 저장소(IndexedDB). 백그라운드만 씀.
 *   - 변경은 "최소 변경 명령" 하나 = 트랜잭션 하나. 통째로 읽고 덮어쓰는 방식 없음 (v1의 태그 유실 원인 제거)
 *   - 요청 ID(reqId)를 같은 트랜잭션 안에서 기록 → 같은 요청이 두 번 와도 한 번만 반영
 *   - 반응 수 갱신은 posts만, 태그·메모는 notes만, 보관함 소속은 members만 바꿈 (서로 영향 없음)
 *   - 트랜잭션 안에서 네트워크를 기다리지 않음
 * v2.8 (2026-12-04 15:40): 보관 영상 모두 지우기(clearVideos, 글·태그·메모는 그대로) · 전체 영상 용량(videoBytesAll). DB 구조(버전 3)는 그대로
 * v2.3 (2026-12-03 07:40): videos 저장소 추가(DB 버전 3) — 영상 글은 가장 작은 화질 영상 파일을 보관(needVideos/putVideos/getVideo). 백업에는 안 넣음
 * v2.2 (2026-12-02 21:50): thumbs 저장소 추가(DB 버전 2) — 글마다 사진 앞 4장을 가로 360px JPEG로 보관해 주소가 만료돼도 보이게.
 *   글 기록의 thumbsAt/thumbsTried 로 만들었는지 표시. 백업에는 넣지 않음(다시 만들 수 있는 보조 자료)
 * v2.1 (2026-12-02 19:20): setThread (글의 타래 조각을 글 기록 안에 저장, 태그·메모·소속은 안 건드림), 타래 빠진 글 목록
 * 저장소: accounts / posts(acct|code) / members(acct|code|kind) / notes(acct|code) / jobs / reqs / meta
 */
import { key2, key3, mergePostRecord, LEGACY, KINDS, normTag, isCode, validatePost, METRICS, threadMissing } from './logic.js';

export const DB_NAME = 'tsj2';
export const DB_VER = 3;
const ALL = ['accounts', 'posts', 'members', 'notes', 'jobs', 'reqs', 'meta', 'thumbs', 'videos'];

export function openDB(idb) {
  return new Promise((res, rej) => {
    const r = idb.open(DB_NAME, DB_VER);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('accounts')) db.createObjectStore('accounts', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('posts')) db.createObjectStore('posts', { keyPath: 'key' }).createIndex('acct', 'acct');
      if (!db.objectStoreNames.contains('members')) {
        const m = db.createObjectStore('members', { keyPath: 'key' });
        m.createIndex('acct', 'acct');
        m.createIndex('acctKind', ['acct', 'kind']);
      }
      if (!db.objectStoreNames.contains('notes')) db.createObjectStore('notes', { keyPath: 'key' }).createIndex('acct', 'acct');
      if (!db.objectStoreNames.contains('jobs')) db.createObjectStore('jobs', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('reqs')) db.createObjectStore('reqs', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'k' });
      if (!db.objectStoreNames.contains('thumbs')) db.createObjectStore('thumbs', { keyPath: 'key' }).createIndex('post', 'post');
      if (!db.objectStoreNames.contains('videos')) db.createObjectStore('videos', { keyPath: 'key' }).createIndex('post', 'post');
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

// 트랜잭션 실행: fn(S, get) 에서 요청을 이어 걸고, 완료(oncomplete) 후에만 결과를 돌려줌
// get(req) → Promise (같은 트랜잭션 안의 요청끼리만 await)
function run(db, stores, mode, fn) {
  return new Promise((res, rej) => {
    let tx;
    try { tx = db.transaction(stores, mode); } catch (e) { rej(e); return; }
    const S = {};
    for (const s of stores) S[s] = tx.objectStore(s);
    const get = (req) => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });
    let out;
    let failed = null;
    Promise.resolve().then(() => fn(S, get)).then((v) => { out = v; }, (e) => { failed = e; try { tx.abort(); } catch (er) { /* 이미 끝남 */ } });
    tx.oncomplete = () => (failed ? rej(failed) : res(out));
    tx.onabort = () => rej(failed || tx.error || new Error('트랜잭션 취소'));
    tx.onerror = () => { /* onabort 에서 처리 */ };
  });
}

// 요청 ID 확인 + 기록을 같은 트랜잭션에서
async function once(S, get, reqId, t, apply) {
  if (reqId) {
    const done = await get(S.reqs.get(reqId));
    if (done) return { ...done.result, duplicate: true };
  }
  const result = await apply();
  if (reqId) S.reqs.put({ id: reqId, at: t, result });
  return result;
}

const byIndex = (S, get, store, index, q) => get(S[store].index(index).getAll(q));

// ---------- 읽기 ----------
export function listAccounts(db) { return run(db, ['accounts'], 'readonly', (S, get) => get(S.accounts.getAll())); }
export function loadAccount(db, acct) {
  return run(db, ['posts', 'members', 'notes'], 'readonly', async (S, get) => ({
    posts: await byIndex(S, get, 'posts', 'acct', acct),
    members: await byIndex(S, get, 'members', 'acct', acct),
    notes: await byIndex(S, get, 'notes', 'acct', acct)
  }));
}
export function loadCodes(db, acct, codes) {
  return run(db, ['posts', 'members', 'notes'], 'readonly', async (S, get) => {
    const out = [];
    for (const c of codes) {
      out.push({
        code: c,
        post: await get(S.posts.get(key2(acct, c))),
        saved: await get(S.members.get(key3(acct, c, 'saved'))),
        liked: await get(S.members.get(key3(acct, c, 'liked'))),
        note: await get(S.notes.get(key2(acct, c)))
      });
    }
    return out;
  });
}
export function getMeta(db, k) { return run(db, ['meta'], 'readonly', (S, get) => get(S.meta.get(k))).then((r) => (r ? r.v : undefined)); }
export function setMeta(db, k, v) { return run(db, ['meta'], 'readwrite', (S) => { S.meta.put({ k, v }); }); }
export function getJob(db, id) { return run(db, ['jobs'], 'readonly', (S, get) => get(S.jobs.get(id))); }
export function putJob(db, job) { return run(db, ['jobs'], 'readwrite', (S) => { S.jobs.put(job); }); }
export function allJobs(db) { return run(db, ['jobs'], 'readonly', (S, get) => get(S.jobs.getAll())); }

// ---------- 수집 결과 반영 ----------
// 글 묶음 반영: 글(posts)은 합치고, 소속(members)은 present 로. 태그·메모(notes)는 건드리지 않음
export function applyPage(db, { acct, kind, posts, t, jobId, viewerName }) {
  return run(db, ['accounts', 'posts', 'members'], 'readwrite', async (S, get) => {
    const acc = await get(S.accounts.get(acct));
    S.accounts.put({ id: acct, username: viewerName || (acc && acc.username) || '', firstSeen: (acc && acc.firstSeen) || t, lastSeen: t });
    let newCount = 0;
    const known = [];
    for (const p of posts) {
      const pk = key2(acct, p.code);
      const old = await get(S.posts.get(pk));
      S.posts.put(mergePostRecord(old, { ...p, key: pk, acct }, t, 'list'));
      const mk = key3(acct, p.code, kind);
      const m = await get(S.members.get(mk));
      if (m && m.status === 'present') known.push(p.code); else newCount++;
      S.members.put({ ...(m || {}), key: mk, acct, code: p.code, kind, status: 'present', firstSeen: (m && m.firstSeen) || t, lastSeen: t, lastJob: jobId || (m && m.lastJob) || '' });
    }
    return { newCount, known };
  });
}

// 처음~끝까지 정상 확인한 전체 수집에서만 호출: 이번에 안 보인 글의 "소속만" notFound, 순서 기록
export function finalizeFull(db, { acct, kind, order, t }) {
  return run(db, ['members'], 'readwrite', async (S, get) => {
    const seen = new Map(order.map((c, i) => [c, order.length - i]));
    const ms = await byIndex(S, get, 'members', 'acctKind', [acct, kind]);
    let missing = 0;
    for (const m of ms) {
      if (seen.has(m.code)) { m.order = seen.get(m.code); m.orderAt = t; m.status = 'present'; }
      else { if (m.status !== 'notFound') { m.status = 'notFound'; m.missingAt = t; missing++; } m.order = null; }
      S.members.put(m);
    }
    return { missing, present: seen.size };
  });
}

// 숫자만 갱신 (글 페이지 개별 업데이트 등). 소속은 되살리지 않음
export function updateCounts(db, { acct, post, t }) {
  return run(db, ['posts'], 'readwrite', async (S, get) => {
    const pk = key2(acct, post.code);
    const old = await get(S.posts.get(pk));
    if (!old) return { ok: false };
    S.posts.put(mergePostRecord(old, { ...post, key: pk, acct }, t, 'post'));
    return { ok: true };
  });
}

// ---------- 작은 사진 (보조 자료) ----------
export function needThumbs(db, { acct, limit }) {
  return run(db, ['posts'], 'readonly', async (S, get) => {
    const all = await byIndex(S, get, 'posts', 'acct', acct);
    const imgsOf = (p) => (p.media && p.media.length ? p.media.map((m) => m.u) : p.imgs || []);
    const need = all.filter((p) => imgsOf(p).length && !p.thumbsAt && !(p.thumbsTried && p.thumbsTried >= (p.imgsAt || 0)));
    return { need: need.length, have: all.filter((p) => p.thumbsAt).length, withImgs: all.filter((p) => imgsOf(p).length).length,
      items: need.slice(0, limit || 20).map((p) => ({ code: p.code, urls: imgsOf(p).slice(0, 4) })) };
  });
}
export function putThumbs(db, { acct, code, blobs, t }) {
  return run(db, ['thumbs', 'posts'], 'readwrite', async (S, get) => {
    const pk = key2(acct, code);
    blobs.forEach((b, i) => { if (b) S.thumbs.put({ key: `${pk}|${i}`, post: pk, i, blob: b, at: t }); });
    const p = await get(S.posts.get(pk));
    if (p) { if (blobs.some(Boolean)) p.thumbsAt = t; p.thumbsTried = t; S.posts.put(p); }
    return { ok: true };
  });
}
export function getThumbs(db, { acct, code }) {
  return run(db, ['thumbs'], 'readonly', async (S, get) => {
    const rows = await get(S.thumbs.index('post').getAll(key2(acct, code)));
    const out = [];
    for (const r of rows) out[r.i] = r.blob;
    return out;
  });
}

// ---------- 영상 보관 (v2.3, 보조 자료 · 백업에 안 넣음) ----------
const vidsOf = (p) => (p.media || []).map((m, i) => ({ i, vu: m && m.v && m.vu ? m.vu : '' })).filter((x) => x.vu);
export function needVideos(db, { acct, limit }) {
  return run(db, ['posts'], 'readonly', async (S, get) => {
    const all = await byIndex(S, get, 'posts', 'acct', acct);
    const withVid = all.filter((p) => vidsOf(p).length);
    const need = withVid.filter((p) => !p.vidsAt && !(p.vidsTried && p.vidsTried >= (p.imgsAt || 0)));
    return { need: need.length, have: withVid.filter((p) => p.vidsAt).length, withVid: withVid.length,
      bytes: withVid.reduce((a, p) => a + (p.vidsBytes || 0), 0),
      items: need.slice(0, limit || 5).map((p) => ({ code: p.code, list: vidsOf(p).slice(0, 4) })) };
  });
}
export function putVideos(db, { acct, code, items, t }) {
  return run(db, ['videos', 'posts'], 'readwrite', async (S, get) => {
    const pk = key2(acct, code);
    let bytes = 0;
    for (const it of items) if (it && it.blob) { S.videos.put({ key: `${pk}|${it.i}`, post: pk, i: it.i, blob: it.blob, size: it.blob.size, at: t }); bytes += it.blob.size; }
    const p = await get(S.posts.get(pk));
    if (p) { if (bytes) { p.vidsAt = t; p.vidsBytes = (p.vidsBytes || 0) + bytes; } p.vidsTried = t; S.posts.put(p); }
    return { ok: true, bytes };
  });
}
export function getVideo(db, { acct, code, i }) {
  return run(db, ['videos'], 'readonly', async (S, get) => {
    const r = await get(S.videos.get(`${key2(acct, code)}|${i}`));
    return r ? r.blob : null;
  });
}

// v2.8: 보관 영상 지우기 · 전체 용량
export function clearVideos(db, { t }) {
  return run(db, ['videos', 'posts'], 'readwrite', async (S, get) => {
    S.videos.clear();
    const all = await get(S.posts.getAll());
    let n = 0;
    for (const p of all) if (p.vidsAt || p.vidsBytes) { p.vidsAt = 0; p.vidsBytes = 0; p.vidsTried = t; S.posts.put(p); n++; }
    return { ok: true, posts: n };
  });
}
export function videoBytesAll(db) {
  return run(db, ['videos'], 'readonly', (S) => new Promise((res) => {
    let sum = 0;
    const rq = S.videos.openCursor();
    rq.onsuccess = () => { const c = rq.result; if (!c) { res(sum); return; } sum += Number(c.value.size || 0); c.continue(); };
    rq.onerror = () => res(sum);
  }));
}

// ---------- 타래 ----------
export function setThread(db, { acct, code, parts, t, single }) {
  return run(db, ['posts'], 'readwrite', async (S, get) => {
    const k = key2(acct, code);
    const p = await get(S.posts.get(k));
    if (!p) return { ok: false };
    const others = (parts || []).filter((x) => x.code !== code);
    p.thread = { id: p.threadId, parts, at: t };
    if (single) p.threadLen = 1;
    else if (!p.threadLen || p.threadLen < parts.length) p.threadLen = parts.length;
    p.threadText = others.map((x) => x.text).join('\n');
    p.updatedAt = t;
    S.posts.put(p);
    return { ok: true, count: parts.length };
  });
}
export function threadTargets(db, { acct, codes }) {
  return run(db, ['posts'], 'readonly', async (S, get) => {
    const all = await byIndex(S, get, 'posts', 'acct', acct);
    const want = codes && codes.length ? new Set(codes) : null;
    return all.filter((p) => (want ? want.has(p.code) : true) && (want ? p.threadLen > 1 || p.threadId : threadMissing(p)))
      .map((p) => ({ code: p.code, href: p.href, author: p.author, threadId: p.threadId || null, threadLen: p.threadLen || null }));
  });
}

// ---------- 사용자 정리 (태그·메모) ----------
function emptyNote(acct, code) { return { key: key2(acct, code), acct, code, tags: [], memo: '', memoVer: 0, memoConflicts: [], updatedAt: 0 }; }

export function tagAdd(db, { acct, codes, tags, t, reqId }) {
  const tg = tags.map(normTag).filter(Boolean);
  return run(db, ['notes', 'reqs'], 'readwrite', (S, get) => once(S, get, reqId, t, async () => {
    let changed = 0;
    for (const c of codes) {
      if (!isCode(c)) continue;
      const n = (await get(S.notes.get(key2(acct, c)))) || emptyNote(acct, c);
      let ch = false;
      for (const x of tg) if (!n.tags.includes(x)) { n.tags.push(x); ch = true; }
      if (ch) { n.updatedAt = t; S.notes.put(n); changed++; }
    }
    return { ok: true, changed, codes };
  }));
}
export function tagRemove(db, { acct, codes, tags, t, reqId }) {
  const tg = tags.map(normTag).filter(Boolean);
  return run(db, ['notes', 'reqs'], 'readwrite', (S, get) => once(S, get, reqId, t, async () => {
    let changed = 0;
    for (const c of codes) {
      const n = await get(S.notes.get(key2(acct, c)));
      if (!n) continue;
      const before = n.tags.length;
      n.tags = n.tags.filter((x) => !tg.includes(x));
      if (n.tags.length !== before) { n.updatedAt = t; S.notes.put(n); changed++; }
    }
    return { ok: true, changed, codes };
  }));
}
// 태그 이름 바꾸기·지우기: 태그 연결만 고침, 글은 그대로
export function tagRename(db, { acct, from, to, t, reqId }) {
  const f = normTag(from), nt = normTag(to);
  return run(db, ['notes', 'reqs'], 'readwrite', (S, get) => once(S, get, reqId, t, async () => {
    if (!f) return { ok: false, error: '태그 이름이 비었어요' };
    const ns = await byIndex(S, get, 'notes', 'acct', acct);
    const codes = [];
    for (const n of ns) {
      if (!n.tags.includes(f)) continue;
      n.tags = n.tags.filter((x) => x !== f);
      if (nt && !n.tags.includes(nt)) n.tags.push(nt);
      n.updatedAt = t;
      S.notes.put(n);
      codes.push(n.code);
    }
    return { ok: true, changed: codes.length, codes };
  }));
}
export function tagDelete(db, { acct, tag, t, reqId }) { return tagRename(db, { acct, from: tag, to: '', t, reqId }); }

// 메모: 기준 버전(baseVer)이 다르면 덮어쓰지 않고 충돌로 보존
export function memoUpdate(db, { acct, code, memo, baseVer, t, reqId }) {
  const text = String(memo || '').slice(0, 2000);
  return run(db, ['notes', 'reqs'], 'readwrite', (S, get) => once(S, get, reqId, t, async () => {
    if (!isCode(code)) return { ok: false, error: '잘못된 글' };
    const n = (await get(S.notes.get(key2(acct, code)))) || emptyNote(acct, code);
    if ((n.memoVer || 0) !== (baseVer || 0) && n.memo !== text) {
      n.memoConflicts = (n.memoConflicts || []).concat([{ text, at: t, from: '다른 화면에서 동시에 고친 내용' }]).slice(-10);
      n.updatedAt = t;
      S.notes.put(n);
      return { ok: false, conflict: true, codes: [code], memo: n.memo, memoVer: n.memoVer };
    }
    n.memo = text;
    n.memoVer = (n.memoVer || 0) + 1;
    n.updatedAt = t;
    S.notes.put(n);
    return { ok: true, codes: [code], memoVer: n.memoVer };
  }));
}
export function memoResolve(db, { acct, code, keepIndex, t, reqId }) {
  return run(db, ['notes', 'reqs'], 'readwrite', (S, get) => once(S, get, reqId, t, async () => {
    const n = await get(S.notes.get(key2(acct, code)));
    if (!n || !n.memoConflicts || !n.memoConflicts.length) return { ok: true, codes: [code] };
    if (typeof keepIndex === 'number' && n.memoConflicts[keepIndex]) { n.memo = n.memoConflicts[keepIndex].text; n.memoVer = (n.memoVer || 0) + 1; }
    n.memoConflicts = [];
    n.updatedAt = t;
    S.notes.put(n);
    return { ok: true, codes: [code], memoVer: n.memoVer };
  }));
}

// ---------- 합치기 공용 (기존 자료 연결·백업 복원) ----------
function mergeNote(cur, inc, acct, code, label) {
  const n = cur ? { ...cur, tags: [...(cur.tags || [])], memoConflicts: [...(cur.memoConflicts || [])] } : emptyNote(acct, code);
  let ch = !cur;
  for (const x of (inc.tags || []).map(normTag).filter(Boolean)) if (!n.tags.includes(x)) { n.tags.push(x); ch = true; }
  const im = String(inc.memo || '').trim();
  if (im && im !== n.memo) {
    if (!n.memo) { n.memo = im; n.memoVer = (n.memoVer || 0) + 1; ch = true; }
    else if (!n.memoConflicts.some((c) => c.text === im)) { n.memoConflicts.push({ text: im, at: Date.now(), from: label }); ch = true; }
  }
  for (const c of inc.memoConflicts || []) if (c && c.text && c.text !== n.memo && !n.memoConflicts.some((x) => x.text === c.text)) { n.memoConflicts.push(c); ch = true; }
  return ch ? n : null;
}
function mergeMember(cur, inc, acct, code, kind) {
  const STR = { present: 3, notFound: 2, unknown: 1 };
  if (!cur) return { key: key3(acct, code, kind), acct, code, kind, status: inc.status || 'unknown', firstSeen: inc.firstSeen || 0, lastSeen: inc.lastSeen || 0, order: null, missingAt: inc.missingAt || 0 };
  const m = { ...cur };
  // 더 최근에 확인한 쪽 상태를 따름. 같은 시각이면 확실한 쪽
  if ((inc.lastSeen || 0) > (m.lastSeen || 0) && (inc.lastSeen || 0) > (m.missingAt || 0)) { m.status = 'present'; m.lastSeen = inc.lastSeen; }
  else if ((inc.missingAt || 0) > Math.max(m.lastSeen || 0, m.missingAt || 0) && inc.status === 'notFound') { m.status = 'notFound'; m.missingAt = inc.missingAt; }
  else if (m.status === 'unknown' && (STR[inc.status] || 0) > 1 && !m.lastSeen) m.status = inc.status;
  m.firstSeen = Math.min(m.firstSeen || Infinity, inc.firstSeen || Infinity);
  if (!isFinite(m.firstSeen)) m.firstSeen = 0;
  return m;
}

// ---------- 기존 v1 자료 이전 (계정 모름 → 격리 영역 LEGACY) ----------
export function migrateV1(db, { refs, t }) {
  return run(db, ['posts', 'members', 'notes', 'meta'], 'readwrite', async (S, get) => {
    const acct = LEGACY;
    const sum = { posts: 0, members: 0, tagged: 0, memos: 0, conflicts: 0, skipped: 0 };
    for (const kind of KINDS) {
      const ref = refs[kind];
      if (!ref || !ref.posts) continue;
      for (const p of Object.values(ref.posts)) {
        if (!p || !isCode(p.code)) { sum.skipped++; continue; }
        const v = validatePost({ ...p, counts: p.counts || {}, date: p.date });
        if (!v) { sum.skipped++; continue; }
        // v1 숫자 중 0은 "어림·미확인"일 수 있음 → 엿듣기(api)로 받은 것만 숫자로 믿음
        if (p.src !== 'api') for (const m of METRICS) if (!v.counts[m]) v.counts[m] = v.counts[m] === 0 ? null : v.counts[m];
        const pk = key2(acct, p.code);
        const old = await get(S.posts.get(pk));
        const rec = mergePostRecord(old, { ...v, key: pk, acct }, p.countsAt || t, 'v1');
        if (!old) { rec.addedAt = p.firstSeen || t; sum.posts++; }
        S.posts.put(rec);
        const mk = key3(acct, p.code, kind);
        const m = await get(S.members.get(mk));
        const inc = { status: p.gone ? 'unknown' : 'present', firstSeen: p.firstSeen || 0, lastSeen: p.gone ? 0 : (p.lastSeen || 0) };
        if (!m) sum.members++;
        S.members.put(mergeMember(m, inc, acct, p.code, kind));
        if ((p.tags && p.tags.length) || p.memo) {
          const nk = key2(acct, p.code);
          const cur = await get(S.notes.get(nk));
          const nn = mergeNote(cur, { tags: p.tags || [], memo: p.memo || '' }, acct, p.code, `v1 ${kind === 'saved' ? '저장됨' : '좋아요'} 메모`);
          if (nn) { nn.updatedAt = t; S.notes.put(nn); }
          const after = nn || cur;
          if (after && after.tags.length) sum.tagged++;
          if (after && after.memoConflicts && after.memoConflicts.length) sum.conflicts++;
          if (p.memo) sum.memos++;
        }
      }
    }
    S.meta.put({ k: 'migrationV1', v: { at: t, summary: sum } });
    return sum;
  });
}

// 격리된 기존 자료를 실제 계정에 연결 (사용자가 확인한 뒤)
export function linkLegacy(db, { toAcct, t, reqId }) {
  return run(db, ['posts', 'members', 'notes', 'reqs'], 'readwrite', (S, get) => once(S, get, reqId, t, async () => {
    if (toAcct === LEGACY) return { ok: false, error: '계정을 골라 주세요' };
    const sum = { posts: 0, members: 0, notes: 0 };
    for (const p of await byIndex(S, get, 'posts', 'acct', LEGACY)) {
      const k = key2(toAcct, p.code);
      const cur = await get(S.posts.get(k));
      if (!cur) { S.posts.put({ ...p, key: k, acct: toAcct }); sum.posts++; }
      else {
        const merged = mergePostRecord(cur, { ...p, key: k, acct: toAcct, counts: (p.countsAt || 0) > (cur.countsAt || 0) ? p.counts : {} }, Math.max(cur.updatedAt || 0, 1), 'v1');
        merged.addedAt = Math.min(cur.addedAt || Infinity, p.addedAt || Infinity);
        if (!isFinite(merged.addedAt)) merged.addedAt = t;
        if ((p.countsAt || 0) <= (cur.countsAt || 0)) { merged.counts = cur.counts; merged.countsAt = cur.countsAt; }
        S.posts.put(merged);
      }
      S.posts.delete(p.key);
    }
    for (const m of await byIndex(S, get, 'members', 'acct', LEGACY)) {
      const k = key3(toAcct, m.code, m.kind);
      const cur = await get(S.members.get(k));
      S.members.put(cur ? mergeMember(cur, m, toAcct, m.code, m.kind) : { ...m, key: k, acct: toAcct, order: null });
      if (!cur) sum.members++;
      S.members.delete(m.key);
    }
    for (const n of await byIndex(S, get, 'notes', 'acct', LEGACY)) {
      const k = key2(toAcct, n.code);
      const cur = await get(S.notes.get(k));
      const nn = mergeNote(cur, n, toAcct, n.code, '기존(v1) 자료 메모');
      if (nn) { nn.updatedAt = t; S.notes.put(nn); sum.notes++; }
      S.notes.delete(n.key);
    }
    return { ok: true, ...sum };
  }));
}

// ---------- 백업·복원 ----------
export const BACKUP_FORMAT = 'tsj2-backup';
export function exportAll(db) {
  return run(db, ['accounts', 'posts', 'members', 'notes'], 'readonly', async (S, get) => ({
    format: BACKUP_FORMAT, version: 1, exportedAt: Date.now(),
    accounts: await get(S.accounts.getAll()),
    posts: await get(S.posts.getAll()),
    members: await get(S.members.getAll()),
    notes: await get(S.notes.getAll())
  }));
}
// 복원 전 검사·요약 (저장 안 함)
export function checkBackup(data) {
  if (!data || typeof data !== 'object') return { ok: false, error: 'JSON 형식이 아니에요' };
  if (data.format !== BACKUP_FORMAT) return { ok: false, error: '이 확장의 v2 백업 파일이 아니에요' };
  if (data.version !== 1) return { ok: false, error: `지원하지 않는 백업 버전(${data.version})이에요` };
  for (const k of ['accounts', 'posts', 'members', 'notes']) if (!Array.isArray(data[k])) return { ok: false, error: `${k} 항목이 없어요` };
  if (data.posts.length > 200000) return { ok: false, error: '너무 큰 파일이에요' };
  const okPost = data.posts.filter((p) => p && isCode(p.code) && typeof p.acct === 'string').length;
  return {
    ok: true, exportedAt: data.exportedAt,
    summary: { accounts: data.accounts.length, posts: okPost, badPosts: data.posts.length - okPost, members: data.members.length, notes: data.notes.length, tagged: data.notes.filter((n) => n && n.tags && n.tags.length).length }
  };
}
// 병합 복원: 지우지 않음, 같은 파일을 여러 번 넣어도 중복 없음
export function importBackup(db, data, t) {
  const chk = checkBackup(data);
  if (!chk.ok) return Promise.resolve(chk);
  return run(db, ['accounts', 'posts', 'members', 'notes'], 'readwrite', async (S, get) => {
    const sum = { posts: 0, members: 0, notes: 0 };
    for (const a of data.accounts) if (a && typeof a.id === 'string') {
      const cur = await get(S.accounts.get(a.id));
      S.accounts.put({ ...(a || {}), ...(cur || {}), id: a.id, username: (cur && cur.username) || a.username || '' });
    }
    for (const p of data.posts) {
      if (!p || !isCode(p.code) || typeof p.acct !== 'string') continue;
      const k = key2(p.acct, p.code);
      const cur = await get(S.posts.get(k));
      if (!cur) { const { thumbsAt, thumbsTried, vidsAt, vidsTried, vidsBytes, ...clean } = p; S.posts.put({ ...clean, key: k }); sum.posts++; continue; }   // 보관본 표시는 이 설치에 실제 파일이 있을 때만
      if ((p.updatedAt || 0) > (cur.updatedAt || 0)) {
        const m = mergePostRecord(cur, { ...p, key: k, counts: (p.countsAt || 0) > (cur.countsAt || 0) ? p.counts : {} }, p.updatedAt, p.countsSrc || 'backup');
        if ((p.countsAt || 0) <= (cur.countsAt || 0)) { m.counts = cur.counts; m.countsAt = cur.countsAt; }
        m.addedAt = Math.min(cur.addedAt || Infinity, p.addedAt || Infinity);
        S.posts.put(m);
      }
    }
    for (const m of data.members) {
      if (!m || !isCode(m.code) || !KINDS.includes(m.kind) || typeof m.acct !== 'string') continue;
      const k = key3(m.acct, m.code, m.kind);
      const cur = await get(S.members.get(k));
      S.members.put(cur ? mergeMember(cur, m, m.acct, m.code, m.kind) : { ...m, key: k });
      if (!cur) sum.members++;
    }
    for (const n of data.notes) {
      if (!n || !isCode(n.code) || typeof n.acct !== 'string') continue;
      const k = key2(n.acct, n.code);
      const cur = await get(S.notes.get(k));
      const nn = mergeNote(cur, n, n.acct, n.code, '백업 파일 메모');
      if (nn) { nn.updatedAt = t; S.notes.put(nn); sum.notes++; }
    }
    return { ok: true, ...sum };
  });
}

export function clearAllForTest(db) { return run(db, ALL, 'readwrite', (S) => { for (const s of ALL) S[s].clear(); }); }
