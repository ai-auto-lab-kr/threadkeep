/*
 * 파일: library.js
 * PC 경로: D:\Claude_모든작업\하위도메인_만들기\불편함_해결책_ai_auto_lab\스레드앱_저장_정리\크롬확장_스레드\v2.8\library.js
 *          (대표님 설치본: ...\크롬확장_스레드\v2.7\library.js 에 덮어씀 · 확장 ID 유지)
 * 버전: v2.8 (v2.0 새 파일 + 실타래 + 스레드 같은 카드·사진·주제 + 영상 보관·반응 줄·글꼴 + ThreadKeep 마크·로딩 + 온보딩 가이드 + 여러 글 한꺼번에)
 * v2.8 (2026-12-04 15:40): 배포 전 안내·안전 (검토 보고서 P0) — 첫 수집 전 데이터·위험 안내 동의 1회, 전체 확인 24시간 안 재실행·오류 뒤 6시간 안 재실행 확인, 설정에 내 자료와 개인정보·저장 공간(사용량·영상 한도·보관 영상 지우기)·업데이트(깃허브 최신 릴리스 하루 1번, 처음 한 번 팝업 후 맨 위 띠)·💬 의견 보내기(구글 폼, 도구·버전 자동)·🧾 오류 정보 복사(글 내용 제외), 레퍼런스 상자에 외부 AI 이동·출처 안내, 부제 '스레드 레퍼런스 자료실'·빈 화면 3단계
 * v2.7 (2026-12-03 16:20): 상세 화면에 📋 레퍼런스 내보내기 — [복사] [md 파일 받기]. 글 1편을 타래 순서대로 묶고 반응 숫자·사진 수 + '이 형식으로 [ ] 글 작성해줘' 한 줄. 타래를 덜 가져온 글은 그 글 타래부터 가져온 뒤 자동으로 이어서 함
 * v2.6.1 (2026-12-03 14:55): 로딩 회전 고침 — 진행 알림이 올 때마다 상태 줄 마크를 새로 그려 회전이 매번 처음으로 돌아가 멈춘 것처럼 보이던 문제(회전 위치를 시계에 맞춰 이어 돌게), 모으는 중엔 왼쪽 위 큰 K 마크가 돎(옆 작은 마크 없앰)
 * v2.6 (2026-12-03 13:20): 여러 글 한꺼번에 태그 쉽게 — 걸러 낸 결과에 "이 N편 모두 선택" 버튼, 카드 왼쪽 위 고르기 동그라미(마우스 올리면 보임, 하나 고르면 선택 줄 자동), Shift+클릭 사이 글 모두, 선택 줄 추천 태그(검색어·주제·자주 쓴 태그). 가이드 7단계(여러 글에 한 번에 태그 추가), 가이드를 이미 본 사람에게 새 기능 1회 안내
 * v2.5 (2026-12-03 12:40): 온보딩 가이드(코치마크) — 처음 열면 ① 저장됨 전체 확인 ② 좋아요 전체 확인 ③ 글 눌러 태그 ④ 검색 ⑤ 보관함·태그·주제 ⑥ 설정 순서로 대상만 밝게 비추고 깜빡이며 안내. 모으기 버튼을 누르면 쉬었다가 끝나면 다음 단계로 이어짐. 건너뛰기·이전·Esc, ⚙ 설정에 다시 보기
 * v2.4 (2026-12-03 12:10): 이름 ThreadKeep · 왼쪽 위에 K 마크+이름(수집 중엔 옆에서 마크가 돎) · 왼쪽 메뉴에 선 아이콘 · 상태 줄 로딩을 K 마크 회전으로(K는 그대로, 바깥 원만 돎)
 * v2.3 (2026-12-03 07:55): 반응 줄을 스레드처럼(직접 그린 아이콘 18px·회색 #424242, 좋아요한 글은 빨간 하트, 저장한 글은 채운 북마크, 0은 숫자 생략) · 저장됨/좋아요 글자 배지는 빠진 글·미확인일 때만 · ▶ 누르면 자료실에서 영상 재생(주소 만료 시 보관 파일) · 설정에 영상 보관
 * v2.2 (2026-12-02 22:10): 스레드처럼 큰 사진(원래 비율)·여러 장 옆으로 넘기기·영상 ▶ 표시 · 사진 주소 만료 시 보관본 · "› 주제" 표시·누르면 모아 보기 · 설정에 작은 사진 상태
 * 작성: 2026-12-02 18:20 (KST) · Claude로 제작
 * 대화 주소: https://claude.ai/code/session_01VoK9EDnpR8dzMXaHbZaf5E
 * 하는 일: 자료실 화면. 저장소는 직접 쓰지 않고 백그라운드에 "최소 변경 명령"만 보냄(요청 ID 포함).
 *   - 저장됨·좋아요의 같은 글은 한 카드(소속 둘), 태그·메모 공유
 *   - 검색(본문·작성자·태그·메모, 띄어 쓴 단어 모두 포함) + 보관함 + 태그(모두 가진 글) + 정렬
 *   - 카드는 40개씩 나눠 그림 (수천 개도 멈추지 않게), 검색 입력 0.2초 기다렸다 반영
 *   - 본문·메모는 textContent 로만 표시, 링크는 threads.com 만, 이미지는 스레드 이미지 서버만
 *   - 다른 자료실 탭에서 바꾼 내용도 변경 알림을 받아 다시 읽어 맞춤
 * v2.2 (2026-12-02 22:00): 카드를 스레드처럼 — 사진 1장은 원래 비율로 크게, 여러 장은 옆으로 넘기기, 영상 ▶ 표시,
 *   "작성자 › 주제" 표시(누르면 그 주제만), 왼쪽 주제 목록, 사진 주소가 만료되면 보관해 둔 작은 사진으로 대체, 설정에 작은 사진 상태
 * v2.1 (2026-12-02 19:50): 실타래 — 카드에 "타래 N개" 표시, 상세에서 1·2·3번 순서대로(이미지 포함), 타래 본문도 검색,
 *   [타래 가져오기 (N)] 버튼(타래가 있는데 아직 안 가져온 글만), 상세의 [이 글 타래 가져오기], 진행 표시
 */
import { openDB, getThumbs, getVideo } from './db.js';
import { LEGACY, METRICS, filterItems, sortItems, words, norm, parseTags, fmtNum, fmtDate, fmtDateTime, safeImg, safeThreadsUrl, postUrl, threadMissing, refMarkdown, refFileName, cmpVer, safeReleaseUrl, RELEASE_PAGE } from './logic.js';

const $ = (s) => document.querySelector(s);
const PAGE = 40;
const PREF = 'tsj2_prefs';
// v2.8: 버전·피드백·업데이트
const VERSION = chrome.runtime.getManifest().version;
const FEEDBACK_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScrZn27ZoZouqRfYmIoy08wAR7EIhUeLSvYM7k-CaphQXf3rA/viewform?usp=pp_url&entry.684994768=ThreadKeep&entry.2071196512=' + encodeURIComponent(VERSION);
const RELEASE_API = 'https://api.github.com/repos/ai-auto-lab-kr/threadkeep/releases?per_page=5';   // 릴리스가 없어도 빈 목록(200)이라 오류가 안 남
const CONSENT_V = 1;
const CONSENT_TEXT = [
  '📦 ThreadKeep은 내가 스레드에서 저장·좋아요한 글(본문·작성자·반응 숫자·사진과 영상 주소)을 읽어 이 PC의 크롬 안에만 저장해요. 모은 글을 다른 서버로 보내지 않아요. 사진·영상 파일은 스레드(Meta) 이미지 서버에서 받아와요.',
  '🪟 모으는 동안 작은 스레드 창이 열리고 자동으로 아래로 내려가요. 자동으로 목록을 넘기는 방식이라 스레드 이용약관상 계정이 제한될 위험이 0은 아니에요. 전체 확인은 가끔만, 평소엔 [새 글]만 쓰고, 스레드에서 경고가 보이면 그날은 쉬세요.',
  '🗑 크롬에서 ThreadKeep을 삭제하면 모은 자료도 함께 지워져요. 업데이트는 새 파일을 같은 폴더에 덮어쓰고 ↻ 만 누르세요. 가끔 ⚙ 설정 → 💾 백업을 받아 두세요.',
  'ℹ️ ThreadKeep은 Meta·Threads와 관계없는 개인 도구예요.'
];
const SORTS = [
  ['order', '저장·좋아요 한 순서'], ['date', '작성일'], ['added', '자료실에 들어온 날'],
  ['like', '좋아요'], ['reply', '댓글'], ['repost', '리포스트'], ['share', '공유']
];

const S = {
  accounts: [], acct: null, items: new Map(), legacyCount: 0, v1Count: 0, migration: null, jobs: [],
  f: { box: 'all', q: '', tags: [], topic: '', sort: 'date', dir: 'desc', showMissing: false },
  view: [], shown: 0, sel: new Set(), selMode: false, detail: null, memoMsg: null
};

// ---------- 공용 ----------
function el(tag, attrs = {}, kids = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of [].concat(kids)) if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  return e;
}
const reqId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
async function cmd(m, retry = true) {
  try {
    const r = await chrome.runtime.sendMessage(m);
    if (r === undefined && retry) return cmd(m, false);        // 서비스 워커가 막 깨어난 경우 같은 요청 ID로 한 번 더
    return r || { ok: false, error: '응답 없음' };
  } catch (e) {
    if (retry) { await new Promise((r) => setTimeout(r, 400)); return cmd(m, false); }
    return { ok: false, error: String(e.message || e) };
  }
}
let toastT = 0;
function toast(t, err) { const x = $('#toast'); x.textContent = t; x.className = err ? 'err' : ''; x.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { x.hidden = true; }, 2600); }
function savePrefs() { try { localStorage.setItem(PREF, JSON.stringify({ acct: S.acct, f: { ...S.f, q: '' } })); } catch (e) { /* 무시 */ } }
function loadPrefs() { try { return JSON.parse(localStorage.getItem(PREF) || 'null'); } catch (e) { return null; } }
const acctName = (id) => { if (id === LEGACY) return '기존 가져온 자료 (계정 미확인)'; const a = S.accounts.find((x) => x.id === id); return a && a.username ? `@${a.username}` : `계정 ${id}`; };

// ---------- 자료 만들기 ----------
function makeItem(code, post, sm, lm, note) {
  if (!post) return null;
  return {
    code, href: safeThreadsUrl(post.href) || postUrl(post.author, code),
    author: post.author || '', avatar: post.avatar || '', text: post.text || '', date: post.date || null,
    imgs: post.imgs || [], media: post.media || [], video: !!post.video, topic: post.topic || '', thumbsAt: post.thumbsAt || 0,
    counts: post.counts || {}, countsAt: post.countsAt || 0, addedAt: post.addedAt || 0,
    saved: !!sm, savedStatus: sm ? sm.status : null, savedOrder: sm && typeof sm.order === 'number' ? sm.order : null, savedSeen: sm ? sm.lastSeen : 0, savedMissingAt: sm ? sm.missingAt : 0,
    liked: !!lm, likedStatus: lm ? lm.status : null, likedOrder: lm && typeof lm.order === 'number' ? lm.order : null, likedSeen: lm ? lm.lastSeen : 0, likedMissingAt: lm ? lm.missingAt : 0,
    tags: (note && note.tags) || [], memo: (note && note.memo) || '', memoVer: (note && note.memoVer) || 0, memoConflicts: (note && note.memoConflicts) || [],
    threadId: post.threadId || null, threadPos: post.threadPos || null, threadLen: post.threadLen || null,
    threadParts: (post.thread && Array.isArray(post.thread.parts)) ? post.thread.parts : [], threadAt: post.thread ? post.thread.at : 0,
    threadText: post.threadText || '', threadMissing: threadMissing(post)
  };
}
async function loadAll() {
  S.items = new Map();
  if (!S.acct) { render(); return; }
  const r = await cmd({ cmd: 'load', acct: S.acct });
  if (!r.ok) { toast('자료를 읽지 못했어요: ' + (r.error || ''), true); return; }
  const P = new Map(r.posts.map((p) => [p.code, p]));
  const M = new Map();
  for (const m of r.members) { const x = M.get(m.code) || {}; x[m.kind] = m; M.set(m.code, x); }
  const N = new Map(r.notes.map((n) => [n.code, n]));
  for (const [code, p] of P) { const m = M.get(code) || {}; const it = makeItem(code, p, m.saved, m.liked, N.get(code)); if (it) S.items.set(code, it); }
  render();
}
async function reloadCodes(codes) {
  const r = await cmd({ cmd: 'loadCodes', acct: S.acct, codes });
  if (!r.ok) return;
  for (const x of r.items) {
    const it = makeItem(x.code, x.post, x.saved, x.liked, x.note);
    if (it) S.items.set(x.code, it); else S.items.delete(x.code);
  }
  render(true);
  checkRefPending(false);
}

