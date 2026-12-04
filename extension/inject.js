/*
 * 파일: inject.js
 * PC 경로: D:\Claude_모든작업\하위도메인_만들기\불편함_해결책_ai_auto_lab\스레드앱_저장_정리\크롬확장_스레드\v2.8\inject.js
 *          (대표님 설치본: ...\크롬확장_스레드\v2.7\inject.js 에 덮어씀 · 확장 ID 유지)
 * 버전: v2.6 (v1.4 inject.js 를 고침 + 실타래 + 스레드 같은 카드·사진·주제 + 영상 보관·반응 줄·글꼴 + ThreadKeep 마크·로딩 + 온보딩 가이드 + 여러 글 한꺼번에)
 * v2.6 (2026-12-03 13:20): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.5 (2026-12-03 12:40): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.4 (2026-12-03 12:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.3 (2026-12-03 07:35): 영상이면 여러 화질 중 가장 작은 영상 주소(vu)도 보냄
 * 작성: 2026-12-02 17:00 (KST) · Claude로 제작
 * 대화 주소: https://claude.ai/code/session_01VoK9EDnpR8dzMXaHbZaf5E
 * 하는 일: 스레드가 스스로 받아오는 응답을 옆에서 읽기만 함 (우리가 요청을 보내지 않음) → postMessage
 * v2.2 (2026-12-02 21:40): 사진마다 크기(가로·세로)와 영상 여부(media)를 함께 보냄 → 자료실에서 스레드처럼 원래 비율로 크게 보여줌
 * v2.1 (2026-12-02 19:20): 타래 정보(self_thread_info: 타래 ID·몇 번째·전체 개수)도 보냄 → 타래가 있는 글만 골라 글 페이지에서 나머지를 가져옴
 * 이번 버전 변경 (v1.4 → v2.0):
 *   - 로그인한 계정 ID(viewer, xdt_text_app_viewer.user.id)와 이름을 함께 보냄 → 계정별로 자료를 나눔
 *   - 페이지 이어짐 증거: 요청 커서(after)와 응답 끝 커서(end_cursor)를 보냄 → 첫 페이지부터 끝까지 빠짐없이 받았는지 확인
 *   - 숫자가 없으면 0이 아니라 null(미확인)
 *   - 스레드 구조가 바뀌면 조용히 아무것도 안 보냄 (자료실은 그대로 사용 가능)
 * 실행 위치: 페이지 자체(MAIN world), document_start. 이 파일이 보내는 메시지는 페이지 누구나 흉내 낼 수 있으므로
 *   받는 쪽(bridge.js·background.js)에서 반드시 검증함
 */
