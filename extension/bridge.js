/*
 * 파일: bridge.js
 * PC 경로: D:\Claude_모든작업\하위도메인_만들기\불편함_해결책_ai_auto_lab\스레드앱_저장_정리\크롬확장_스레드\v2.8\bridge.js
 *          (대표님 설치본: ...\크롬확장_스레드\v2.7\bridge.js 에 덮어씀 · 확장 ID 유지)
 * 버전: v2.6 (v2.0 새 파일 + 실타래 + 스레드 같은 카드·사진·주제 + 영상 보관·반응 줄·글꼴 + ThreadKeep 마크·로딩 + 온보딩 가이드 + 여러 글 한꺼번에)
 * v2.6 (2026-12-03 13:20): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.5 (2026-12-03 12:40): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.4 (2026-12-03 12:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.3 (2026-12-03 08:00): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.2 (2026-12-02 22:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * 작성: 2026-12-02 17:50 (KST) · Claude로 제작
 * 대화 주소: https://claude.ai/code/session_01VoK9EDnpR8dzMXaHbZaf5E
 * 하는 일 (스레드 페이지, 확장 쪽 격리 영역):
 *   - 이 탭이 백그라운드가 연 "수집 창"일 때만 동작. 아니면 아무것도 안 함 (평소 스레드 사용에 영향 없음)
 *   - inject.js 가 읽은 목록 응답(이 작업의 보관함 종류만)을 순서대로 백그라운드에 넘김 (하나씩, 응답 기다림)
 *   - 사람 속도로 스크롤 (한 번에 0.7~0.85화면, 0.3~0.6초 랜덤). 맨 아래에서 다음 글을 기다림
 *   - 멈추는 경우: 끝까지 받음 / 새 글 방식에서 아는 글 10개 연속 / 취소 / 로그인 화면 / 화면 이동 / 오류 응답 / 더 안 불러와짐
 *   - 이 창에 작은 진행 표시
 * v2.1 (2026-12-02 19:40): 타래 작업 — 글 페이지에서 그 글과 같은 타래의 조각(첫 화면 응답 + 이어서 오는 응답)을 모아 백그라운드에 보냄.
 *   목표 글이 15초 안에 안 보이면 실패로 넘김(삭제·비공개일 수 있음), 로그인 화면이면 멈춤
 */