// ---------- 화면 ----------
function allTags() {
  const m = new Map();
  for (const it of S.items.values()) for (const t of it.tags) m.set(t, (m.get(t) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'));
}
function allTopics() {
  const m = new Map();
  for (const it of S.items.values()) if (it.topic) m.set(it.topic, (m.get(it.topic) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'));
}
function toggleTopic(t) { S.f.topic = S.f.topic === t ? '' : t; render(); }
function renderSide() {
  const sel = $('#acct');
  sel.textContent = '';
  const ids = S.accounts.map((a) => a.id);
  if (S.legacyCount) ids.push(LEGACY);
  if (!ids.length) sel.appendChild(el('option', { value: '', text: '아직 없음' }));
  for (const id of ids) sel.appendChild(el('option', { value: id, text: acctName(id), selected: id === S.acct }));
  const items = [...S.items.values()];
  const n = {
    all: items.length,
    saved: items.filter((i) => i.saved && i.savedStatus !== 'notFound').length,
    liked: items.filter((i) => i.liked && i.likedStatus !== 'notFound').length,
    untagged: items.filter((i) => !i.tags.length).length
  };
  const boxes = $('#boxes');
  boxes.textContent = '';
  for (const [k, label] of [['all', '전체'], ['saved', '저장됨'], ['liked', '좋아요'], ['untagged', '미분류 (태그 없음)']]) {
    boxes.appendChild(el('button', { class: 'box' + (S.f.box === k ? ' on' : ''), onclick: () => { S.f.box = k; if (k === 'all' || k === 'untagged') { if (S.f.sort === 'order') S.f.sort = 'date'; } render(); } }, [el('span', { class: 'bl' }, [navIcon(k), el('span', { text: label })]), el('span', { class: 'n', text: String(n[k]) })]));
  }
  const tags = $('#tags');
  tags.textContent = '';
  const tl = $('#taglist');
  tl.textContent = '';
  const at = allTags();
  if (!at.length) tags.appendChild(el('div', { class: 'hint', text: '아직 태그가 없어요. 글을 눌러 오른쪽에서 달거나, [여러 개 선택]으로 한꺼번에 달 수 있어요.' }));
  const tp = $('#topics');
  tp.textContent = '';
  const tps = allTopics();
  if (!tps.length) tp.appendChild(el('div', { class: 'hint', text: '스레드 주제가 붙은 글이 없어요.' }));
  for (const [t, c] of tps.slice(0, 40)) tp.appendChild(el('button', { class: 'box' + (S.f.topic === t ? ' on' : ''), onclick: () => toggleTopic(t) }, [el('span', { text: '› ' + t }), el('span', { class: 'n', text: String(c) })]));
  for (const [t, c] of at) {
    tl.appendChild(el('option', { value: t }));
    tags.appendChild(el('div', { class: 'tagrow' }, [
      el('button', { class: 'box' + (S.f.tags.includes(t) ? ' on' : ''), onclick: () => toggleTag(t) }, [el('span', { text: '#' + t }), el('span', { class: 'n', text: String(c) })]),
      el('button', { class: 'tool', title: '태그 이름 바꾸기', text: '✎', onclick: () => renameTag(t) }),
      el('button', { class: 'tool', title: '이 태그 지우기 (글은 그대로)', text: '✕', onclick: () => deleteTag(t) })
    ]));
  }
}
function renderTop() {
  const s = $('#sort');
  s.textContent = '';
  const orderOk = (S.f.box === 'saved' || S.f.box === 'liked') && [...S.items.values()].some((i) => (S.f.box === 'saved' ? i.savedOrder : i.likedOrder) !== null);
  if (S.f.sort === 'order' && !orderOk) S.f.sort = 'date';
  for (const [k, label] of SORTS) {
    if (k === 'order' && !orderOk) { s.appendChild(el('option', { value: k, text: label + ' (전체 확인을 끝까지 하면 생겨요)', disabled: true })); continue; }
    s.appendChild(el('option', { value: k, text: label, selected: S.f.sort === k }));
  }
  const desc = S.f.dir === 'desc';
  const isNum = METRICS.includes(S.f.sort);
  $('#dir').textContent = desc ? (isNum ? '▼ 많은 순' : '▼ 최신 순') : (isNum ? '▲ 적은 순' : '▲ 오래된 순');
  $('#showMissing').checked = S.f.showMissing;
  $('#selMode').checked = S.selMode;
  const af = $('#activeFilters');
  af.textContent = '';
  for (const t of S.f.tags) af.appendChild(el('span', { class: 'chip' }, ['#' + t, el('button', { text: '✕', title: '이 태그 조건 빼기', onclick: () => toggleTag(t) })]));
  if (S.f.topic) af.appendChild(el('span', { class: 'chip' }, ['› ' + S.f.topic, el('button', { text: '✕', title: '주제 조건 빼기', onclick: () => toggleTopic(S.f.topic) })]));
  if (S.f.q || S.f.tags.length || S.f.topic || S.f.box !== 'all') af.appendChild(el('button', { class: 'ghost', text: '조건 초기화', onclick: resetFilters }));
  renderJob();
}
// v2.4: ThreadKeep 마크 — K는 그대로, 바깥 원만 도는 로딩 표시
function tkSpinner(size) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 96 96'); s.setAttribute('class', 'tk-loader'); s.setAttribute('aria-hidden', 'true');
  s.style.width = s.style.height = (size || 22) + 'px';
  const ring = document.createElementNS(NS, 'path'); ring.setAttribute('d', 'M66 66 A25 25 0 1 1 73 48'); ring.setAttribute('class', 'ring');
  ring.style.animationDelay = `-${Math.round(performance.now() % 1100)}ms`;   // v2.6.1: 새로 그려도 회전이 이어지게
  const k = document.createElementNS(NS, 'path'); k.setAttribute('d', 'M41 31 L41 63 M41 50 C48 46 52 40 56 33 M46 47 C52 50 55 56 57 63'); k.setAttribute('class', 'k');
  s.appendChild(ring); s.appendChild(k); return s;
}
const NAV = {
  all: 'M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z',
  saved: 'M6.2 3.6h11.6v16.8L12 16.2l-5.8 4.2z',
  liked: 'M12 20.3c-.4 0-7.4-4.3-9-8.9C1.8 7.9 4 4.6 7.3 4.6c1.9 0 3.5 1 4.7 2.8 1.2-1.8 2.8-2.8 4.7-2.8 3.3 0 5.5 3.3 4.3 6.8-1.6 4.6-8.6 8.9-9 8.9z',
  untagged: 'M4 7h16M4 12h10M4 17h6'
};
function navIcon(k) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'nav-ic'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', NAV[k]); s.appendChild(p); return s;
}
function renderJob() {
  const box = $('#job');
  box.textContent = '';
  const running = S.jobs.filter((j) => j.status === 'running');
  const bs = $('#brandSpin');
  if (bs) bs.hidden = true;   // v2.6.1: 작은 마크 대신 큰 마크가 돎
  const brand = document.querySelector('.brand'); if (brand) brand.classList.toggle('loading', running.length > 0);
  document.querySelectorAll('[data-job]').forEach((b) => { b.disabled = running.some((j) => j.kind === b.dataset.job.split(':')[0]); });
  const tb = $('#btnThreads');
  const need = [...S.items.values()].filter((i) => i.threadMissing).length;
  tb.textContent = need ? `🧵 타래 가져오기 (${need})` : '🧵 타래 모두 가져옴';
  tb.disabled = !need || running.some((j) => j.kind === 'thread') || !S.acct;
  const kindName = (k) => (k === 'saved' ? '저장됨' : k === 'liked' ? '좋아요' : '타래');
  const modeName = (j) => (j.kind === 'thread' ? '가져오기' : j.mode === 'new' ? '새 글' : '전체 확인');
  if (running.length) {
    for (const j of running) {
      box.appendChild(tkSpinner(22));
      box.appendChild(el('span', { class: 'jt', text: j.kind === 'thread' ? `타래 가져오는 중 · ${(j.idx || 0)}/${j.total || 0}편 (글 사이 몇 초씩 쉬어요)` : `${kindName(j.kind)} ${j.mode === 'new' ? '새 글' : '전체 확인'} 모으는 중 · ${j.total || 0}편 (스레드 작은 창은 화면에 보이게 두세요)` }));
      box.appendChild(el('button', { class: 'ghost', text: '취소', onclick: async () => { await cmd({ cmd: 'job.cancel', jobId: j.id }); } }));
    }
    return;
  }
  const last = S.jobs[0];
  if (!last) { box.appendChild(el('span', { text: '새 수집에는 스레드 로그인이 필요해요. 작은 스레드 창이 열렸다 닫혀요.' })); return; }
  const st = { complete: '완료', partial: '부분 완료', failed: '실패', cancelled: '취소됨', running: '진행 중' }[last.status] || last.status;
  const extra = last.status === 'complete' && last.mode === 'full' ? ` · 처음부터 끝까지 확인${last.missing ? ` · 목록에서 빠진 글 ${last.missing}편 표시` : ''}` : '';
  box.appendChild(el('span', { text: `마지막: ${kindName(last.kind)} ${modeName(last)} ${st} · ${last.kind === 'thread' ? `${last.done || 0}/${last.total || 0}편` : `${last.total || 0}편`}${extra} · ${fmtDateTime(last.endedAt || last.startedAt)}${last.msg ? ' · ' + last.msg : ''}` }));
}

// v2.3: 반응 줄 아이콘 — 직접 그린 일반 모양(하트·말풍선·리포스트·종이비행기·북마크). 크기·색·간격은 스레드 화면을 재서 맞춤 (18px, #424242, 좋아요 #ff3040)
const ICONS = {
  like: 'M12 20.3c-.4 0-7.4-4.3-9-8.9C1.8 7.9 4 4.6 7.3 4.6c1.9 0 3.5 1 4.7 2.8 1.2-1.8 2.8-2.8 4.7-2.8 3.3 0 5.5 3.3 4.3 6.8-1.6 4.6-8.6 8.9-9 8.9z',
  reply: 'M20.6 12a8.6 8.6 0 0 1-12.7 7.6L3.4 20.6l1.1-4.3A8.6 8.6 0 1 1 20.6 12z',
  repost: 'M16.8 3.6l3.2 3.2-3.2 3.2M4 11.4V9.8a3 3 0 0 1 3-3h13M7.2 20.4 4 17.2 7.2 14M20 12.6v1.6a3 3 0 0 1-3 3H4',
  share: 'M21 3.2 10.4 13.6M21 3.2l-6.6 17.6-4-7.2-7.2-4z',
  save: 'M6.2 3.6h11.6v16.8L12 16.2l-5.8 4.2z'
};
function icon(k, filled) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  if (filled) s.setAttribute('class', 'on');
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', ICONS[k]); s.appendChild(p); return s;
}
const LABEL = { like: '좋아요', reply: '댓글', repost: '리포스트(인용 포함)', share: '공유' };
function countsRow(it, withAt) {
  const liked = it.liked && it.likedStatus !== 'notFound';
  const saved = it.saved && it.savedStatus !== 'notFound';
  const kids = METRICS.map((k) => {
    const v = it.counts[k];
    const unknown = v === null || v === undefined;
    const showNum = k === 'share' ? (v > 0) : !unknown && v > 0;        // 스레드처럼 0은 숫자 없이 아이콘만
    const on = k === 'like' && liked;
    return el('span', { class: 'act act-' + k + (on ? ' on' : ''), title: LABEL[k] + (unknown ? ' · 미확인' : ` ${Number(v).toLocaleString('ko-KR')}`) + (on ? ' · 내가 좋아요한 글' : '') },
      [icon(k, on), showNum ? el('span', { class: 'n', text: fmtNum(v) }) : null]);
  });
  kids.push(el('span', { class: 'act act-save' + (saved ? ' on' : ''), title: saved ? '내가 저장한 글' : '저장 안 한 글' }, [icon('save', saved)]));
  if (withAt !== false) kids.push(el('span', { class: 'at', text: it.countsAt ? `숫자 ${fmtDate(it.countsAt)} 기준` : '숫자 미확인' }));
  return el('div', { class: 'counts' }, kids);
}
function highlight(text, ws, max) {
  const frag = document.createDocumentFragment();
  const t = max && text.length > max ? text.slice(0, max) + '…' : text;
  if (!ws.length) { frag.appendChild(document.createTextNode(t)); return frag; }
  const low = t.toLowerCase();
  let i = 0;
  while (i < t.length) {
    let best = -1, len = 0;
    for (const w of ws) { const j = low.indexOf(w, i); if (j >= 0 && (best < 0 || j < best)) { best = j; len = w.length; } }
    if (best < 0) { frag.appendChild(document.createTextNode(t.slice(i))); break; }
    if (best > i) frag.appendChild(document.createTextNode(t.slice(i, best)));
    frag.appendChild(el('mark', { text: t.slice(best, best + len) }));
    i = best + len;
  }
  return frag;
}
function badges(it) {
  const b = [];
  if (it.saved && it.savedStatus !== 'present') b.push(el('span', { class: 'badge saved' + (it.savedStatus === 'notFound' ? ' miss' : ''), title: it.savedStatus === 'notFound' ? '최근 전체 확인에서 저장됨 목록에 없었어요 (자료는 그대로 보관)' : it.savedStatus === 'unknown' ? '기존 자료: 저장됨 여부 미확인' : '저장됨', text: '저장됨' + (it.savedStatus === 'unknown' ? '?' : '') }));
  if (it.liked && it.likedStatus !== 'present') b.push(el('span', { class: 'badge liked' + (it.likedStatus === 'notFound' ? ' miss' : ''), title: it.likedStatus === 'notFound' ? '최근 전체 확인에서 좋아요 목록에 없었어요 (자료는 그대로 보관)' : it.likedStatus === 'unknown' ? '기존 자료: 좋아요 여부 미확인' : '좋아요', text: '좋아요' + (it.likedStatus === 'unknown' ? '?' : '') }));
  return b;
}
// 작은 사진(보관본): 자료실 페이지에서 저장소를 읽기만 함 (쓰기는 백그라운드만)
let dbp = null;
const thumbCache = new Map();
function thumbsOf(code) {
  if (!thumbCache.has(code)) {
    thumbCache.set(code, (async () => {
      try {
        dbp = dbp || openDB(indexedDB);
        const arr = await getThumbs(await dbp, { acct: S.acct, code });
        return arr.map((b) => (b ? URL.createObjectURL(b) : null));
      } catch (e) { return []; }
    })());
  }
  return thumbCache.get(code);
}
// v2.3 영상 재생: 원래 주소 → 막혔으면 보관한 영상 파일 → 둘 다 없으면 원문 안내
async function videoSrcFromStore(code, i) {
  try { dbp = dbp || openDB(indexedDB); const b = await getVideo(await dbp, { acct: S.acct, code, i }); return b ? URL.createObjectURL(b) : null; } catch (e) { return null; }
}
function playVideo(fr, m, code, i, href) {
  if (fr.querySelector('video')) return;
  const w = fr.getBoundingClientRect();
  const v = el('video', { controls: '', playsinline: '', preload: 'metadata' });
  v.style.width = '100%'; v.style.height = '100%'; v.style.objectFit = 'contain'; v.style.background = '#000';
  if (!fr.style.aspectRatio && w.height) fr.style.height = Math.round(w.height) + 'px';
  let triedStore = false;
  const useStore = async () => {
    if (triedStore) return fail(); triedStore = true;
    const src = code ? await videoSrcFromStore(code, i) : null;
    if (!src) return fail();
    fr.classList.add('thumb'); v.src = src; v.play().catch(() => {});
  };
  const fail = () => { fr.replaceChildren(el('div', { class: 'gone' }, ['영상 주소가 만료됐고 보관한 영상도 없어요 · ', href ? el('a', { href, target: '_blank', rel: 'noopener', text: '원문에서 보기' }) : '원문에서 보기'])); };
  v.addEventListener('error', useStore);
  fr.replaceChildren(v);
  if (m.vu) { v.src = m.vu; v.play().catch(() => {}); } else useStore();
}
function mediaOf(it) {
  const m = (it.media && it.media.length) ? it.media : (it.imgs || []).map((u) => ({ u, w: null, h: null, v: false }));
  return m.map((x) => ({ ...x, u: safeImg(x.u) })).filter((x) => x.u);
}
function mediaBox(it, n, code) {
  const ms = mediaOf(it).slice(0, n);
  if (!ms.length) return it.video ? el('div', { class: 'vid', text: '▶ 영상 글 · 원문에서 보기' }) : null;
  const one = ms.length === 1;
  const box = el('div', { class: one ? 'm1' : 'mrow' });
  ms.forEach((m, i) => {
    const ratio = m.w && m.h ? m.w / m.h : 0.8;
    const fr = el('div', { class: 'mi' + (m.v ? ' isv' : '') });
    if (one) fr.style.aspectRatio = `${m.w || 4} / ${m.h || 5}`;
    else fr.style.width = `${Math.round(Math.min(Math.max(ratio, 0.5), 1.8) * 240)}px`;
    const img = el('img', { src: m.u, loading: 'lazy', referrerpolicy: 'no-referrer', alt: '' });
    img.addEventListener('error', async () => {
      const th = code ? (await thumbsOf(code))[i] : null;                 // 주소 만료 → 보관한 작은 사진
      if (th) { img.src = th; fr.classList.add('thumb'); fr.title = '원래 사진 주소가 만료돼 보관해 둔 작은 사진을 보여줘요'; }
      else if (m.v) { img.remove(); fr.classList.add('noimg'); }        // 영상은 첫 화면이 없어도 ▶ 재생은 시도
      else fr.replaceWith(el('div', { class: 'gone', text: '사진 주소가 만료됐어요 · 원문에서 보기' }));
    }, { once: true });
    fr.appendChild(img);
    if (m.v) {
      fr.appendChild(el('span', { class: 'play', text: '▶' }));
      fr.classList.add('canplay'); fr.title = '눌러서 재생';
      fr.addEventListener('click', (e) => { e.stopPropagation(); playVideo(fr, m, code, i, safeThreadsUrl(it.href) || postUrl(it.author, it.code)); });
    }
    box.appendChild(fr);
  });
  if (!one) box.addEventListener('click', (e) => { if (e.target.closest('.mi')) e.stopPropagation(); });   // 넘기다 카드가 열리지 않게
  return box;
}
function avatar(it) {
  const u = safeImg(it.avatar);
  if (!u) return el('div', { class: 'av', text: (it.author || '?').slice(0, 1).toUpperCase() });
  const img = el('img', { class: 'av', src: u, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy' });
  img.addEventListener('error', () => img.replaceWith(el('div', { class: 'av', text: (it.author || '?').slice(0, 1).toUpperCase() })), { once: true });
  return img;
}
function cardOf(it, ws) {
  const kids = [
    el('div', { class: 'head' }, [
      el('b', { text: it.author || '(작성자 미확인)' }),
      it.topic ? el('button', { class: 'topic', title: '이 주제 글만 보기', text: '› ' + it.topic, onclick: (e) => { e.stopPropagation(); toggleTopic(it.topic); } }) : null,
      el('span', { class: 'date', text: fmtDate(it.date) || '작성일 미확인' }), el('span', { class: 'grow' }), ...badges(it),
      null]),
    el('div', { class: 'txt' }, [highlight(it.text || '(본문 없음)', ws, 700)]),
    mediaBox(it, 10, it.code),
    countsRow(it),
    it.threadLen > 1 ? el('div', { class: 'thread-badge' + (it.threadMissing ? ' miss' : '') }, [`🧵 타래 ${it.threadLen}개${it.threadPos ? ` 중 ${it.threadPos}번` : ''}`, it.threadMissing ? ' · 아직 안 가져옴' : ' · 가져옴']) : null,
    it.tags.length ? el('div', { class: 'tagline' }, it.tags.map((t) => el('span', { class: 'chip', text: '#' + t }))) : null,
    it.memo ? el('div', { class: 'memoline', text: '📝 ' + it.memo }) : null
  ];
  const pick = el('button', { class: 'pick' + (S.sel.has(it.code) ? ' on' : ''), title: '고르기 (Shift를 누르고 누르면 사이 글도 함께)', 'aria-label': '이 글 고르기',
    onclick: (e) => { e.stopPropagation(); pickCard(it.code, e.shiftKey); } }, [S.sel.has(it.code) ? '✓' : '']);
  return el('article', {
    class: 'card' + (S.detail === it.code ? ' on' : '') + (S.sel.has(it.code) ? ' sel' : '') + (S.selMode ? ' selmode' : ''), 'data-code': it.code,
    onclick: (e) => { if (S.selMode) pickCard(it.code, e.shiftKey); else openDetail(it.code); }
  }, [pick, avatar(it), el('div', {}, kids)]);
}

function computeView() {
  const items = [...S.items.values()];
  for (const it of items) it.order = S.f.box === 'saved' ? it.savedOrder : S.f.box === 'liked' ? it.likedOrder : null;
  const f = { ...S.f, hideMissing: !S.f.showMissing };
  return sortItems(filterItems(items, f), S.f.sort, S.f.dir);
}
let lastKey = '';
function render(keepScroll) {
  // 없는 태그 조건은 버림 (빈 화면에 갇히지 않게)
  const have = new Set(allTags().map(([t]) => t));
  S.f.tags = S.f.tags.filter((t) => have.has(t));
  if (S.f.topic && !allTopics().some(([t]) => t === S.f.topic)) S.f.topic = '';
  renderSide();
  renderTop();
  S.view = computeView();
  const key = JSON.stringify([S.acct, S.f, S.selMode]);
  const list = $('#list');
  const ws = words(S.f.q);
  const keep = keepScroll && key === lastKey ? Math.max(S.shown, PAGE) : PAGE;
  lastKey = key;
  list.textContent = '';
  S.shown = 0;
  $('#count').textContent = `${S.view.length}편${S.f.q ? ` · "${S.f.q}" 검색` : ''}`;
  if (!S.view.length) {
    const why = !S.items.size ? (S.acct ? '아직 가져온 글이 없어요. ① 위 [저장됨 · 전체 확인]으로 모으기 → ② 반응 많은 글 골라 태그 → ③ 글을 열어 📋 레퍼런스로 내 글 기획' : '자료가 없어요. ① 위 [저장됨 · 전체 확인]으로 모으기 → ② 반응 많은 글 골라 태그 → ③ 글을 열어 📋 레퍼런스로 내 글 기획 (⚙ 설정에서 기존 자료도 가져올 수 있어요)') : '조건에 맞는 글이 없어요.';
    list.appendChild(el('div', { class: 'empty' }, [why, S.items.size ? el('div', {}, [el('button', { class: 'ghost', text: '조건 초기화', onclick: resetFilters })]) : null]));
  } else more(keep, ws);
  $('#bulk').hidden = !S.selMode;
  $('#bulkN').textContent = `선택 ${S.sel.size}편`;
  // v2.6: 걸러 낸 글이 있으면 "이 N편 모두 선택" 버튼, 선택 줄에는 추천 태그
  const filtered = !!(S.f.q || S.f.tags.length || S.f.topic || S.f.box !== 'all');
  const sa = $('#selAll');
  sa.hidden = !(filtered && S.view.length && !(S.selMode && S.sel.size === S.view.length));
  sa.textContent = `☑ 이 ${S.view.length}편 모두 선택`;
  const sg = $('#bulkSuggest'); sg.textContent = '';
  if (S.selMode) for (const t of suggestTags()) sg.appendChild(el('button', { class: 'chip sug', type: 'button', text: '#' + t, title: '태그 칸에 넣기', onclick: () => { const i = $('#bulkTag'); const cur = parseTags(i.value); if (!cur.includes(t)) i.value = cur.concat([t]).join(', '); i.focus(); } }));
  savePrefs();
  if (S.detail) { const it = S.items.get(S.detail); if (it) renderDetail(it); else closeDetail(); }
}
function more(n, ws) {
  const list = $('#list');
  const w = ws || words(S.f.q);
  const end = Math.min(S.view.length, S.shown + n);
  const frag = document.createDocumentFragment();
  for (let i = S.shown; i < end; i++) frag.appendChild(cardOf(S.view[i], w));
  list.appendChild(frag);
  S.shown = end;
}
new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting) && S.shown < S.view.length) more(PAGE); }, { root: $('#main'), rootMargin: '800px' }).observe($('#sentinel'));