(() => {
  'use strict';
  if (window.__tsjInject) return;
  window.__tsjInject = true;

  const buf = [];
  const MAX_BUF = 300;
  function send(msg) {
    msg.__tsj = 1;
    buf.push(msg);
    if (buf.length > MAX_BUF) buf.shift();
    try { window.postMessage(msg, location.origin); } catch (e) { /* 무시 */ }
  }
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.__tsjReq !== 'replay') return;
    for (const m of buf) { try { window.postMessage(m, location.origin); } catch (er) { /* 무시 */ } }
    try { window.postMessage({ __tsj: 1, type: 'replayDone' }, location.origin); } catch (er) { /* 무시 */ }
  });

  // ---------- 글 정보 정리 ----------
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
  const plus = (a, b) => (a === null ? null : a + (b === null ? 0 : b));
  function firstUrl(iv) {
    const c = iv && iv.candidates;
    return c && c.length && c[0].url ? c[0].url : '';
  }
  function norm(p) {
    if (!p || !p.code || !p.pk) return null;
    const t = p.text_post_app_info || {};
    const u = p.user || {};
    let text = (p.caption && p.caption.text) || '';
    if (!text && t.text_fragments && t.text_fragments.fragments) text = t.text_fragments.fragments.map((f) => f.plaintext || '').join('');
    const imgs = [];
    const media = [];
    let video = !!(p.video_versions && p.video_versions.length);
    const one = (m) => {
      const c = m && m.image_versions2 && m.image_versions2.candidates && m.image_versions2.candidates[0];
      if (!c || !c.url) return;
      const v = !!(m.video_versions && m.video_versions.length);
      // v2.3: 영상이면 여러 화질 중 가장 작은 것(가로 기준, 같으면 앞쪽) 주소도 보냄
      let vu = '';
      if (v) { const vs = m.video_versions.filter((x) => x && x.url); vs.sort((a, b) => (num(a.width) || 1e9) - (num(b.width) || 1e9)); vu = vs.length ? vs[0].url : ''; }
      imgs.push(c.url);
      media.push({ u: c.url, w: num(c.width) || num(m.original_width), h: num(c.height) || num(m.original_height), v, vu });
      if (v) video = true;
    };
    if (p.carousel_media && p.carousel_media.length) for (const c of p.carousel_media) one(c);
    else one(p);
    return {
      pk: String(p.pk), code: p.code,
      author: u.username || '', avatar: u.profile_pic_url || '',
      date: num(p.taken_at) === null ? null : num(p.taken_at) * 1000,
      text: String(text).slice(0, 20000),
      counts: {
        like: num(p.like_count), reply: num(t.direct_reply_count),
        repost: plus(num(t.repost_count), num(t.quote_count)),  // 스레드 화면의 리포스트 숫자 = 리포스트 + 인용
        rp: num(t.repost_count), quote: num(t.quote_count), share: num(t.reshare_count)
      },
      imgs: imgs.slice(0, 10), media: media.slice(0, 10), video,
      topic: (t.tag_header && t.tag_header.display_name) || '',
      threadId: t.self_thread_info && t.self_thread_info.id ? String(t.self_thread_info.id) : null,
      threadPos: t.self_thread_info ? num(t.self_thread_info.post_position_in_self_thread) : null,
      threadLen: t.self_thread_info ? num(t.self_thread_info.self_thread_length) : null,
      unavailable: !!t.is_post_unavailable,
      saved: !!p.has_viewer_saved, liked: !!p.has_liked
    };
  }
  function countOnly(p) {
    const t = p.text_post_app_info || {};
    return {
      pk: String(p.pk), counts: {
        like: num(p.like_count), reply: num(t.direct_reply_count),
        repost: plus(num(t.repost_count), num(t.quote_count)), rp: num(t.repost_count), quote: num(t.quote_count), share: num(t.reshare_count)
      }
    };
  }

  // 목록(saved_media / liked_media) 찾기
  function findLists(root) {
    const out = [];
    (function walk(o, depth) {
      if (!o || typeof o !== 'object' || depth > 14) return;
      for (const k of Object.keys(o)) {
        const v = o[k];
        if ((k === 'saved_media' || k === 'liked_media') && v && Array.isArray(v.edges)) {
          const u = o.user || {};
          out.push({ kind: k === 'saved_media' ? 'saved' : 'liked', conn: v, viewer: u.id || u.pk ? String(u.id || u.pk) : null, viewerName: u.username || '' });
        } else if (v && typeof v === 'object') walk(v, depth + 1);
      }
    })(root, 0);
    return out;
  }
  function postsOfConn(conn, kind) {
    const posts = [];
    for (const e of conn.edges) {
      const items = (e && e.node && e.node.thread_items) || [];
      const cands = items.map((it) => it && it.post).filter(Boolean);
      if (!cands.length && e && e.node && e.node.code) cands.push(e.node);
      // 저장/좋아요한 그 글 고르기 (이어진 글 묶음이면 표시된 것), 없으면 마지막
      const pick = cands.find((p) => (kind === 'saved' ? p.has_viewer_saved : p.has_liked)) || cands[cands.length - 1];
      const n = norm(pick);
      if (n) posts.push(n);
    }
    return posts;
  }
  // 어떤 응답이든 글 객체(code + taken_at) 모으기 (글 페이지용)
  function allPosts(root) {
    const out = [];
    const seen = new Set();
    (function walk(o, depth) {
      if (!o || typeof o !== 'object' || depth > 18) return;
      if (o.code && o.pk && o.taken_at && o.text_post_app_info && !seen.has(o.code)) {
        seen.add(o.code);
        const n = norm(o);
        if (n) out.push(n);
      }
      for (const k in o) { const v = o[k]; if (v && typeof v === 'object') walk(v, depth + 1); }
    })(root, 0);
    return out;
  }
  // 숫자 갱신 응답: data.data.posts[{pk, like_count, text_post_app_info}]
  function findCountPosts(root) {
    const arr = root && root.data && root.data.data && root.data.data.posts;
    if (!Array.isArray(arr)) return [];
    return arr.filter((p) => p && p.pk && 'like_count' in p && !p.code).map(countOnly);
  }

  function handleJson(j, ctx) {
    if (!j || typeof j !== 'object') return;
    if (j.errors && ctx.listish) send({ type: 'error', msg: String((j.errors[0] && j.errors[0].message) || 'error').slice(0, 200) });
    const lists = findLists(j);
    if (lists.length) {
      for (const { kind, conn, viewer, viewerName } of lists) {
        const pi = conn.page_info || {};
        send({
          type: 'list', kind, source: ctx.source, reset: !ctx.after, after: ctx.after || null,
          endCursor: typeof pi.end_cursor === 'string' ? pi.end_cursor : null,
          hasNext: typeof pi.has_next_page === 'boolean' ? pi.has_next_page : null,
          viewer, viewerName, posts: postsOfConn(conn, kind)
        });
      }
      return;
    }
    const cp = findCountPosts(j);
    if (cp.length) { send({ type: 'counts', posts: cp }); return; }
    if (ctx.source === 'ssr' || ctx.any) {
      const ps = allPosts(j);
      if (ps.length) send({ type: 'posts', source: ctx.source, posts: ps });
    }
  }
  function handleText(txt, ctx) {
    if (!txt || txt.length < 20) return;
    const parts = txt.indexOf('\n') > -1 ? txt.split(/\r?\n/) : [txt];
    for (const s of parts) {
      const t = s.trim();
      if (!t || t[0] !== '{') continue;
      try { handleJson(JSON.parse(t), ctx); } catch (e) { /* 조각이 아닌 줄은 무시 */ }
    }
  }
  function ctxOfBody(body) {
    let vars = '';
    try {
      if (typeof body === 'string') vars = new URLSearchParams(body).get('variables') || '';
      else if (body instanceof URLSearchParams) vars = body.get('variables') || '';
      else if (body instanceof FormData) vars = String(body.get('variables') || '');
    } catch (e) { /* 무시 */ }
    let after = null;
    let listish = false;
    try { const v = JSON.parse(vars || '{}'); after = v.after || null; listish = 'first' in v && !('post_ids' in v); } catch (e) { /* 무시 */ }
    return { source: 'gql', after, listish, any: true };
  }

  // ---------- 스레드 요청 엿듣기 (XHR / fetch) ----------
  const isGql = (u) => /\/(api\/)?graphql/.test(String(u || ''));
  try {
    const XO = XMLHttpRequest.prototype.open;
    const XS = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u) { this.__tsjU = u; return XO.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function (body) {
      if (isGql(this.__tsjU)) {
        const ctx = ctxOfBody(body);
        this.addEventListener('load', () => {
          try {
            if (this.status && this.status >= 400) { if (ctx.listish) send({ type: 'error', msg: 'http ' + this.status }); return; }
            if (this.responseType && this.responseType !== 'text') return;
            handleText(this.responseText, ctx);
          } catch (e) { /* 무시 */ }
        });
      }
      return XS.apply(this, arguments);
    };
  } catch (e) { /* 무시 */ }
  try {
    const F = window.fetch;
    window.fetch = function (input, init) {
      const p = F.apply(this, arguments);
      try {
        const u = typeof input === 'string' ? input : (input && input.url);
        if (isGql(u)) {
          const ctx = ctxOfBody(init && init.body);
          p.then((r) => { if (r && r.ok) r.clone().text().then((t) => handleText(t, ctx)).catch(() => {}); }).catch(() => {});
        }
      } catch (e) { /* 무시 */ }
      return p;
    };
  } catch (e) { /* 무시 */ }

  // ---------- 첫 화면 글 (HTML 안 JSON) ----------
  function scanSsr() {
    for (const s of document.querySelectorAll('script[type="application/json"]')) {
      if (s.__tsjDone) continue;
      s.__tsjDone = true;
      const t = s.textContent || '';
      if (t.indexOf('taken_at') < 0) continue;
      try { handleJson(JSON.parse(t), { source: 'ssr', after: null }); } catch (e) { /* 무시 */ }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scanSsr);
  else scanSsr();
  window.addEventListener('load', scanSsr);
})();