(() => {
  'use strict';
  if (window.__tsjBridge) return;
  window.__tsjBridge = true;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const send = (m) => chrome.runtime.sendMessage(m).catch(() => null);
  let job = null;
  let stop = false;
  let endedByServer = false;
  let apiError = '';
  let total = 0;
  const queue = [];
  const seenPages = new Set();
  let pumping = false;
  let badge = null;

  function showBadge(text) {
    if (!badge) {
      badge = document.createElement('div');
      badge.setAttribute('style', 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483647;background:#111;color:#fff;font:600 13px/1.4 -apple-system,"Malgun Gothic",sans-serif;padding:8px 14px;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.25)');
      document.documentElement.appendChild(badge);
    }
    badge.textContent = text;
  }

  async function pump() {
    if (pumping) return;
    pumping = true;
    try {
      while (queue.length && job) {
        const page = queue.shift();
        const r = await send({ cmd: 'job.page', jobId: job.jobId, page });
        if (!r) continue;
        if (typeof r.total === 'number') total = r.total;
        if (r.ended) endedByServer = true;
        if (r.stop) stop = true;
        showBadge(`자료실로 가져오는 중 · ${total}편${job.mode === 'new' ? ' (새 글)' : ''}`);
      }
    } finally { pumping = false; }
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.__tsj !== 1 || !job) return;
    const m = e.data;
    if (m.type === 'error') { apiError = String(m.msg || 'error').slice(0, 120); stop = true; return; }
    if (m.type !== 'list' || m.kind !== job.kind) return;
    const k = `${m.after || '-'}>${m.endCursor || '-'}>${(m.posts || []).map((p) => p && p.code).join(',')}`;
    if (seenPages.has(k)) return;                        // 같은 페이지가 두 번 오면(실시간 + 다시 받기) 한 번만
    seenPages.add(k);
    queue.push({ kind: m.kind, posts: m.posts, viewer: m.viewer, viewerName: m.viewerName, after: m.after, endCursor: m.endCursor, hasNext: m.hasNext, source: m.source });
    pump();
  });

  const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80;
  const isLogin = () => /^\/login/.test(location.pathname) || !!document.querySelector('input[type="password"]');

  async function end(reason, msg) {
    const j = job;
    if (!j) return;
    while (pumping || queue.length) { await pump(); await sleep(100); }
    job = null;
    showBadge(reason === 'done' ? `다 가져왔어요 · ${total}편` : `멈췄어요 · ${msg || reason}`);
    await send({ cmd: 'job.end', jobId: j.jobId, reason, msg });
  }

  async function runJob() {
    // 이전 버전(v1.x)이 같이 깔려 있으면 원래 목록을 숨겨 스크롤해도 안 불러와짐 → 수집 창에서만 v1 화면을 끔
    const st = document.createElement('style');
    st.textContent = '.tsj-orig-hide{display:block!important}.tsj-view,#tsj-tb,#tsj-ov,#tsj-selbar{display:none!important}';
    document.documentElement.appendChild(st);
    showBadge('자료실로 가져올 준비 중…');
    await sleep(1500);
    if (isLogin()) return end('login', '스레드 로그인이 필요해요');
    if (location.pathname !== '/' + job.kind) return end('navigated', '저장됨/좋아요 화면이 아니에요');
    window.postMessage({ __tsjReq: 'replay' }, location.origin);   // 첫 화면(첫 페이지) 응답 다시 받기
    await sleep(800);
    let lastHb = Date.now();
    let bottomWaits = 0;
    while (job && !stop) {
      if (location.pathname !== '/' + job.kind) return end('navigated', '수집 중에 화면이 바뀌었어요');
      if (isLogin()) return end('login', '스레드 로그인이 필요해요');
      if (Date.now() - lastHb > 5000) {
        lastHb = Date.now();
        const hb = await send({ cmd: 'job.hb', jobId: job.jobId });
        if (!hb || hb.status !== 'running') { job = null; showBadge('취소되었어요'); return; }
      }
      if (endedByServer && atBottom()) { await sleep(500); await pump(); return end('done'); }
      const y0 = window.scrollY;
      const h0 = document.documentElement.scrollHeight;
      window.scrollBy(0, Math.round(window.innerHeight * (0.7 + Math.random() * 0.15)));
      await sleep(300 + Math.round(Math.random() * 300));
      if (window.scrollY > y0 + 2) { bottomWaits = 0; continue; }
      // 맨 아래: 다음 글 기다림 (최대 약 6초)
      let grew = false;
      for (let i = 0; i < 30 && job && !stop; i++) {
        await sleep(200);
        if (document.documentElement.scrollHeight > h0 + 10) { grew = true; break; }
        if (endedByServer) break;
      }
      if (grew) { bottomWaits = 0; continue; }
      if (endedByServer) continue;
      if (++bottomWaits >= 3) return end('stuck', '더 불러와지지 않아요 (끝까지 확인 못 함)');
    }
    if (!job) return;
    if (apiError) return end('error', `스레드 응답 오류: ${apiError}`);
    return end('done');                                  // 새 글 방식에서 아는 글 연속 → 정상 종료
  }

  // ---------- 타래 작업 (글 페이지) ----------
  async function runThread(w) {
    const t = w.target;
    showBadge(`타래 가져오는 중 · ${w.n}/${w.total}`);
    const posts = new Map();
    let got = null;
    const onMsg = (e) => {
      if (e.source !== window || !e.data || e.data.__tsj !== 1) return;
      const m = e.data;
      if (!Array.isArray(m.posts)) return;
      for (const p of m.posts) if (p && p.code) posts.set(p.code, p);
      if (posts.has(t.code)) got = posts.get(t.code);
    };
    window.addEventListener('message', onMsg);
    window.postMessage({ __tsjReq: 'replay' }, location.origin);
    const t0 = Date.now();
    while (Date.now() - t0 < 15000) {
      await sleep(400);
      if (isLogin()) { window.removeEventListener('message', onMsg); return send({ cmd: 'thread.fail', jobId: w.jobId, code: t.code, reason: 'login' }); }
      if (got) {
        const len = got.threadLen || t.threadLen || 1;
        const same = [...posts.values()].filter((p) => got.threadId && p.threadId === got.threadId && p.author === got.author).length;
        if (same >= len || Date.now() - t0 > 6000) break;               // 다 모였거나, 좀 기다려도 더 안 오면 있는 만큼
        window.scrollBy(0, Math.round(window.innerHeight * 0.6));         // 뒤쪽 조각이 늦게 오는 경우 대비
      }
    }
    window.removeEventListener('message', onMsg);
    if (!got) return send({ cmd: 'thread.fail', jobId: w.jobId, code: t.code, msg: '글을 찾지 못했어요 (삭제·비공개일 수 있음)' });
    const parts = [...posts.values()].filter((p) => p.code === got.code || (got.threadId && p.threadId === got.threadId && p.author === got.author));
    showBadge(`타래 ${parts.length}개 가져옴 · ${w.n}/${w.total}`);
    return send({ cmd: 'thread.result', jobId: w.jobId, code: t.code, parts });
  }

  (async () => {
    const list = /^\/(saved|liked)$/.test(location.pathname);
    const post = /^\/@[^/]+\/post\/[^/?#]+/.test(location.pathname);
    if (!list && !post) return;
    const who = await send({ cmd: 'job.who' });
    if (!who || !who.jobId) return;
    if (who.kind === 'thread') {
      if (!post || !location.pathname.includes('/post/' + who.target.code)) { await sleep(3000); if (!location.pathname.includes('/post/' + who.target.code)) return send({ cmd: 'thread.fail', jobId: who.jobId, code: who.target.code, msg: '글 페이지가 열리지 않았어요' }); }
      runThread(who).catch((e) => send({ cmd: 'thread.fail', jobId: who.jobId, code: who.target.code, msg: String((e && e.message) || e) }));
      return;
    }
    if (!list) return;
    job = who;
    runJob().catch((e) => end('error', String((e && e.message) || e)));
  })();
})();
