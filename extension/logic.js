/*
 * 파일: logic.js
 * PC 경로: D:\Claude_모든작업\하위도메인_만들기\불편함_해결책_ai_auto_lab\스레드앱_저장_정리\크롬확장_스레드\v2.8\logic.js
 *          (대표님 설치본: ...\크롬확장_스레드\v2.7\logic.js 에 덮어씀 · 확장 ID 유지)
 * 버전: v2.8 (v2.0 새 파일 + 실타래 + 스레드 같은 카드·사진·주제 + 영상 보관·반응 줄·글꼴 + ThreadKeep 마크·로딩 + 온보딩 가이드 + 여러 글 한꺼번에)
 * v2.8 (2026-12-04 15:40): 레퍼런스에 출처 줄(원문 그대로 게시 금지) · 버전 비교(cmpVer) · 깃허브 릴리스 주소 검사(safeReleaseUrl)
 * v2.7 (2026-12-03 16:20): 레퍼런스 md 만들기(refMarkdown) — 글 1편을 타래 순서대로 묶고 반응 숫자·사진 수를 붙인 뒤 '이 형식으로 [ ] 글 작성해줘' 한 줄을 끝에
 * v2.6 (2026-12-03 13:20): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.5 (2026-12-03 12:40): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.4 (2026-12-03 12:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.3 (2026-12-03 07:35): 영상 주소(vu) 검증 — 영상 항목·스레드 사진 서버 주소만
 * 작성: 2026-12-02 16:30 (KST) · Claude로 제작
 * 대화 주소: https://claude.ai/code/session_01VoK9EDnpR8dzMXaHbZaf5E
 * 하는 일: 저장·화면 어디서나 쓰는 공통 규칙 (브라우저 API 없음 → node 시험 가능)
 * v2.2 (2026-12-02 21:40): 사진 크기·영상 정보(media) 검증·보존, 주제 필터
 * v2.1 (2026-12-02 19:20): 타래 정보 검증·보존, 검색에 타래 본문 포함
 *   - 페이지에서 온 글 정보 검증(신뢰하지 않는 입력), 글 합치기(빠진 값이 기존 값을 지우지 않게),
 *     검색어 정규화·AND 검색, 정렬(미확인 숫자는 항상 맨 뒤, 동률은 글 코드), 태그 정리, 주소 검증
 */

export const KINDS = ['saved', 'liked'];
export const METRICS = ['like', 'reply', 'repost', 'share'];
export const LEGACY = 'legacy';                       // 계정을 모르는 기존(v1) 자료 격리 영역

const CODE_RE = /^[A-Za-z0-9_-]{5,24}$/;
const USER_RE = /^[A-Za-z0-9._]{1,40}$/;
const IMG_HOST_RE = /^https:\/\/([a-z0-9-]+\.)*(cdninstagram\.com|fbcdn\.net)\//i;

export const key2 = (acct, code) => `${acct}|${code}`;
export const key3 = (acct, code, kind) => `${acct}|${code}|${kind}`;

