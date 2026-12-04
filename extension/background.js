/*
 * 파일: background.js
 * PC 경로: D:\Claude_모든작업\하위도메인_만들기\불편함_해결책_ai_auto_lab\스레드앱_저장_정리\크롬확장_스레드\v2.8\background.js
 *          (대표님 설치본: ...\크롬확장_스레드\v2.7\background.js 에 덮어씀 · 확장 ID 유지)
 * 버전: v2.8 (v2.0 새로 작성 + 실타래 + 스레드 같은 카드·사진·주제 + 영상 보관·반응 줄·글꼴 + ThreadKeep 마크·로딩 + 온보딩 가이드 + 여러 글 한꺼번에)
 * v2.8 (2026-12-04 15:40): 설정 값 읽기·쓰기(pref.get/pref.set, 정해진 키만) · 보관 영상 지우기(videos.clear) · 영상 전체 한도(기본 2GB, 넘으면 새 영상 안 받음) · 스레드 응답 오류로 멈추면 6시간 쉬기 표시(coolUntil)
 * v2.6 (2026-12-03 13:20): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.5 (2026-12-03 12:40): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.4 (2026-12-03 12:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.3 (2026-12-03 07:45): 작은 사진 다음에 영상 파일(가장 작은 화질, 하나 최대 80MB)도 보관 · videos.status/run/keep 명령
 * v2.2 (2026-12-02 22:10): 수집이 끝나면 사진마다 작은 보관본(가로 360px JPEG)을 만들어 저장 · thumbs.status/thumbs.run 명령 추가
 * 작성: 2026-12-02 17:35 (KST) · Claude로 제작
 * 대화 주소: https://claude.ai/code/session_01VoK9EDnpR8dzMXaHbZaf5E
 * 하는 일 (서비스 워커):
 *   - 확장 아이콘 → 자료실 탭 열기 (이미 열려 있으면 그 탭으로)
 *   - 자료실의 변경 명령(tag.add 등)을 받아 IndexedDB 트랜잭션으로 저장 → 끝난 뒤에만 성공 응답 → 열린 자료실에 변경 알림
 *   - 수집 작업: 작은 스레드 창을 열고, 그 창의 bridge.js 가 보내는 페이지를 검증해 반영, 끝나면 창 닫기
 *   - 기존 v1 자료 이전, 백업·복원
 *   - 스레드 페이지에서 오는 메시지는 신뢰하지 않음: 작업 창에서 온 것만, 검증한 값만 저장
 * v2.2 (2026-12-02 21:55): 작은 사진 만들기 — 수집·타래가 끝나면 사진 있는 글의 앞 4장을 가로 360px JPEG로 만들어 보관
 *   (사진 주소가 살아 있을 때만 가능, 한 장씩 천천히). 자료실 설정에서 상태 보기·지금 만들기
 * v2.1 (2026-12-02 19:30): 타래 가져오기 작업 — 타래가 있는 글의 페이지를 작은 창에서 하나씩 열어(글 사이 2.5~4초)
 *   같은 타래 ID·같은 작성자의 조각만 저장. 실패한 글은 건너뛰고 계속, 로그인 화면이면 멈춤, 취소 가능
 */
import * as D from './db.js';
import * as J from './jobs.js';
import { validatePage, validatePost, cleanThread, LEGACY, isAcct, KINDS, safeThreadsUrl, postUrl } from './logic.js';