// ---------- 상세 ----------
function openDetail(code) { S.detail = code; S.memoMsg = null; document.querySelectorAll('.card.on').forEach((c) => c.classList.remove('on')); const c = document.querySelector(`.card[data-code="${CSS.escape(code)}"]`); if (c) c.classList.add('on'); renderDetail(S.items.get(code)); }
function closeDetail() { S.detail = null; $('#detail').hidden = true; document.querySelectorAll('.card.on').forEach((c) => c.classList.remove('on')); }
function renderDetail(it) {
  const d = $('#detail');
  if (!it) { closeDetail(); return; }
  const active = document.activeElement;
  const typingMemo = active && active.id === 'memo' && d.contains(active);
  const draft = typingMemo ? active.value : null;
  d.hidden = false;
  d.textContent = '';
  const href = safeThreadsUrl(it.href);
  d.appendChild(el('div', { class: 'dhead' }, [avatar(it), el('div', {}, [el('b', { text: it.author || '(작성자 미확인)' }), it.topic ? el('button', { class: 'topic', text: '› ' + it.topic, onclick: () => toggleTopic(it.topic) }) : null, el('div', { class: 'hint', text: fmtDate(it.date) })]), el('button', { class: 'ghost close', text: '닫기', onclick: closeDetail })]));
  if (href) d.appendChild(el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, [el('button', { text: '원문 열기 ↗' })]));
  const others = it.threadParts.filter((p) => p.code !== it.code);
  if (it.threadLen > 1 && others.length) {
    // 타래: 1·2·3번 순서대로, 지금 글 표시
    const parts = it.threadParts.some((p) => p.code === it.code) ? it.threadParts : [{ code: it.code, pos: it.threadPos, text: it.text, imgs: it.imgs, video: it.video }].concat(others).sort((a, b) => (a.pos || 0) - (b.pos || 0));
    d.appendChild(el('h3', { text: `🧵 타래 ${parts.length}개${parts.length < it.threadLen ? ` (전체 ${it.threadLen}개 중)` : ''} · ${fmtDateTime(it.threadAt)} 가져옴` }));
    for (const p of parts) {
      const me = p.code === it.code;
      d.appendChild(el('div', { class: 'tpart' + (me ? ' me' : '') }, [
        el('div', { class: 'hint', text: `${p.pos || '?'}번${me ? ' · 저장·좋아요한 글' : ''}` }),
        el('div', { class: 'full' }, [highlight(p.text || '(본문 없음)', words(S.f.q))]),
        mediaBox({ imgs: p.imgs || [], media: p.media || [], video: !!p.video }, 10, me ? it.code : null)
      ]));
    }
  } else {
    d.appendChild(el('div', { class: 'full' }, [highlight(it.text || '(본문 없음)', words(S.f.q))]));
    const m = mediaBox(it, 10, it.code);
    if (m) d.appendChild(m);
  }
  if (it.threadLen > 1 && it.threadMissing) {
    d.appendChild(el('div', { class: 'row' }, [
      el('span', { class: 'hint', text: `이 글은 타래 ${it.threadLen}개 중 ${it.threadPos || '?'}번이에요.` }),
      el('button', { class: 'ghost', text: '이 글 타래 가져오기', onclick: () => startThreads([it.code]) })
    ]));
  }
  d.appendChild(countsRow(it, false));
  d.appendChild(refBox(it));
  const stTxt = (has, st, seen, miss) => !has ? '아님' : st === 'present' ? `있음 (${fmtDateTime(seen)} 확인)` : st === 'notFound' ? `최근 전체 확인에 없음 (${fmtDateTime(miss)}) · 자료는 그대로` : '기존 자료 · 확인 전';
  d.appendChild(el('div', { class: 'kv' }, [
    el('span', { text: '저장됨' }), el('span', { text: stTxt(it.saved, it.savedStatus, it.savedSeen, it.savedMissingAt) }),
    el('span', { text: '좋아요' }), el('span', { text: stTxt(it.liked, it.likedStatus, it.likedSeen, it.likedMissingAt) }),
    el('span', { text: '숫자 확인' }), el('span', { text: it.countsAt ? fmtDateTime(it.countsAt) : '미확인' }),
    el('span', { text: '자료실 추가' }), el('span', { text: fmtDateTime(it.addedAt) }),
    it.topic ? el('span', { text: '주제' }) : null, it.topic ? el('span', { text: it.topic }) : null
  ]));
  // 태그
  d.appendChild(el('h3', { text: '태그' }));
  const chips = el('div', { class: 'tagline' }, it.tags.map((t) => el('span', { class: 'chip' }, ['#' + t, el('button', { text: '✕', title: '이 글에서 빼기', onclick: () => tagCmd('tag.remove', [it.code], [t]) })])));
  if (!it.tags.length) chips.appendChild(el('span', { class: 'hint', text: '아직 없어요' }));
  d.appendChild(chips);
  const tin = el('input', { list: 'taglist', placeholder: '태그 입력 후 Enter (쉼표로 여러 개)' });
  const add = () => { const tg = parseTags(tin.value); if (tg.length) { tagCmd('tag.add', [it.code], tg); tin.value = ''; } };
  tin.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
  d.appendChild(el('div', { class: 'tagedit' }, [tin, el('button', { text: '추가', onclick: add })]));
  // 메모
  d.appendChild(el('h3', { text: '메모' }));
  const ta = el('textarea', { id: 'memo', placeholder: '나중에 찾을 때 도움이 될 한두 줄' });
  ta.value = draft !== null ? draft : it.memo;
  const mm = S.memoMsg && S.memoMsg.code === it.code ? S.memoMsg : null;
  const msg = el('div', { class: 'msg' + (mm && mm.err ? ' err' : ''), text: mm ? mm.text : '' });
  const base = it.memoVer;
  const setMsg = (text, err) => { S.memoMsg = { code: it.code, text, err }; msg.className = 'msg' + (err ? ' err' : ''); msg.textContent = text; };
  const save = async () => {
    setMsg('저장 중…');
    const r = await cmd({ cmd: 'memo.update', acct: S.acct, code: it.code, memo: ta.value, baseVer: base, reqId: reqId() });
    if (r.ok) { setMsg(`저장했어요 (${fmtDateTime(Date.now())})`); toast('메모를 저장했어요'); }
    else if (r.conflict) setMsg('다른 화면에서 먼저 고쳐서 덮어쓰지 않았어요. 아래 충돌 목록에 보관했어요.', true);
    else setMsg('저장 실패: ' + (r.error || ''), true);
    const cur = document.querySelector('#detail .msg');                // 그새 다시 그려졌으면 새 칸에도 표시
    if (cur && cur !== msg) { cur.className = msg.className; cur.textContent = msg.textContent; }
  };
  d.appendChild(ta);
  d.appendChild(el('div', { class: 'row' }, [el('button', { text: '메모 저장', onclick: save }), msg]));
  if (it.memoConflicts.length) {
    d.appendChild(el('div', { class: 'conflict' }, [
      el('b', { text: `보관한 다른 메모 ${it.memoConflicts.length}개 (자동으로 버리지 않았어요)` }),
      ...it.memoConflicts.map((c, i) => el('div', {}, [el('div', { text: `${c.from || ''} · ${fmtDateTime(c.at)}`, class: 'hint' }), el('div', { text: c.text }), el('button', { class: 'ghost', text: '이 메모로 바꾸기', onclick: () => resolveMemo(it.code, i) })])),
      el('button', { class: 'ghost', text: '지금 메모 유지하고 목록 지우기', onclick: () => resolveMemo(it.code, null) })
    ]));
  }
  if (typingMemo) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}