export function isCode(c) { return typeof c === 'string' && CODE_RE.test(c); }
export function isAcct(a) { return typeof a === 'string' && (a === LEGACY || /^\d{3,25}$/.test(a)); }
export function safeImg(u) { return typeof u === 'string' && u.length < 2000 && IMG_HOST_RE.test(u) ? u : ''; }
export function postUrl(author, code) {
  if (!isCode(code)) return '';
  const a = USER_RE.test(author || '') ? author : '_';
  return `https://www.threads.com/@${a}/post/${code}`;
}
export function safeThreadsUrl(u) {
  return typeof u === 'string' && /^https:\/\/www\.threads\.(com|net)\/[^\s"'<>]*$/.test(u) ? u : '';
}

// 숫자: 정상 숫자만, 없으면 null(미확인)
function cnt(v) { return typeof v === 'number' && isFinite(v) && v >= 0 && v < 1e10 ? Math.round(v) : null; }

// 페이지(inject.js)에서 온 글 하나 검증·정리. 이상하면 null
export function validatePost(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const code = raw.code;
  if (!isCode(code)) return null;
  const pk = typeof raw.pk === 'string' && /^\d{1,30}$/.test(raw.pk) ? raw.pk : '';
  const author = typeof raw.author === 'string' && USER_RE.test(raw.author) ? raw.author : '';
  const c = raw.counts || {};
  const counts = {};
  for (const m of METRICS) counts[m] = cnt(c[m]);
  const date = typeof raw.date === 'number' && raw.date > 1e12 && raw.date < 4e12 ? raw.date : null;
  const imgs = Array.isArray(raw.imgs) ? raw.imgs.map(safeImg).filter(Boolean).slice(0, 10) : [];
  const dim = (v) => (Number.isInteger(v) && v > 0 && v < 20000 ? v : null);
  const media = Array.isArray(raw.media) ? raw.media.map((m) => (m && safeImg(m.u) ? { u: safeImg(m.u), w: dim(m.w), h: dim(m.h), v: !!m.v, vu: m.v ? safeImg(m.vu) : '' } : null)).filter(Boolean).slice(0, 10) : [];
  return {
    code, pk, author,
    avatar: safeImg(raw.avatar),
    date,
    text: typeof raw.text === 'string' ? raw.text.slice(0, 20000) : '',
    counts,
    imgs: imgs.length ? imgs : media.map((m) => m.u),
    media,
    video: !!raw.video,
    topic: typeof raw.topic === 'string' ? raw.topic.slice(0, 60) : '',
    threadId: typeof raw.threadId === 'string' && /^\d{1,30}$/.test(raw.threadId) ? raw.threadId : null,
    threadPos: Number.isInteger(raw.threadPos) && raw.threadPos >= 1 && raw.threadPos <= 200 ? raw.threadPos : null,
    threadLen: Number.isInteger(raw.threadLen) && raw.threadLen >= 1 && raw.threadLen <= 200 ? raw.threadLen : null
  };
}

// 타래 조각 정리: 같은 타래 ID·같은 작성자만, 순서대로, 중복 없이
export function cleanThread(target, parts) {
  if (!target || !target.threadId) return null;
  const seen = new Set();
  const out = [];
  for (const raw of parts || []) {
    const p = validatePost(raw);
    if (!p || p.threadId !== target.threadId || (target.author && p.author !== target.author) || seen.has(p.code)) continue;
    seen.add(p.code);
    out.push({ code: p.code, pos: p.threadPos, text: p.text, imgs: p.imgs, media: p.media, video: p.video, date: p.date });
  }
  out.sort((a, b) => (a.pos || 999) - (b.pos || 999));
  return out.length ? out : null;
}
export function threadMissing(post) {
  if (!post || !post.threadLen || post.threadLen <= 1) return false;
  const have = post.thread && post.thread.parts ? post.thread.parts.length : 0;
  return have < post.threadLen;
}

// 한 페이지(목록 응답 4개 묶음) 검증
export function validatePage(msg) {
  if (!msg || typeof msg !== 'object') return null;
  if (!KINDS.includes(msg.kind)) return null;
  if (!Array.isArray(msg.posts) || msg.posts.length > 100) return null;
  const posts = msg.posts.map(validatePost).filter(Boolean);
  const viewer = typeof msg.viewer === 'string' && /^\d{3,25}$/.test(msg.viewer) ? msg.viewer : null;
  const viewerName = typeof msg.viewerName === 'string' && USER_RE.test(msg.viewerName) ? msg.viewerName : '';
  const cur = (v) => (typeof v === 'string' && v.length < 600 ? v : null);
  return {
    kind: msg.kind, posts, viewer, viewerName,
    after: cur(msg.after), endCursor: cur(msg.endCursor),
    hasNext: typeof msg.hasNext === 'boolean' ? msg.hasNext : null,
    source: msg.source === 'ssr' ? 'ssr' : 'gql'
  };
}

// 저장된 글(old)에 새로 받은 글(n)을 합치기. 빠진 값은 기존 값을 지우지 않음
export function mergePostRecord(old, n, t, src) {
  const r = old ? { ...old, counts: { ...(old.counts || {}) } } : {
    key: n.key, acct: n.acct, code: n.code, addedAt: t, counts: {}, countsAt: 0
  };
  if (n.pk) r.pk = n.pk;
  if (n.author) { r.author = n.author; }
  r.href = postUrl(r.author || n.author, r.code);
  if (n.avatar) r.avatar = n.avatar;
  if (n.date) r.date = n.date;
  if (n.text && (!r.text || (r.textAt || 0) <= t)) { r.text = n.text; r.textAt = t; }
  if (n.imgs && n.imgs.length) { r.imgs = n.imgs.slice(0, 10); r.imgsAt = t; }
  if (n.media && n.media.length) r.media = n.media.slice(0, 10);
  if (typeof n.video === 'boolean' && (n.video || !old)) r.video = n.video;
  if (n.topic) r.topic = n.topic;
  if (n.threadId) { r.threadId = n.threadId; r.threadPos = n.threadPos || r.threadPos || null; r.threadLen = n.threadLen || r.threadLen || null; }
  let anyCount = false;
  for (const m of METRICS) {
    const v = n.counts ? n.counts[m] : null;
    if (typeof v === 'number') { r.counts[m] = v; anyCount = true; }
    else if (!(m in r.counts)) r.counts[m] = null;
  }
  if (anyCount) { r.countsAt = t; r.countsSrc = src || 'page'; }
  r.updatedAt = t;
  return r;
}

// 검색어 정규화
export function norm(s) { return String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim(); }
export function words(q) { return norm(q).split(' ').filter(Boolean); }
export function normTag(t) { return String(t || '').normalize('NFC').replace(/^#+/, '').replace(/\s+/g, ' ').trim().slice(0, 30); }
export function parseTags(s) { return [...new Set(String(s || '').split(/[,，]/).map(normTag).filter(Boolean))]; }

// 화면용 한 줄: 글 + 소속 + 정리
export function haystack(item) {
  return norm([item.text, item.threadText || '', item.author, (item.tags || []).join(' '), item.memo || '', item.topic || ''].join('\n'));
}
export function matchAll(item, ws) {
  if (!ws.length) return true;
  const h = item._h || (item._h = haystack(item));
  return ws.every((w) => h.includes(w));
}

// 정렬: 미확인(null) 값은 방향과 상관없이 항상 맨 뒤, 동률은 글 코드
export function sortItems(arr, sort, dir) {
  const sign = dir === 'asc' ? 1 : -1;
  const val = (it) => {
    if (METRICS.includes(sort)) return it.counts ? it.counts[sort] : null;
    if (sort === 'date') return it.date || null;
    if (sort === 'added') return it.addedAt || null;
    if (sort === 'order') return typeof it.order === 'number' ? it.order : null;
    return null;
  };
  return arr.slice().sort((a, b) => {
    const va = val(a), vb = val(b);
    const na = va === null || va === undefined, nb = vb === null || vb === undefined;
    if (na !== nb) return na ? 1 : -1;
    if (!na && va !== vb) return (va - vb) * sign;
    return a.code < b.code ? -1 : a.code > b.code ? 1 : 0;
  });
}

// 필터
export function filterItems(items, f) {
  const ws = words(f.q || '');
  return items.filter((it) => {
    if (f.box === 'saved' && !it.saved) return false;
    if (f.box === 'liked' && !it.liked) return false;
    if (f.box === 'untagged' && it.tags && it.tags.length) return false;
    if (f.hideMissing !== false && f.box !== 'all' && f.box !== 'untagged') {
      const st = f.box === 'saved' ? it.savedStatus : f.box === 'liked' ? it.likedStatus : null;
      if (st === 'notFound') return false;
    }
    if (f.tags && f.tags.length && !f.tags.every((t) => (it.tags || []).includes(t))) return false;
    if (f.topic && it.topic !== f.topic) return false;
    return matchAll(it, ws);
  });
}

// 숫자 표시
export function fmtNum(n) {
  if (n === null || n === undefined) return '–';
  if (n >= 1e8) return (n / 1e8).toFixed(1).replace(/\.0$/, '') + '억';
  if (n >= 1e4) return (n / 1e4).toFixed(1).replace(/\.0$/, '') + '만';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + '천';
  return String(n);
}
export function fmtDate(t) {
  if (!t) return '';
  const d = new Date(t);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}
export function fmtDateTime(t) {
  if (!t) return '';
  const d = new Date(t);
  return `${fmtDate(t)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// v2.7: 레퍼런스 내보내기 — AI 채팅창에 붙여 넣을 마크다운 (글 1편, 타래 포함)
const REF_LABEL = { like: '좋아요', reply: '댓글', repost: '리포스트', share: '공유' };
function refMediaLine(p) {
  const media = Array.isArray(p.media) ? p.media : [];
  const vids = media.length ? media.filter((m) => m && m.v).length : (p.video ? 1 : 0);
  const pics = media.length ? media.filter((m) => m && !m.v).length : (p.imgs || []).length;
  const out = [];
  if (pics > 0) out.push(`사진 ${pics}장`);
  if (vids > 0) out.push(`영상 ${vids}개`);
  return out.length ? `(${out.join(' · ')}: 글만 옮겼어요)` : '';
}
export function refParts(it) {
  const parts = Array.isArray(it.threadParts) ? it.threadParts.slice() : [];
  if (!parts.some((p) => p.code === it.code)) parts.push({ code: it.code, pos: it.threadPos, text: it.text, imgs: it.imgs, media: it.media, video: it.video });
  return parts.sort((a, b) => (a.pos || 0) - (b.pos || 0));
}
export function refMarkdown(it) {
  const parts = refParts(it);
  const c = it.counts || {};
  const nums = METRICS.filter((k) => typeof c[k] === 'number').map((k) => `${REF_LABEL[k]} ${fmtNum(c[k])}`);
  const L = [];
  L.push(`# 스레드 레퍼런스 · @${it.author || '작성자 미확인'}${it.date ? ` (${fmtDate(it.date)})` : ''}`);
  if (nums.length) L.push(`반응: ${nums.join(' · ')}`);
  if (it.href) L.push(`원문: ${it.href}`);
  L.push(`출처: @${it.author || '작성자 미확인'} · 원문을 그대로 옮겨 게시하지 말고, 인용할 때는 출처를 밝혀 주세요`);
  if (it.threadLen > 1) L.push(`타래: ${parts.length}개${parts.length < it.threadLen ? ` (전체 ${it.threadLen}개 중 가져온 것만)` : ''}`);
  L.push('');
  const many = parts.length > 1;
  parts.forEach((p, i) => {
    if (many) L.push(`### ${p.pos || i + 1}/${it.threadLen > 1 ? it.threadLen : parts.length}`);
    L.push((p.text || '(본문 없음)').trim());
    const m = refMediaLine(p);
    if (m) L.push(m);
    L.push('');
  });
  L.push('---');
  L.push('👉 이 형식으로 [                    ] 글 작성해줘.');
  L.push('   (구조와 말투만 참고하고, 문장은 새로 써 줘)');
  return L.join('\n') + '\n';
}
export function refFileName(it) {
  const a = String(it.author || 'threads').replace(/[^0-9A-Za-z._가-힣-]/g, '').slice(0, 30) || 'threads';
  const d = it.date ? fmtDate(it.date).replace(/\./g, '') : '';
  return `레퍼런스_${a}${d ? '_' + d : ''}_${String(it.code || '').replace(/[^0-9A-Za-z_-]/g, '').slice(0, 20)}.md`;
}

// v2.8: 버전 비교 ("2.8.0" vs "v2.10.1") → 1 / 0 / -1, 형식이 틀리면 null
export function parseVer(v) {
  const m = /^v?(\d{1,3})\.(\d{1,3})(?:\.(\d{1,3}))?$/.exec(String(v || '').trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}
export function cmpVer(a, b) {
  const x = parseVer(a), y = parseVer(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  return 0;
}
export const RELEASE_PAGE = 'https://github.com/ai-auto-lab-kr/threadkeep/releases/latest';
export function safeReleaseUrl(u) {
  try { const x = new URL(String(u || '')); if (x.protocol === 'https:' && x.hostname === 'github.com' && x.pathname.startsWith('/ai-auto-lab-kr/threadkeep/')) return x.href; } catch (e) { /* 무시 */ }
  return RELEASE_PAGE;
}