let dbp = null;
const db = () => dbp || (dbp = D.openDB(indexedDB));
const LIB = chrome.runtime.getURL('library.html');
const now = () => Date.now();
const uid = () => `${now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

// ---------- 자료실 탭 ----------
async function openLibrary() {
  const s = await chrome.storage.session.get('libTab');
  if (s.libTab) {
    try {
      const tab = await chrome.tabs.get(s.libTab);
      if (tab && tab.url && tab.url.startsWith(LIB)) {
        await chrome.tabs.update(tab.id, { active: true });
        await chrome.windows.update(tab.windowId, { focused: true });
        return;
      }
    } catch (e) { /* 닫힘 */ }
  }
  const tab = await chrome.tabs.create({ url: LIB });
  await chrome.storage.session.set({ libTab: tab.id });
}
chrome.action.onClicked.addListener(() => { openLibrary(); });

function broadcast(evt) { chrome.runtime.sendMessage({ evt: true, ...evt }).catch(() => {}); }

// ---------- 작은 사진 ----------
let thumbBusy = false;
async function makeThumb(url) {
  const r = await fetch(url, { credentials: 'omit' });
  if (!r.ok) throw new Error('http ' + r.status);
  const bmp = await createImageBitmap(await r.blob());
  const scale = Math.min(1, 360 / bmp.width);
  const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
  const c = new OffscreenCanvas(w, h);
  c.getContext('2d').drawImage(bmp, 0, 0, w, h);
  return c.convertToBlob({ type: 'image/jpeg', quality: 0.75 });
}
async function pumpThumbs(acct) {
  if (thumbBusy || !isAcct(acct)) return;
  thumbBusy = true;
  try {
    const d = await db();
    for (let round = 0; round < 200; round++) {
      const { items } = await D.needThumbs(d, { acct, limit: 10 });
      if (!items.length) break;
      for (const it of items) {
        const blobs = [];
        for (const u of it.urls) {
          try { blobs.push(await makeThumb(u)); } catch (e) { blobs.push(null); }   // 만료·차단된 사진은 건너뜀
          await new Promise((r) => setTimeout(r, 120));
        }
        await D.putThumbs(d, { acct, code: it.code, blobs, t: now() });
      }
      broadcast({ type: 'thumbs', acct });
    }
  } finally { thumbBusy = false; }
}

// ---------- 영상 보관 (v2.3) ----------
let vidBusy = false;
const VID_MAX = 80 * 1024 * 1024;   // 영상 하나 최대 80MB (넘으면 건너뜀)
async function fetchVideo(url) {
  const r = await fetch(url, { credentials: 'omit' });
  if (!r.ok) throw new Error('http ' + r.status);
  const len = Number(r.headers.get('content-length') || 0);
  if (len > VID_MAX) { try { r.body && r.body.cancel(); } catch (e) { /* 무시 */ } throw new Error('너무 큼'); }
  const b = await r.blob();
  if (b.size > VID_MAX || b.size < 100) throw new Error('크기');
  return b.type ? b : new Blob([b], { type: 'video/mp4' });
}
async function videoKeep() { const v = await D.getMeta(await db(), 'videoKeep'); return v !== false; }
// v2.8: 영상 전체 한도 (MB, 0 = 제한 없음, 기본 2048)
async function vidCapBytes() { const v = await D.getMeta(await db(), 'vidCapMB'); const mb = typeof v === 'number' ? v : 2048; return mb > 0 ? mb * 1048576 : Infinity; }
async function pumpVideos(acct) {
  if (vidBusy || !isAcct(acct) || !(await videoKeep())) return;
  vidBusy = true;
  try {
    const d = await db();
    for (let round = 0; round < 400; round++) {
      if (!(await videoKeep())) break;
      const { items } = await D.needVideos(d, { acct, limit: 3 });
      if (!items.length) break;
      if ((await D.videoBytesAll(d)) >= (await vidCapBytes())) { await D.setMeta(d, 'vidCapHit', now()); break; }   // v2.8: 전체 한도
      for (const it of items) {
        const got = [];
        for (const v of it.list) {
          try { got.push({ i: v.i, blob: await fetchVideo(v.vu) }); } catch (e) { /* 만료·차단·너무 큼은 건너뜀 */ }
          await new Promise((r) => setTimeout(r, 400));
        }
        await D.putVideos(d, { acct, code: it.code, items: got, t: now() });
      }
      broadcast({ type: 'videos', acct });
    }
  } finally { vidBusy = false; }
}
async function pumpMedia(acct) { await pumpThumbs(acct); await pumpVideos(acct); }

// ---------- 수집 창 ----------
async function jobTabs() { return (await chrome.storage.session.get('jobTabs')).jobTabs || {}; }
async function setJobTab(tabId, v) { const m = await jobTabs(); if (v) m[tabId] = v; else delete m[tabId]; await chrome.storage.session.set({ jobTabs: m }); }

async function closeJobWindow(jobId) {
  const m = await jobTabs();
  for (const [tabId, v] of Object.entries(m)) {
    if (v.jobId !== jobId) continue;
    await setJobTab(tabId, null);
    if (v.winId) { try { await chrome.windows.remove(v.winId); } catch (e) { /* 이미 닫힘 */ } }
  }
}
async function finishJob(jobId, reason, msg) {
  const d = await db();
  const job = await J.endJob(d, { jobId, reason, msg, t: now() });
  if (/스레드 응답 오류|http (4\d\d|5\d\d)/.test(String(msg || ''))) await D.setMeta(d, 'coolUntil', now() + 6 * 3600 * 1000);   // v2.8: 오류로 멈추면 6시간 쉬기 권함
  setTimeout(() => closeJobWindow(jobId), 900);
  if (job) { broadcast({ type: 'job', job: slimJob(job) }); if (job.acct) { broadcast({ type: 'changed', acct: job.acct, all: true }); setTimeout(() => pumpMedia(job.acct), 1500); } }
  return job;
}
const slimJob = (j) => j && ({ id: j.id, kind: j.kind, mode: j.mode, status: j.status, acct: j.acct, acctName: j.acctName, total: j.total, newCount: j.newCount, pages: j.pages, missing: j.missing, startedAt: j.startedAt, endedAt: j.endedAt, reason: j.reason, msg: j.msg, done: j.done, failed: j.failed, idx: j.idx });

// ---------- 타래 작업: 다음 글로 ----------
const pause = () => 2500 + Math.round(Math.random() * 1500);
async function threadNext(jobId) {
  const d = await db();
  const job = await D.getJob(d, jobId);
  if (!job || job.status !== 'running') return;
  if (job.idx >= job.queue.length) { await finishJob(jobId, 'done', `타래 ${job.done}편 가져옴${job.failed ? ` · 못 가져온 글 ${job.failed}편` : ''}`); return; }
  const m = await jobTabs();
  const ent = Object.entries(m).find(([, v]) => v.jobId === jobId);
  if (!ent) return;
  try { await chrome.tabs.update(Number(ent[0]), { url: job.queue[job.idx].href }); } catch (e) { await finishJob(jobId, 'error', '수집 창을 찾지 못했어요'); }
}
async function threadStep(jobId, ok, failMsg) {
  const d = await db();
  const job = await D.getJob(d, jobId);
  if (!job || job.status !== 'running') return job;
  if (ok) job.done++; else { job.failed++; job.lastFail = failMsg || ''; }
  job.idx++;
  job.total = job.queue.length;
  job.heartbeatAt = now();
  await D.putJob(d, job);
  broadcast({ type: 'job', job: slimJob(job) });
  setTimeout(() => threadNext(jobId), pause());
  return job;
}

chrome.windows.onRemoved.addListener(async (winId) => {
  const m = await jobTabs();
  for (const [tabId, v] of Object.entries(m)) if (v.winId === winId) { await setJobTab(tabId, null); finishJob(v.jobId, 'closed', '수집 창이 닫혀서 멈췄어요'); }
});

// ---------- 명령 ----------
const PREF_KEYS = ['consent', 'vidCapMB', 'updOn', 'updCheckAt', 'updLatest', 'updSeen', 'coolUntil'];   // v2.8: 자료실이 읽고 쓸 수 있는 설정
const LIB_CMDS = {
  async state() {
    const d = await db();
    await J.sweepStale(d, now());
    const accounts = await D.listAccounts(d);
    const jobs = (await D.allJobs(d)).sort((a, b) => b.startedAt - a.startedAt).slice(0, 12).map(slimJob);
    const legacy = await D.loadAccount(d, LEGACY);
    const v1 = await chrome.storage.local.get(['tsj_ref_v1_saved', 'tsj_ref_v1_liked']);
    const v1Count = KINDS.reduce((n, k) => n + Object.keys((v1['tsj_ref_v1_' + k] || {}).posts || {}).length, 0);
    return { ok: true, accounts, jobs, legacyCount: legacy.posts.length, migration: await D.getMeta(d, 'migrationV1'), v1Count };
  },
  async load({ acct }) { if (!isAcct(acct)) return { ok: false, error: '계정' }; return { ok: true, ...(await D.loadAccount(await db(), acct)) }; },
  async loadCodes({ acct, codes }) { return { ok: true, items: await D.loadCodes(await db(), acct, (codes || []).slice(0, 2000)) }; },
  async 'tag.add'(m) { return D.tagAdd(await db(), { acct: m.acct, codes: m.codes || [], tags: m.tags || [], t: now(), reqId: m.reqId }); },
  async 'tag.remove'(m) { return D.tagRemove(await db(), { acct: m.acct, codes: m.codes || [], tags: m.tags || [], t: now(), reqId: m.reqId }); },
  async 'tag.rename'(m) { return D.tagRename(await db(), { acct: m.acct, from: m.from, to: m.to, t: now(), reqId: m.reqId }); },
  async 'tag.delete'(m) { return D.tagDelete(await db(), { acct: m.acct, tag: m.tag, t: now(), reqId: m.reqId }); },
  async 'memo.update'(m) { return D.memoUpdate(await db(), { acct: m.acct, code: m.code, memo: m.memo, baseVer: m.baseVer, t: now(), reqId: m.reqId }); },
  async 'memo.resolve'(m) { return D.memoResolve(await db(), { acct: m.acct, code: m.code, keepIndex: m.keepIndex, t: now(), reqId: m.reqId }); },
  async 'job.start'({ kind, mode }) {
    if (!KINDS.includes(kind)) return { ok: false, error: '보관함 종류' };
    const d = await db();
    await J.sweepStale(d, now());
    const r = await J.startJob(d, { id: uid(), kind, mode, t: now() });
    if (!r.ok) return r;
    try {
      const w = await chrome.windows.create({ url: `https://www.threads.com/${kind}`, type: 'popup', focused: true, width: 560, height: 900 });
      const tabId = w.tabs && w.tabs[0] && w.tabs[0].id;
      await setJobTab(tabId, { jobId: r.job.id, winId: w.id, kind });
    } catch (e) {
      await J.endJob(d, { jobId: r.job.id, reason: 'error', msg: '스레드 창을 열지 못했어요', t: now() });
      return { ok: false, error: '스레드 창을 열지 못했어요' };
    }
    broadcast({ type: 'job', job: slimJob(r.job) });
    return { ok: true, job: slimJob(r.job) };
  },
  async 'thread.start'({ acct, codes }) {
    if (!isAcct(acct)) return { ok: false, error: '계정을 먼저 골라 주세요' };
    const d = await db();
    await J.sweepStale(d, now());
    if ((await D.allJobs(d)).some((j) => j.status === 'running' && j.kind === 'thread')) return { ok: false, error: '이미 타래를 가져오는 중이에요' };
    const queue = (await D.threadTargets(d, { acct, codes: Array.isArray(codes) ? codes.slice(0, 2000) : null }))
      .map((p) => ({ ...p, href: safeThreadsUrl(p.href) || postUrl(p.author, p.code) })).filter((p) => p.href);
    if (!queue.length) return { ok: false, error: '가져올 타래가 없어요' };
    const job = { id: uid(), kind: 'thread', mode: 'thread', status: 'running', acct, queue, idx: 0, done: 0, failed: 0, total: queue.length, startedAt: now(), heartbeatAt: now(), reason: '', msg: '' };
    await D.putJob(d, job);
    try {
      const w = await chrome.windows.create({ url: queue[0].href, type: 'popup', focused: true, width: 560, height: 900 });
      await setJobTab(w.tabs[0].id, { jobId: job.id, winId: w.id, kind: 'thread' });
    } catch (e) {
      await J.endJob(d, { jobId: job.id, reason: 'error', msg: '스레드 창을 열지 못했어요', t: now() });
      return { ok: false, error: '스레드 창을 열지 못했어요' };
    }
    broadcast({ type: 'job', job: slimJob(job) });
    return { ok: true, job: slimJob(job) };
  },
  async 'job.cancel'({ jobId }) { const j = await finishJob(jobId, 'cancelled', '사용자가 취소했어요'); return { ok: true, job: slimJob(j) }; },
  async 'migrate.v1'() {
    const d = await db();
    const v = await chrome.storage.local.get(['tsj_ref_v1_saved', 'tsj_ref_v1_liked']);
    const refs = { saved: v.tsj_ref_v1_saved, liked: v.tsj_ref_v1_liked };
    if (!refs.saved && !refs.liked) return { ok: false, error: '이 확장 안에 기존(v1) 자료가 없어요. v1에서 받은 💾 백업 파일로 가져올 수 있어요.' };
    await D.setMeta(d, 'v1backup_' + now(), refs);                // 바꾸기 전 원본 보관 (v1 저장소는 건드리지 않음)
    const sum = await D.migrateV1(d, { refs, t: now() });
    broadcast({ type: 'changed', acct: LEGACY, all: true });
    return { ok: true, summary: sum };
  },
  async 'migrate.v1file'({ data }) {
    if (!data || data.type !== 'reference' || !data.data) return { ok: false, error: 'v1 확장의 [💾 백업]으로 받은 파일이 아니에요' };
    const d = await db();
    const refs = { saved: data.data.saved, liked: data.data.liked };
    await D.setMeta(d, 'v1backup_' + now(), refs);
    const sum = await D.migrateV1(d, { refs, t: now() });
    broadcast({ type: 'changed', acct: LEGACY, all: true });
    return { ok: true, summary: sum };
  },
  async 'legacy.link'({ toAcct, reqId }) {
    if (!isAcct(toAcct) || toAcct === LEGACY) return { ok: false, error: '연결할 계정을 골라 주세요' };
    const r = await D.linkLegacy(await db(), { toAcct, t: now(), reqId });
    broadcast({ type: 'changed', acct: toAcct, all: true });
    broadcast({ type: 'changed', acct: LEGACY, all: true });
    return r;
  },
  async 'thumbs.status'({ acct }) { if (!isAcct(acct)) return { ok: false }; const r = await D.needThumbs(await db(), { acct, limit: 0 }); return { ok: true, need: r.need, have: r.have, withImgs: r.withImgs, busy: thumbBusy }; },
  async 'thumbs.run'({ acct }) { if (!isAcct(acct)) return { ok: false, error: '계정' }; pumpThumbs(acct); return { ok: true }; },
  async 'videos.status'({ acct }) { if (!isAcct(acct)) return { ok: false }; const r = await D.needVideos(await db(), { acct, limit: 0 }); return { ok: true, need: r.need, have: r.have, withVid: r.withVid, bytes: r.bytes, busy: vidBusy, keep: await videoKeep() }; },
  async 'videos.run'({ acct }) { if (!isAcct(acct)) return { ok: false, error: '계정' }; if (!(await videoKeep())) return { ok: false, error: '영상 보관이 꺼져 있어요' }; pumpVideos(acct); return { ok: true }; },
  async 'videos.clear'() { const r = await D.clearVideos(await db(), { t: now() }); await D.setMeta(await db(), 'vidCapHit', 0); broadcast({ type: 'videos', all: true }); return r; },
  async 'videos.total'() { return { ok: true, bytes: await D.videoBytesAll(await db()), capMB: (await D.getMeta(await db(), 'vidCapMB')) ?? 2048, capHit: (await D.getMeta(await db(), 'vidCapHit')) || 0 }; },
  async 'pref.get'() { const d = await db(); const o = { ok: true }; for (const k of PREF_KEYS) o[k] = await D.getMeta(d, k); return o; },
  async 'pref.set'({ k, v }) { if (!PREF_KEYS.includes(k)) return { ok: false, error: '키' }; if (k === 'vidCapMB' && !(typeof v === 'number' && v >= 0 && v <= 100000)) return { ok: false, error: '값' }; await D.setMeta(await db(), k, v); return { ok: true }; },
  async 'videos.keep'({ on }) { await D.setMeta(await db(), 'videoKeep', !!on); return { ok: true, keep: !!on }; },
  async export() { return { ok: true, data: await D.exportAll(await db()) }; },
  async 'import.check'({ data }) { return D.checkBackup(data); },
  async import({ data }) {
    const r = await D.importBackup(await db(), data, now());
    if (r.ok) broadcast({ type: 'changed', all: true });
    return r;
  }
};