async function resolveMemo(code, keepIndex) {
  const r = await cmd({ cmd: 'memo.resolve', acct: S.acct, code, keepIndex, reqId: reqId() });
  if (!r.ok) toast('실패: ' + (r.error || ''), true);
}

// ---------- 태그 명령 ----------
async function tagCmd(c, codes, tags) {
  const r = await cmd({ cmd: c, acct: S.acct, codes, tags, reqId: reqId() });
  if (!r.ok) { toast('저장 실패: ' + (r.error || ''), true); return r; }
  toast(c === 'tag.add' ? `태그를 달았어요 (${r.changed}편)` : `태그를 뺐어요 (${r.changed}편)`);
  return r;
}
function toggleTag(t) { S.f.tags = S.f.tags.includes(t) ? S.f.tags.filter((x) => x !== t) : S.f.tags.concat([t]); render(); }
function ask(title, desc, value, okText, onOk) {
  const body = $('#modalBody');
  body.textContent = '';
  const inp = value === null ? null : el('input', { value, style: 'width:100%' });
  body.appendChild(el('h2', { text: title }));
  body.appendChild(el('p', { text: desc }));
  if (inp) body.appendChild(inp);
  body.appendChild(el('div', { class: 'row' }, [el('button', { text: okText, onclick: async () => { closeModal(); await onOk(inp ? inp.value : null); } }), el('button', { class: 'ghost', text: '취소', onclick: closeModal })]));
  $('#modal').hidden = false;
  if (inp) inp.focus();
}
function renameTag(t) {
  ask('태그 이름 바꾸기', `#${t} 태그가 붙은 글의 태그 이름만 바뀌어요. 글은 그대로예요.`, t, '바꾸기', async (v) => {
    const r = await cmd({ cmd: 'tag.rename', acct: S.acct, from: t, to: v, reqId: reqId() });
    toast(r.ok ? `${r.changed}편의 태그 이름을 바꿨어요` : '실패: ' + (r.error || ''), !r.ok);
  });
}
function deleteTag(t) {
  ask('태그 지우기', `#${t} 태그를 모든 글에서 떼요. 글과 메모는 그대로 남아요.`, null, '태그 지우기', async () => {
    const r = await cmd({ cmd: 'tag.delete', acct: S.acct, tag: t, reqId: reqId() });
    toast(r.ok ? `${r.changed}편에서 #${t}를 뗐어요` : '실패: ' + (r.error || ''), !r.ok);
  });
}

// ---------- 선택 ----------
// v2.6: 카드 고르기 — 하나라도 고르면 선택 모드가 자동으로 켜짐, Shift+클릭은 마지막으로 고른 글과의 사이를 모두
let lastPick = null;
function pickCard(code, shift) {
  if (shift && lastPick && lastPick !== code) {
    const idx = (c) => S.view.findIndex((x) => x.code === c);
    const a = idx(lastPick), b = idx(code);
    if (a >= 0 && b >= 0) { const [lo, hi] = a < b ? [a, b] : [b, a]; for (let i = lo; i <= hi; i++) S.sel.add(S.view[i].code); }
  } else if (S.sel.has(code)) S.sel.delete(code); else S.sel.add(code);
  lastPick = code;
  if (!S.selMode) { S.selMode = true; render(true); return; }
  if (shift) { render(true); return; }
  syncCard(code);
}
function syncCard(code) {
  const c = document.querySelector(`.card[data-code="${CSS.escape(code)}"]`);
  if (c) { c.classList.toggle('sel', S.sel.has(code)); const k = c.querySelector('.check'); if (k) k.textContent = S.sel.has(code) ? '☑' : '☐'; const p = c.querySelector('.pick'); if (p) { p.classList.toggle('on', S.sel.has(code)); p.textContent = S.sel.has(code) ? '✓' : ''; } }
  $('#bulkN').textContent = `선택 ${S.sel.size}편`;
}
function selectAllView() { for (const it of S.view) S.sel.add(it.code); S.selMode = true; render(true); setTimeout(() => { const i = $('#bulkTag'); if (i) i.focus(); }, 50); }
function suggestTags() {
  const out = []; const add = (t) => { t = String(t || '').replace(/^#/, '').trim(); if (t && t.length <= 30 && !out.includes(t)) out.push(t); };
  if (S.f.q) words(S.f.q).forEach(add);
  if (S.f.topic) add(S.f.topic);
  S.f.tags.forEach(add);
  allTags().slice(0, 4).forEach(([t]) => add(t));
  return out.slice(0, 6);
}
function toggleSel(code) {
  if (S.sel.has(code)) S.sel.delete(code); else S.sel.add(code);
  const c = document.querySelector(`.card[data-code="${CSS.escape(code)}"]`);
  if (c) { c.classList.toggle('sel', S.sel.has(code)); const k = c.querySelector('.check'); if (k) k.textContent = S.sel.has(code) ? '☑' : '☐'; }
  $('#bulkN').textContent = `선택 ${S.sel.size}편`;
}
$('#selMode').addEventListener('change', (e) => { S.selMode = e.target.checked; if (!S.selMode) { S.sel.clear(); lastPick = null; } render(true); });
$('#selAll').addEventListener('click', () => selectAllView());
$('#bulkAll').addEventListener('click', () => selectAllView());
$('#bulkClear').addEventListener('click', () => { S.sel.clear(); render(true); });
async function bulk(c) {
  const tags = parseTags($('#bulkTag').value);
  if (!tags.length) { $('#bulkMsg').textContent = '태그를 입력해 주세요'; return; }
  if (!S.sel.size) { $('#bulkMsg').textContent = '글을 먼저 골라 주세요'; return; }
  const r = await tagCmd(c, [...S.sel], tags);
  $('#bulkMsg').textContent = r.ok ? `${r.changed}편 반영` : '실패';
}
$('#bulkAdd').addEventListener('click', () => bulk('tag.add'));
$('#bulkRemove').addEventListener('click', () => bulk('tag.remove'));

// ---------- 위 막대 ----------
let qT = 0;
$('#q').addEventListener('input', (e) => { clearTimeout(qT); qT = setTimeout(() => { S.f.q = e.target.value; render(); }, 200); });
$('#sort').addEventListener('change', (e) => { S.f.sort = e.target.value; S.f.dir = 'desc'; render(); });
$('#dir').addEventListener('click', () => { S.f.dir = S.f.dir === 'desc' ? 'asc' : 'desc'; render(); });
$('#showMissing').addEventListener('change', (e) => { S.f.showMissing = e.target.checked; render(); });
$('#acct').addEventListener('change', (e) => { S.acct = e.target.value || null; S.sel.clear(); closeDetail(); loadAll(); refreshBanner(); });
function resetFilters() { S.f.q = ''; $('#q').value = ''; S.f.tags = []; S.f.topic = ''; S.f.box = 'all'; S.f.showMissing = false; render(); }
document.querySelectorAll('[data-job]').forEach((b) => b.addEventListener('click', async () => {
  const [kind, mode0] = b.dataset.job.split(':');
  const g = await guardJob(kind, mode0);   // v2.8: 동의·쉬기·24시간 확인
  if (!g.go) { Tour.resume(); return; }
  const mode = g.mode;
  const r = await cmd({ cmd: 'job.start', kind, mode });
  if (!r.ok) toast(r.error || '시작하지 못했어요', true);
  else toast('스레드 작은 창에서 가져오는 중이에요. 창을 닫지 말아 주세요.');
  await refreshState();
}));

// v2.7: 레퍼런스 내보내기 (글 1편 → AI에 붙여 넣을 마크다운)
function refBox(it) {
  const missing = it.threadLen > 1 && it.threadMissing;
  const waiting = S.refPending && S.refPending.code === it.code;
  return el('div', { class: 'refbox' }, [
    el('div', { class: 'rt', text: '📋 레퍼런스 내보내기' }),
    el('div', { class: 'hint', text: waiting ? '타래를 가져오는 중이에요. 다 가져오면 자동으로 이어서 해요.' : missing ? `타래 ${it.threadLen}개 중 일부만 있어요. 누르면 타래부터 가져온 뒤 이어서 해요.` : 'AI 채팅창에 붙여 넣고, 맨 아래 빈칸에 쓰고 싶은 글(상품·링크·주제)을 한 줄 적으세요.' }),
    el('div', { class: 'hint ref-note', text: '붙여 넣은 글은 그 AI 서비스(클로드·제미나이·챗GPT 등)로 옮겨져요. 원문을 그대로 게시하지 말고 구조와 아이디어만 참고하세요.' }),
    el('div', { class: 'row' }, [
      el('button', { class: 'ref-copy', text: '복사', disabled: waiting ? 'disabled' : null, onclick: () => refRun(it, 'copy') }),
      el('button', { class: 'ghost ref-file', text: 'md 파일 받기', disabled: waiting ? 'disabled' : null, onclick: () => refRun(it, 'file') })
    ])
  ]);
}
async function refCopy(it, auto) {
  const md = refMarkdown(it);
  try { await navigator.clipboard.writeText(md); toast('레퍼런스를 복사했어요. AI 채팅창에 붙여 넣고 빈칸만 채우세요.'); return true; }
  catch (e) { toast(auto ? '타래를 다 가져왔어요. [복사]를 한 번 더 눌러 주세요.' : '복사가 막혔어요. [md 파일 받기]를 눌러 주세요.', !auto); return false; }
}
function refDownload(it) {
  const u = URL.createObjectURL(new Blob([refMarkdown(it)], { type: 'text/markdown;charset=utf-8' }));
  const a = document.createElement('a'); a.href = u; a.download = refFileName(it);
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  toast('md 파일을 받았어요 (다운로드 폴더). AI에 첨부하고 빈칸만 채우세요.');
}
async function refRun(it, action) {
  if (it.threadLen > 1 && it.threadMissing) {
    S.refPending = { code: it.code, action };
    await startThreads([it.code]);
    if (S.refPending && !S.jobs.some((j) => j.status === 'running' && j.kind === 'thread')) { S.refPending = null; }
    if (S.detail === it.code) renderDetail(S.items.get(it.code));
    return;
  }
  if (action === 'copy') await refCopy(it, false); else refDownload(it);
}
function checkRefPending(jobEnded) {
  const p = S.refPending; if (!p) return;
  const it = S.items.get(p.code);
  if (!it) { S.refPending = null; return; }
  if (it.threadMissing && !jobEnded) return;
  S.refPending = null;
  if (it.threadMissing) toast('타래 일부를 못 가져와서 있는 글만 담았어요.', true);
  if (p.action === 'copy') refCopy(it, true); else refDownload(it);
  if (S.detail === it.code) renderDetail(it);
}

async function startThreads(codes) {
  if (!(await ensureConsent()) || !(await coolCheck())) { S.refPending = null; if (S.detail) renderDetail(S.items.get(S.detail)); return; }   // v2.8
  const r = await cmd({ cmd: 'thread.start', acct: S.acct, codes: codes || null });
  if (!r.ok) toast(r.error || '시작하지 못했어요', true);
  else toast(`타래 ${r.job.total}편을 작은 스레드 창에서 하나씩 가져와요. 창을 닫지 말아 주세요.`);
  await refreshState();
}
$('#btnThreads').addEventListener('click', () => startThreads(null));

// ---------- 안내 띠 (기존 자료) ----------
function refreshBanner() {
  const b = $('#banner');
  b.textContent = '';
  const real = S.accounts.filter((a) => a.id !== LEGACY);
  if (!S.migration && S.v1Count) {
    b.appendChild(el('span', { text: `이전 버전(v1)에 보관한 글 ${S.v1Count}편이 있어요. 지우지 않고 자료실로 복사해 올 수 있어요.` }));
    b.appendChild(el('button', { text: '기존 자료 가져오기', onclick: migrate }));
  } else if (S.legacyCount && real.length) {
    b.appendChild(el('span', { text: `기존 가져온 자료 ${S.legacyCount}편이 아직 계정에 연결되지 않았어요.` }));
    b.appendChild(el('button', { text: '계정에 연결하기', onclick: () => openSettings() }));
  } else if (S.legacyCount && !real.length) {
    b.appendChild(el('span', { text: `기존 자료 ${S.legacyCount}편을 "기존 가져온 자료"로 보관 중이에요. [가져오기]를 한 번 하면 계정을 알아낸 뒤 연결할 수 있어요.` }));
  }
  b.hidden = !b.childNodes.length;
}
async function migrate() {
  const r = await cmd({ cmd: 'migrate.v1' });
  if (!r.ok) { toast(r.error || '실패', true); return; }
  const s = r.summary;
  toast(`기존 자료 ${s.posts}편을 복사했어요`);
  showSummary('기존(v1) 자료 가져오기 결과', [
    `새로 들어온 글 ${s.posts}편 · 보관함 소속 ${s.members}개`, `태그 달린 글 ${s.tagged}편 · 메모 ${s.memos}개 · 메모 충돌 보관 ${s.conflicts}편`,
    s.skipped ? `형식이 맞지 않아 건너뛴 항목 ${s.skipped}개` : '건너뛴 항목 없음',
    '이전 버전 데이터는 지우지 않았어요. 언제든 이전 버전으로 돌아갈 수 있어요.',
    '계정을 모르는 자료라 "기존 가져온 자료"로 따로 두었어요. ⚙ 설정에서 계정에 연결하세요.'
  ]);
  await refreshState();
}

// ---------- 설정·백업·복원 ----------
let modalWait = null;
function closeModal() { $('#modal').hidden = true; if (modalWait) { const f = modalWait; modalWait = null; f(null); } }
// v2.8: 버튼을 고르면 그 값으로, 닫으면 null
function choose(title, paras, buttons) {
  return new Promise((res) => {
    if (modalWait) { const f = modalWait; modalWait = null; f(null); }
    const body = $('#modalBody');
    body.textContent = '';
    body.appendChild(el('h2', { text: title }));
    for (const t of paras) body.appendChild(el('p', { text: t }));
    body.appendChild(el('div', { class: 'row' }, buttons.map((b) => el('button', { class: b.ghost ? 'ghost' : '', 'data-choice': String(b.value), text: b.text, onclick: () => { modalWait = null; $('#modal').hidden = true; res(b.value); } }))));
    modalWait = res;
    $('#modal').hidden = false;
  });
}
async function ensureConsent() {
  const p = await cmd({ cmd: 'pref.get' });
  if (p.ok && p.consent && p.consent.v >= CONSENT_V) return true;
  const ok = await choose('시작하기 전에 꼭 읽어 주세요', CONSENT_TEXT, [{ text: '동의하고 시작', value: true }, { text: '취소', ghost: true, value: false }]);
  if (ok) await cmd({ cmd: 'pref.set', k: 'consent', v: { v: CONSENT_V, at: Date.now() } });
  return !!ok;
}
async function coolCheck() {
  const p = await cmd({ cmd: 'pref.get' });
  if (!(p.ok && p.coolUntil && p.coolUntil > Date.now())) return true;
  const go = await choose('잠시 쉬어 가는 게 좋아요', [`최근 수집이 스레드 응답 오류로 멈췄어요. 계정 제한을 피하려면 ${fmtDateTime(p.coolUntil)} 이후에 다시 하는 게 안전해요.`, '지금 꼭 필요하면 진행해도 되지만, 또 오류가 나면 오늘은 쉬어 주세요.'], [{ text: '나중에 할게요', value: false }, { text: '그래도 진행', ghost: true, value: true }]);
  if (go) await cmd({ cmd: 'pref.set', k: 'coolUntil', v: 0 });
  return !!go;
}
// 수집 시작 전 확인 → { go, mode }
async function guardJob(kind, mode) {
  if (!(await ensureConsent())) return { go: false };
  if (!(await coolCheck())) return { go: false };
  if (mode === 'full') {
    const last = S.jobs.find((j) => j.kind === kind && j.mode === 'full' && j.status === 'complete');
    if (last && last.endedAt && Date.now() - last.endedAt < 24 * 3600 * 1000) {
      const c = await choose('오늘 이미 전체 확인을 했어요', [`${kindLabel(kind)} 전체 확인을 ${fmtDateTime(last.endedAt)}에 끝냈어요. 하루에 여러 번 처음부터 끝까지 넘기면 스레드가 제한할 수 있어요.`, '새로 저장한 글만 가져오려면 [새 글만]으로 충분해요.'], [{ text: '새 글만 가져오기', value: 'new' }, { text: '그래도 전체 확인', ghost: true, value: 'full' }, { text: '취소', ghost: true, value: null }]);
      if (!c) return { go: false };
      mode = c;
    }
  }
  return { go: true, mode };
}
const kindLabel = (k) => (k === 'saved' ? '저장됨' : k === 'liked' ? '좋아요' : '타래');
$('#modalX').addEventListener('click', closeModal);
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
function showSummary(title, lines) {
  const body = $('#modalBody');
  body.textContent = '';
  body.appendChild(el('h2', { text: title }));
  for (const l of lines) body.appendChild(el('p', { text: l }));
  body.appendChild(el('div', { class: 'row' }, [el('button', { text: '확인', onclick: closeModal })]));
  $('#modal').hidden = false;
}
function download(name, text) {
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const stamp = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`; };
function pickFile(onText) {
  const inp = el('input', { type: 'file', accept: '.json,application/json' });
  inp.addEventListener('change', async () => { const f = inp.files && inp.files[0]; if (!f) return; if (f.size > 200 * 1024 * 1024) { toast('파일이 너무 커요', true); return; } onText(await f.text()); });
  inp.click();
}
function openSettings() {
  const body = $('#modalBody');
  body.textContent = '';
  body.appendChild(el('h2', { text: '설정 · 백업' }));
  body.appendChild(el('h4', { text: '계정' }));
  const real = S.accounts.filter((a) => a.id !== LEGACY);
  body.appendChild(el('p', { text: real.length ? real.map((a) => `${a.username ? '@' + a.username : '(이름 미확인)'} · ID ${a.id}`).join(' / ') : '아직 없어요. [가져오기]를 한 번 하면 로그인한 계정을 알아내요.' }));
  body.appendChild(el('h4', { text: '기존(v1) 자료' }));
  body.appendChild(el('p', { text: S.migration ? `가져옴: ${fmtDateTime(S.migration.at)} · 글 ${S.migration.summary.posts}편` : S.v1Count ? `이 확장 안에 이전 버전 자료 ${S.v1Count}편이 있어요.` : '이 확장 안에는 이전 버전 자료가 없어요. 이전 버전에서 받은 💾 백업 파일로 가져올 수 있어요.' }));
  const r1 = el('div', { class: 'row' });
  if (S.v1Count) r1.appendChild(el('button', { text: S.migration ? '다시 가져오기 (중복 없이 합침)' : '기존 자료 가져오기', onclick: () => { closeModal(); migrate(); } }));
  r1.appendChild(el('button', { class: 'ghost', text: 'v1 백업 파일에서 가져오기', onclick: () => pickFile(async (t) => {
    let data; try { data = JSON.parse(t); } catch (e) { toast('JSON 파일이 아니에요', true); return; }
    const r = await cmd({ cmd: 'migrate.v1file', data });
    if (!r.ok) { toast(r.error || '실패', true); return; }
    closeModal(); showSummary('v1 백업 파일 가져오기 결과', [`새로 들어온 글 ${r.summary.posts}편 · 태그 달린 글 ${r.summary.tagged}편 · 메모 충돌 보관 ${r.summary.conflicts}편`, '"기존 가져온 자료"로 따로 두었어요.']); refreshState();
  }) }));
  body.appendChild(r1);
  if (S.legacyCount) {
    body.appendChild(el('p', { text: `계정에 연결 안 된 기존 자료 ${S.legacyCount}편. 연결하면 같은 글은 한 글로 합치고 태그는 합집합, 서로 다른 메모는 둘 다 보관해요.` }));
    if (real.length) {
      const sel = el('select', {}, real.map((a) => el('option', { value: a.id, text: a.username ? '@' + a.username : 'ID ' + a.id })));
      body.appendChild(el('div', { class: 'row' }, [sel, el('button', { text: '이 계정에 연결', onclick: async () => {
        const r = await cmd({ cmd: 'legacy.link', toAcct: sel.value, reqId: reqId() });
        if (!r.ok) { toast(r.error || '실패', true); return; }
        closeModal(); showSummary('기존 자료 연결 결과', [`새 글 ${r.posts}편 · 새 소속 ${r.members}개 · 정리(태그·메모) 합침 ${r.notes}편`, '이미 있던 글은 한 글로 합쳤어요.']);
        S.acct = sel.value; await refreshState(); await loadAll();
      } })]));
    } else body.appendChild(el('p', { text: '먼저 [가져오기]를 한 번 해서 계정을 알아내야 연결할 수 있어요.' }));
  }
  body.appendChild(el('h4', { text: '작은 사진 보관' }));
  const thumbP = el('p', { text: '확인 중…' });
  body.appendChild(thumbP);
  const thumbBtn = el('button', { class: 'ghost', text: '지금 만들기', onclick: async () => { await cmd({ cmd: 'thumbs.run', acct: S.acct }); thumbP.textContent = '만드는 중이에요. 사진 주소가 살아 있는 글만 만들 수 있어요.'; } });
  body.appendChild(el('div', { class: 'row' }, [thumbBtn]));
  if (S.acct && S.acct !== LEGACY) cmd({ cmd: 'thumbs.status', acct: S.acct }).then((r) => { if (r && r.ok) thumbP.textContent = `사진 있는 글 ${r.withImgs}편 중 ${r.have}편 보관${r.need ? ` · 아직 ${r.need}편` : ''}${r.busy ? ' · 만드는 중' : ''}. 원래 사진 주소가 만료되면 이 작은 사진(가로 360px)으로 보여줘요. 가져오기가 끝나면 자동으로 만들어요.`; });
  else thumbP.textContent = '계정을 고르면 상태가 보여요.';
  body.appendChild(el('h4', { text: '영상 보관' }));
  const vidP = el('p', { text: '확인 중…' });
  const keepBox = el('input', { type: 'checkbox', id: 'vidKeep' });
  keepBox.addEventListener('change', async () => { await cmd({ cmd: 'videos.keep', on: keepBox.checked }); toast(keepBox.checked ? '영상 보관을 켰어요' : '영상 보관을 껐어요 (이미 받은 영상은 그대로)'); });
  const vidBtn = el('button', { class: 'ghost', text: '지금 받기', onclick: async () => { const r = await cmd({ cmd: 'videos.run', acct: S.acct }); vidP.textContent = r.ok ? '받는 중이에요. 영상 주소가 살아 있는 글만 받을 수 있어요.' : (r.error || '실패'); } });
  body.appendChild(vidP);
  body.appendChild(el('div', { class: 'row' }, [el('label', { class: 'hint' }, [keepBox, ' 가져오기가 끝나면 영상도 받아 두기 (가장 작은 화질)']), vidBtn]));
  if (S.acct && S.acct !== LEGACY) cmd({ cmd: 'videos.status', acct: S.acct }).then((r) => { if (r && r.ok) { keepBox.checked = r.keep; vidP.textContent = `영상 글 ${r.withVid}편 중 ${r.have}편 보관 (${(r.bytes / 1048576).toFixed(1)}MB)${r.need ? ` · 아직 ${r.need}편` : ''}${r.busy ? ' · 받는 중' : ''}. 원래 영상 주소가 만료되면 보관한 파일로 재생해요. 영상 하나가 80MB를 넘으면 건너뛰어요.`; } });
  else vidP.textContent = '계정을 고르면 상태가 보여요.';
  // v2.8: 저장 공간 · 내 자료 · 업데이트 · 의견
  body.appendChild(el('h4', { text: '저장 공간' }));
  const stP = el('p', { text: '확인 중…' });
  const capSel = el('select', { id: 'vidCap' }, [[500, '500MB'], [1024, '1GB'], [2048, '2GB (기본)'], [5120, '5GB'], [0, '제한 없음']].map(([v, t]) => el('option', { value: String(v), text: t })));
  capSel.addEventListener('change', async () => { await cmd({ cmd: 'pref.set', k: 'vidCapMB', v: Number(capSel.value) }); toast('영상 전체 한도를 바꿨어요'); });
  const clrBtn = el('button', { class: 'ghost', id: 'btnClearVideos', text: '🗑 보관 영상 모두 지우기', onclick: async () => {
    const ok = await choose('보관 영상 모두 지우기', ['자료실에 받아 둔 영상 파일만 지워요. 글·태그·메모·작은 사진은 그대로예요.', '지운 영상은 원래 주소가 살아 있으면 다시 받을 수 있지만, 주소가 만료된 영상은 되살릴 수 없어요.'], [{ text: '영상 지우기', value: true }, { text: '취소', ghost: true, value: false }]);
    if (!ok) { openSettings(); return; }
    const r = await cmd({ cmd: 'videos.clear' });
    toast(r.ok ? '보관 영상을 지웠어요' : '실패', !r.ok);
    openSettings();
  } });
  body.appendChild(stP);
  body.appendChild(el('div', { class: 'row' }, [el('label', { class: 'hint' }, ['영상 전체 한도 ', capSel]), clrBtn]));
  (async () => {
    let used = '';
    try { const e = await navigator.storage.estimate(); used = `전체 사용 약 ${(e.usage / 1048576).toFixed(1)}MB`; } catch (er) { used = '전체 사용량 확인 안 됨'; }
    const v = await cmd({ cmd: 'videos.total' });
    if (v && v.ok) { capSel.value = String(v.capMB); stP.textContent = `${used} · 그중 보관 영상 ${(v.bytes / 1048576).toFixed(1)}MB. 영상이 한도를 넘으면 새 영상은 받지 않아요${v.capHit ? ' (한도에 닿아 멈춘 적 있어요)' : ''}. 크롬에서 확장을 삭제하면 이 자료가 모두 지워져요.`; }
    else stP.textContent = used;
  })();
  body.appendChild(el('h4', { text: '내 자료와 개인정보' }));
  body.appendChild(el('p', { text: '모은 글·태그·메모·사진·영상은 이 PC의 크롬 안에만 있어요. 다른 서버로 보내지 않아요. 업데이트 확인을 위해 하루 한 번 깃허브(api.github.com)에 최신 버전만 물어봐요(내 자료는 보내지 않음).' }));
  body.appendChild(el('div', { class: 'row' }, [el('button', { class: 'ghost', text: '처음 안내 다시 보기', onclick: async () => { await choose('ThreadKeep 안내', CONSENT_TEXT, [{ text: '확인', value: true }]); openSettings(); } })]));
  body.appendChild(el('h4', { text: '업데이트' }));
  const upP = el('p', { text: `지금 버전 v${VERSION}` });
  const upBox = el('input', { type: 'checkbox', id: 'updOn' });
  upBox.addEventListener('change', async () => { await cmd({ cmd: 'pref.set', k: 'updOn', v: upBox.checked }); toast(upBox.checked ? '새 버전 알림을 켰어요' : '새 버전 알림을 껐어요'); });
  body.appendChild(upP);
  body.appendChild(el('div', { class: 'row' }, [el('label', { class: 'hint' }, [upBox, ' 새 버전이 나오면 알려 주기 (하루 한 번 확인)']), el('button', { class: 'ghost', id: 'btnUpdNow', text: '지금 확인', onclick: async () => { upP.textContent = '확인 중…'; const r = await checkUpdate(true, true); upP.textContent = r; } })]));
  cmd({ cmd: 'pref.get' }).then((p) => { if (!p.ok) return; upBox.checked = p.updOn !== false; upP.textContent = `지금 버전 v${VERSION}${p.updCheckAt ? ` · 마지막 확인 ${fmtDateTime(p.updCheckAt)}` : ''}${p.updLatest && cmpVer(p.updLatest.v, VERSION) === 1 ? ` · 새 버전 v${p.updLatest.v} 있음` : ''}`; });
  body.appendChild(el('h4', { text: '의견 · 오류 제보' }));
  body.appendChild(el('div', { class: 'row' }, [
    el('a', { class: 'btnlink', href: FEEDBACK_URL, target: '_blank', rel: 'noopener noreferrer', text: '💬 의견 보내기' }),
    el('button', { class: 'ghost', id: 'btnErrInfo', text: '🧾 오류 정보 복사', onclick: copyErrorInfo }),
    el('span', { class: 'hint', text: '오류 정보에는 버전·작업 기록만 들어가요 (글 내용·계정 이름 제외)' })
  ]));
  body.appendChild(el('h4', { text: '사용 안내' }));
  body.appendChild(el('div', { class: 'row' }, [el('button', { class: 'ghost', id: 'btnTourAgain', text: '🧭 가이드 다시 보기', onclick: () => { closeModal(); Tour.start(0); } }), el('span', { class: 'hint', text: '버튼 하나씩 밝게 비추며 순서대로 알려 줘요' })]));
  body.appendChild(el('h4', { text: '백업 · 복원' }));
  body.appendChild(el('p', { text: '백업 파일에는 계정·글·보관함 소속·태그·메모·확인 시각이 들어가요. 이미지는 주소만 들어가고, 주소가 만료되면 원문에서 봐야 해요.' }));
  body.appendChild(el('div', { class: 'row' }, [
    el('button', { text: '💾 백업 받기', onclick: async () => { const r = await cmd({ cmd: 'export' }); if (!r.ok) { toast('실패', true); return; } download(`스레드자료실_백업_${stamp()}.json`, JSON.stringify(r.data)); toast(`백업을 받았어요 (글 ${r.data.posts.length}편)`); } }),
    el('button', { class: 'ghost', text: '📂 백업에서 복원 (합치기)', onclick: () => pickFile(async (t) => {
      let data; try { data = JSON.parse(t); } catch (e) { toast('JSON 파일이 아니에요', true); return; }
      const c = await cmd({ cmd: 'import.check', data });
      if (!c.ok) { toast(c.error || '이 파일은 복원할 수 없어요', true); return; }
      const s = c.summary;
      ask('백업 복원 (합치기)', `파일: 계정 ${s.accounts} · 글 ${s.posts}편${s.badPosts ? ` (형식 오류 ${s.badPosts})` : ''} · 소속 ${s.members} · 태그 달린 글 ${s.tagged}편 · ${fmtDateTime(c.exportedAt)} 백업. 지금 자료는 지우지 않고 합쳐요. 같은 파일을 여러 번 넣어도 중복되지 않아요.`, null, '합치기', async () => {
        const r = await cmd({ cmd: 'import', data });
        if (!r.ok) { toast(r.error || '복원 실패 (지금 자료는 그대로예요)', true); return; }
        showSummary('복원 결과', [`새 글 ${r.posts}편 · 새 소속 ${r.members}개 · 정리 합침 ${r.notes}편`]);
        await refreshState(); await loadAll();
      });
    }) })
  ]));
  body.appendChild(el('h4', { text: '데이터 안내' }));
  body.appendChild(el('p', { text: '자료는 이 PC의 크롬 확장 저장소(IndexedDB)에만 있어요. 확장을 "삭제"하면 함께 지워지니 가끔 백업을 받아 두세요. 숫자는 가져온 시점의 값이에요. 수집은 스레드가 스스로 받아오는 응답만 읽고, 사람 속도로 스크롤해요.' }));
  $('#modal').hidden = false;
}
$('#btnSettings').addEventListener('click', openSettings);

// ---------- 상태·알림 ----------
async function refreshState() {
  const r = await cmd({ cmd: 'state' });
  if (!r.ok) return;
  S.accounts = r.accounts;
  S.legacyCount = r.legacyCount;
  S.v1Count = r.v1Count;
  S.migration = r.migration;
  S.jobs = r.jobs;
  const ids = S.accounts.map((a) => a.id).concat(S.legacyCount ? [LEGACY] : []);
  const prev = S.acct;
  if (!S.acct || !ids.includes(S.acct)) S.acct = ids[0] || null;
  refreshBanner();
  renderSide();
  renderTop();
  if (started && S.acct !== prev) await loadAll();        // 보던 계정이 바뀌면(첫 자료가 생김 등) 목록 다시 읽기
}
let started = false;
let pending = new Set();
let pendT = 0;
chrome.runtime.onMessage.addListener((m) => {
  if (!m || !m.evt) return;
  if (m.type === 'job') {
    const i = S.jobs.findIndex((j) => j.id === m.job.id);
    if (i >= 0) S.jobs[i] = m.job; else S.jobs.unshift(m.job);
    renderJob();
    if (m.job.status !== 'running') {
      refreshState().then(() => {
        if (m.job.acct && (!S.acct || S.acct === LEGACY || !S.items.size)) { S.acct = m.job.acct; loadAll(); }
      });
      if (m.job.status === 'complete') setTimeout(() => Tour.onJobDone(), 1200);
      if (m.job.kind === 'thread' && S.refPending) setTimeout(() => checkRefPending(true), 2500);   // v2.7: 타래가 끝나면 레퍼런스 이어서
      toast(m.job.status === 'complete' ? (m.job.kind === 'thread' ? `타래 가져오기 완료 · ${m.job.msg || ''}` : `가져오기 완료 · ${m.job.total}편`) : `가져오기 ${m.job.status === 'cancelled' ? '취소' : '멈춤'} · ${m.job.msg || ''}`, m.job.status !== 'complete');
    }
    return;
  }
  if (m.type === 'changed') {
    if (m.all || !m.codes) { if (!m.acct || m.acct === S.acct) loadAll(); refreshState(); return; }
    if (m.acct !== S.acct) { if (!S.acct) refreshState(); return; }
    for (const c of m.codes) pending.add(c);
    clearTimeout(pendT);
    pendT = setTimeout(() => { const cs = [...pending]; pending = new Set(); reloadCodes(cs); }, 150);
  }
});


// ---------- v2.5 온보딩 가이드 (코치마크: 대상만 밝게 비추고 말풍선으로 순서 안내) ----------
const TOUR_KEY = 'tk_tour_v1';
const TOUR_STEPS = [
  { sel: '[data-job="saved:full"]', title: '저장한 글 모으기', text: '먼저 여기를 눌러 스레드에 저장(북마크)한 글을 처음부터 끝까지 모아요. 작은 스레드 창이 열리면 다른 창에 가리지 않게 화면에 보이게 두세요.', wait: true },
  { sel: '[data-job="liked:full"]', title: '좋아요한 글 모으기', text: '저장됨 모으기가 끝난 뒤에 눌러 주세요. 두 개를 동시에 누르면 창이 겹쳐 하나가 멈출 수 있어요.', wait: true },
  { sel: '#list .card', title: '글에 태그 달기', text: '글을 누르면 오른쪽에 자세히 보기가 열려요. 거기서 태그와 메모를 달고, 타래 나머지도 볼 수 있어요.', needCard: true },
  { sel: '#q', title: '한 번에 찾기', text: '본문·작성자·태그·메모·주제를 한 번에 검색해요. 띄어 쓴 단어는 모두 들어간 글만 보여요.' },
  { sel: '#selModeLbl', title: '여러 글에 한 번에 태그', text: '검색이나 주제로 좁힌 뒤 "이 N편 모두 선택"을 누르거나, 카드 왼쪽 위 동그라미로 골라요(Shift를 누르면 사이 글도 함께). 위에 생기는 줄에서 태그를 한 번에 달아요.' },
  { sel: '#boxes', title: '보관함·태그·주제', text: '저장됨과 좋아요를 나눠 보고, 아래 태그나 스레드 주제를 눌러 좁힐 수 있어요.' },
  { sel: '#btnSettings', title: '백업과 설정', text: '💾 백업·복원, 저장 공간(영상 지우기), 새 버전 알림, 💬 의견 보내기, 그리고 이 가이드 다시 보기가 여기 있어요.' }
];
const Tour = (() => {
  let st = null; let box = null; let onClick = null;
  const load = () => { try { return JSON.parse(localStorage.getItem(TOUR_KEY) || 'null'); } catch (e) { return null; } };
  const save = () => { try { localStorage.setItem(TOUR_KEY, JSON.stringify(st)); } catch (e) { /* 저장 못 해도 진행 */ } };
  function hide() {
    if (box) { box.remove(); box = null; }
    if (onClick) { onClick.el.removeEventListener('click', onClick.fn, true); onClick = null; }
    window.removeEventListener('resize', place); document.removeEventListener('scroll', place, true);
  }
  function finish(skipped) {
    hide(); st = { step: TOUR_STEPS.length, paused: false, done: true, seenBulk: true }; save();
    toast(skipped ? '가이드를 건너뛰었어요. ⚙ 설정에서 다시 볼 수 있어요' : '가이드 끝! ⚙ 설정에서 언제든 다시 볼 수 있어요');
  }
  function target() {
    const s = TOUR_STEPS[st.step]; if (!s) return null;
    const t = document.querySelector(s.sel);
    return t && t.getBoundingClientRect().width ? t : null;
  }
  function place() {
    if (!box) return;
    const t = target(); if (!t) return;
    const r = t.getBoundingClientRect(); const pad = 6;
    const hole = box.querySelector('.tour-hole');
    hole.style.left = (r.left - pad) + 'px'; hole.style.top = (r.top - pad) + 'px';
    hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px';
    const tip = box.querySelector('.tour-tip');
    const tw = tip.offsetWidth, th = tip.offsetHeight, vw = innerWidth, vh = innerHeight;
    let top = r.bottom + 14, arrow = 'up';
    if (top + th > vh - 10) { top = r.top - th - 14; arrow = 'down'; }
    let left = Math.max(10, Math.min(vw - tw - 10, r.left + r.width / 2 - tw / 2));
    if (top < 10 || (r.height > vh * 0.45 && vw - r.right > tw + 30)) {          // 큰 대상(글 카드)은 오른쪽 옆에
      if (vw - r.right > tw + 30) { left = r.right + 18; top = Math.max(10, Math.min(vh - th - 10, r.top + 20)); arrow = 'left'; }
      else { top = Math.min(vh - th - 10, Math.max(10, r.top + 10)); arrow = 'none'; }
      tip.style.left = left + 'px'; tip.style.top = top + 'px'; tip.dataset.arrow = arrow; tip.style.setProperty('--ay', '22px'); return;
    }
    if (r.left < 260 && r.width < 260 && arrow !== 'none') left = Math.min(vw - tw - 10, Math.max(10, r.left));
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    tip.dataset.arrow = arrow;
    tip.style.setProperty('--ax', Math.max(18, Math.min(tw - 18, r.left + r.width / 2 - left)) + 'px');
  }
  function show() {
    hide();
    while (st.step < TOUR_STEPS.length) {
      const s = TOUR_STEPS[st.step];
      if (s.needCard && !document.querySelector(s.sel)) { st.step++; continue; }
      if (!document.querySelector(s.sel)) { st.step++; continue; }
      break;
    }
    if (st.step >= TOUR_STEPS.length) { finish(false); return; }
    st.paused = false; save();
    const s = TOUR_STEPS[st.step]; const t = target();
    if (!t) { st.step++; show(); return; }
    t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const n = TOUR_STEPS.length;
    box = el('div', { id: 'tour', role: 'dialog', 'aria-label': '사용 안내' }, [
      el('div', { class: 'tour-hole' }),
      el('div', { class: 'tour-tip' }, [
        el('div', { class: 'tour-step', text: st.single ? '새 기능' : `${st.step + 1} / ${n}` }),
        el('div', { class: 'tour-title', text: s.title }),
        el('p', { class: 'tour-text', text: s.text + (s.wait ? ' (밝게 보이는 버튼을 눌러 보세요)' : '') }),
        el('div', { class: 'tour-btns' }, [
          el('button', { class: 'ghost tour-skip', text: '건너뛰기', onclick: () => finish(true) }),
          el('span', { class: 'grow' }),
          st.step > 0 && !st.single ? el('button', { class: 'ghost', text: '이전', onclick: () => { st.step = Math.max(0, st.step - 1); show(); } }) : null,
          el('button', { class: 'tour-next', text: st.single ? '알겠어요' : st.step === n - 1 ? '시작하기' : (s.wait ? '나중에 할게요 · 다음' : '다음'), onclick: () => { if (st.single) { finish(false); return; } st.step++; show(); } })
        ])
      ])
    ]);
    document.body.appendChild(box);
    if (s.wait) {
      const fn = () => { st.step++; st.paused = true; save(); hide(); toast('모으기가 끝나면 다음 안내가 이어져요'); };
      t.addEventListener('click', fn, true); onClick = { el: t, fn };
    }
    place();
    window.addEventListener('resize', place); document.addEventListener('scroll', place, true);
    setTimeout(place, 50);
  }
  return {
    start(step) { st = { step: step || 0, paused: false, done: false }; save(); show(); },
    maybeStart() {
      st = load();
      if (!st) { if (!S.items.size) this.start(0); return; }
      if (st.done && !st.seenBulk && S.items.size) {                           // v2.6 새 기능 한 번만 안내
        const i = TOUR_STEPS.findIndex((x) => x.sel === '#selModeLbl');
        st = { step: i, paused: false, done: false, seenBulk: true, single: true }; save(); setTimeout(show, 700); return;
      }
      if (st.paused && !S.jobs.some((j) => j.status === 'running')) setTimeout(show, 600); },
    onJobDone() { if (st && st.paused && !st.done) setTimeout(show, 900); },
    resume() { if (st && st.paused && !st.done && !S.jobs.some((j) => j.status === 'running')) { st.step = Math.max(0, st.step - 1); st.paused = false; save(); setTimeout(show, 300); } },   // v2.8: 동의 창에서 취소하면 그 단계로
    key(e) { if (box && e.key === 'Escape') finish(true); },
    active() { return !!box; }
  };
})();
document.addEventListener('keydown', (e) => Tour.key(e));

// ---------- 시작 ----------
(async () => {
  const p = loadPrefs();
  if (p && p.f) S.f = { ...S.f, ...p.f, q: '' };
  if (p && p.acct) S.acct = p.acct;
  await refreshState();
  await loadAll();
  started = true;
  Tour.maybeStart();
  const fl = $('#lnkFeedback'); if (fl) fl.href = FEEDBACK_URL;
  setTimeout(() => checkUpdate(false, false), 1500);   // v2.8
})();

// ---------- v2.8 업데이트 알림 · 오류 정보 ----------
async function checkUpdate(force, report) {
  const p = await cmd({ cmd: 'pref.get' });
  if (!p.ok) return '확인하지 못했어요';
  if (!force && p.updOn === false) return '알림이 꺼져 있어요';
  let latest = p.updLatest || null;
  let msg = '';
  if (force || !p.updCheckAt || Date.now() - p.updCheckAt > 24 * 3600 * 1000) {
    await cmd({ cmd: 'pref.set', k: 'updCheckAt', v: Date.now() });
    try {
      const r = await fetch(RELEASE_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', credentials: 'omit' });
      if (r.ok) {
        const arr = await r.json();
        const j = (Array.isArray(arr) ? arr : []).find((x) => x && !x.draft && !x.prerelease) || {};
        if (!j.tag_name) msg = '아직 올라온 릴리스가 없어요';
        const v = String(j.tag_name || '').replace(/^v/, '');
        if (cmpVer(v, '0.0.0') !== null) {
          latest = { v, url: safeReleaseUrl(j.html_url), notes: String(j.body || '').replace(/\r/g, '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 4).join('\n').slice(0, 400), at: Date.now() };
          await cmd({ cmd: 'pref.set', k: 'updLatest', v: latest });
        }
      } else msg = `확인하지 못했어요 (${r.status})`;
    } catch (e) { msg = '확인하지 못했어요 (인터넷 연결 확인)'; }
  }
  const newer = latest && cmpVer(latest.v, VERSION) === 1;
  renderUpdBanner(newer ? latest : null);
  if (newer && p.updSeen !== latest.v && !Tour.active() && $('#modal').hidden) {
    await cmd({ cmd: 'pref.set', k: 'updSeen', v: latest.v });
    showUpdateModal(latest);
  }
  if (newer) return `새 버전 v${latest.v}이 있어요 (지금 v${VERSION})`;
  return msg || `최신 버전이에요 (v${VERSION})`;
}
const UPDATE_STEPS = '받는 법: zip을 받아 지금 쓰는 ThreadKeep 폴더에 덮어쓰기 → chrome://extensions 에서 ThreadKeep ↻(새로고침). ⚠️ 확장을 삭제하면 모은 자료가 지워지니 삭제하지 마세요.';
function renderUpdBanner(latest) {
  const b = $('#upd');
  if (!b) return;
  b.textContent = '';
  b.hidden = !latest;
  if (!latest) return;
  b.appendChild(el('span', { text: `🔔 새 버전 v${latest.v}이 나왔어요 (지금 v${VERSION})` }));
  b.appendChild(el('a', { class: 'btnlink', href: safeReleaseUrl(latest.url), target: '_blank', rel: 'noopener noreferrer', text: '받으러 가기' }));
  b.appendChild(el('button', { class: 'ghost', text: '받는 법', onclick: () => showUpdateModal(latest) }));
}
function showUpdateModal(latest) {
  const body = $('#modalBody');
  body.textContent = '';
  body.appendChild(el('h2', { text: `🔔 새 버전 v${latest.v}이 나왔어요` }));
  if (latest.notes) body.appendChild(el('pre', { class: 'upd-notes', text: latest.notes }));
  body.appendChild(el('p', { text: UPDATE_STEPS }));
  body.appendChild(el('div', { class: 'row' }, [
    el('a', { class: 'btnlink', href: safeReleaseUrl(latest.url), target: '_blank', rel: 'noopener noreferrer', text: '받으러 가기' }),
    el('button', { class: 'ghost', text: '💾 먼저 백업 받기', onclick: async () => { const r = await cmd({ cmd: 'export' }); if (!r.ok) { toast('실패', true); return; } download(`스레드자료실_백업_${stamp()}.json`, JSON.stringify(r.data)); toast(`백업을 받았어요 (글 ${r.data.posts.length}편)`); } }),
    el('button', { class: 'ghost', text: '나중에', onclick: closeModal })
  ]));
  $('#modal').hidden = false;
}
async function copyErrorInfo() {
  const ua = navigator.userAgent;
  const chromeV = (/Chrome\/([\d.]+)/.exec(ua) || [])[1] || '?';
  const os = /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '기타';
  let used = '?';
  try { const e = await navigator.storage.estimate(); used = (e.usage / 1048576).toFixed(1) + 'MB'; } catch (er) { /* 무시 */ }
  const v = await cmd({ cmd: 'videos.total' });
  const lines = [
    'ThreadKeep 오류 정보 (글 내용·계정 이름은 넣지 않았어요)',
    `확장 버전: v${VERSION}`,
    `크롬: ${chromeV} (${os})`,
    `계정 수: ${S.accounts.filter((a) => a.id !== LEGACY).length} · 지금 계정 글 수: ${S.items.size}`,
    `저장 공간: 전체 ${used} · 영상 ${v && v.ok ? (v.bytes / 1048576).toFixed(1) + 'MB' : '?'}`,
    '최근 작업:'
  ].concat(S.jobs.slice(0, 5).map((j) => `- ${fmtDateTime(j.startedAt)} ${kindLabel(j.kind)} ${j.kind === 'thread' ? '가져오기' : j.mode === 'new' ? '새 글' : '전체 확인'} · ${j.status} · ${j.kind === 'thread' ? `${j.done || 0}/${j.total || 0}` : `${j.total || 0}편`}${j.msg ? ' · ' + String(j.msg).slice(0, 120) : ''}`));
  const text = lines.join('\n');
  try { await navigator.clipboard.writeText(text); toast('오류 정보를 복사했어요. 의견 보내기 폼의 내용 칸에 붙여 넣어 주세요.'); }
  catch (e) { showSummary('오류 정보 (직접 복사해 주세요)', lines); }
  return text;
}