const PAGE_CMDS = {
  async 'job.who'(m, sender) {
    const v = (await jobTabs())[sender.tab.id];
    if (!v) return null;
    const job = await D.getJob(await db(), v.jobId);
    if (!job || job.status !== 'running') return null;
    if (job.kind === 'thread') { const t = job.queue[job.idx]; return t ? { jobId: job.id, kind: 'thread', mode: 'thread', target: t, n: job.idx + 1, total: job.queue.length } : null; }
    return { jobId: job.id, kind: job.kind, mode: job.mode };
  },
  async 'job.page'(m, sender) {
    const v = (await jobTabs())[sender.tab.id];
    if (!v || v.jobId !== m.jobId) return { ok: false, stop: true };
    const page = validatePage(m.page);
    if (!page) return { ok: false, stop: false };
    const r = await J.onPage(await db(), { jobId: m.jobId, page, t: now() });
    if (r.ok) {
      broadcast({ type: 'job', job: slimJob(r.job) });
      broadcast({ type: 'changed', acct: r.job.acct, codes: page.posts.map((p) => p.code) });
    }
    return { ok: r.ok, stop: r.stop, ended: r.ended, reason: r.reason, total: r.job && r.job.total };
  },
  async 'job.hb'(m, sender) {
    const v = (await jobTabs())[sender.tab.id];
    if (!v || v.jobId !== m.jobId) return { status: 'none' };
    return J.heartbeat(await db(), { jobId: m.jobId, t: now() });
  },
  async 'thread.result'(m, sender) {
    const v = (await jobTabs())[sender.tab.id];
    if (!v || v.jobId !== m.jobId) return { ok: false };
    const d = await db();
    const job = await D.getJob(d, m.jobId);
    if (!job || job.status !== 'running' || job.kind !== 'thread') return { ok: false };
    const want = job.queue[job.idx];
    if (!want || want.code !== m.code) return { ok: false };                  // 다른 글 응답은 버림
    const target = validatePost((m.parts || []).find((p) => p && p.code === want.code));
    let saved = false;
    if (target) {
      const parts = target.threadId ? cleanThread(target, m.parts) : null;
      if (parts && parts.length) { await D.setThread(d, { acct: job.acct, code: want.code, parts, t: now() }); saved = true; }
      else if (!target.threadId || (target.threadLen || 1) <= 1) {
        // 지금은 타래가 없는 글(이어진 글이 지워짐 등) → 한 개짜리로 확정해 계속 "안 가져옴"으로 남지 않게
        await D.setThread(d, { acct: job.acct, code: want.code, parts: [{ code: target.code, pos: 1, text: target.text, imgs: target.imgs, video: target.video, date: target.date }], t: now(), single: true });
        saved = true;
      }
      await D.updateCounts(d, { acct: job.acct, post: target, t: now() });     // 숫자·본문만 최신화 (소속은 안 건드림)
      broadcast({ type: 'changed', acct: job.acct, codes: [want.code] });
    }
    await threadStep(m.jobId, saved, saved ? '' : '타래를 찾지 못함');
    return { ok: true };
  },
  async 'thread.fail'(m, sender) {
    const v = (await jobTabs())[sender.tab.id];
    if (!v || v.jobId !== m.jobId) return { ok: false };
    if (m.reason === 'login') { await finishJob(m.jobId, 'login', '스레드 로그인이 필요해요'); return { ok: true }; }
    await threadStep(m.jobId, false, String(m.msg || '').slice(0, 100));
    return { ok: true };
  },
  async 'job.end'(m, sender) {
    const v = (await jobTabs())[sender.tab.id];
    if (!v || v.jobId !== m.jobId) return { ok: false };
    const ok = ['done', 'stuck', 'error', 'login', 'navigated', 'cancelled'];
    const j = await finishJob(m.jobId, ok.includes(m.reason) ? m.reason : 'error', String(m.msg || '').slice(0, 200));
    return { ok: true, status: j && j.status };
  }
};

chrome.runtime.onMessage.addListener((msg, sender, send) => {
  if (!msg || typeof msg.cmd !== 'string') return false;
  const fromLib = sender.url && sender.url.startsWith(LIB);
  const fromThreads = sender.tab && /^https:\/\/www\.threads\.(com|net)\//.test(sender.url || '');
  const h = fromLib ? LIB_CMDS[msg.cmd] : fromThreads ? PAGE_CMDS[msg.cmd] : null;
  if (!h) { send({ ok: false, error: '허용되지 않은 요청' }); return false; }
  Promise.resolve().then(() => h(msg, sender)).then((r) => {
    send(r);
    // 태그·메모가 바뀌면 열린 모든 자료실에 알림 (다른 탭 화면도 맞춤)
    if (fromLib && /^(tag|memo)\./.test(msg.cmd) && r && r.codes && r.codes.length && !r.duplicate) broadcast({ type: 'changed', acct: msg.acct, codes: r.codes });
  }, (e) => send({ ok: false, error: String((e && e.message) || e) }));
  return true;
});
