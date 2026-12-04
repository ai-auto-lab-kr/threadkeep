/*
 * 파일: jobs.js
 * PC 경로: D:\Claude_모든작업\하위도메인_만들기\불편함_해결책_ai_auto_lab\스레드앱_저장_정리\크롬확장_스레드\v2.8\jobs.js
 *          (대표님 설치본: ...\크롬확장_스레드\v2.7\jobs.js 에 덮어씀 · 확장 ID 유지)
 * 버전: v2.6 (v2.0 새 파일 + 실타래 + 스레드 같은 카드·사진·주제 + 영상 보관·반응 줄·글꼴 + ThreadKeep 마크·로딩 + 온보딩 가이드 + 여러 글 한꺼번에)
 * v2.6 (2026-12-03 13:20): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.5 (2026-12-03 12:40): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.4 (2026-12-03 12:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.3 (2026-12-03 08:00): 바뀐 것 없음 (버전 표기만 맞춤)
 * v2.2 (2026-12-02 22:10): 바뀐 것 없음 (버전 표기만 맞춤)
 * 작성: 2026-12-02 17:20 (KST) · Claude로 제작
 * 대화 주소: https://claude.ai/code/session_01VoK9EDnpR8dzMXaHbZaf5E
 * 하는 일: 수집 작업 규칙 (브라우저 API 없음 → node 시험 가능). 작업 상태는 IndexedDB(jobs)에 저장해
 *   서비스 워커가 꺼졌다 켜져도 이어서 판정함.
 *   - 작업을 시작할 때 jobId·보관함 종류(kind)·방식(new/full)을 고정, 첫 응답의 계정 ID로 계정 고정
 *   - 다른 보관함·다른 계정·끝난 작업에 온 응답은 버림 (지연 응답이 엉뚱한 곳에 쓰지 못함)
 *   - 완주 증거: 첫 페이지(커서 없음)부터, 모든 다음 페이지의 요청 커서가 앞서 받은 끝 커서 중 하나이고,
 *     마지막 페이지가 "다음 없음"이어야 함. 이 경우에만 이번 목록에서 빠진 글의 소속을 notFound 로 바꿈
 *   - 스크롤 멈춤·시간 초과·화면에 안 보임은 완주 증거가 아님 → 부분 완료(기존 소속 그대로)
 * v2.1 (2026-12-02 19:20): 타래 가져오기 작업(mode 'thread')도 같은 끝내기 규칙 사용
 */
import { applyPage, finalizeFull, getJob, putJob, allJobs } from './db.js';

export const KNOWN_STOP = 10;
export const STALE_MS = 120000;

export async function startJob(db, { id, kind, mode, t }) {
  const running = (await allJobs(db)).filter((j) => j.status === 'running' && j.kind === kind);
  if (running.length) return { ok: false, error: `이미 ${kind === 'saved' ? '저장됨' : '좋아요'} 가져오기가 진행 중이에요`, job: running[0] };
  const job = {
    id, kind, mode: mode === 'new' ? 'new' : 'full', status: 'running', startedAt: t, heartbeatAt: t,
    acct: null, acctName: '', pages: 0, order: [], cursors: [], firstOk: false, chainBroken: false, ended: false,
    newCount: 0, knownStreak: 0, total: 0, reason: '', msg: '', missing: 0
  };
  await putJob(db, job);
  return { ok: true, job };
}

// 페이지 하나 반영. 반환: { ok, stop, ended, job }
export async function onPage(db, { jobId, page, t }) {
  const job = await getJob(db, jobId);
  if (!job || job.status !== 'running') return { ok: false, stop: true, reason: 'not-running' };
  if (!page || page.kind !== job.kind) return { ok: false, stop: false, reason: 'other-kind' };
  if (!page.viewer) return { ok: false, stop: false, reason: 'no-account' };
  if (job.acct && page.viewer !== job.acct) {
    await endJob(db, { jobId, reason: 'account', msg: '수집 중에 다른 계정 응답이 와서 멈췄어요', t });
    return { ok: false, stop: true, reason: 'account-changed' };
  }
  job.acct = page.viewer;
  if (page.viewerName) job.acctName = page.viewerName;
  // 이어짐 확인
  if (page.after === null) {
    if (job.pages === 0) job.firstOk = true;
    else job.chainBroken = true;                       // 중간에 처음부터 다시 받음 → 완주 판정 보류
  } else if (!job.cursors.includes(page.after)) job.chainBroken = true;
  if (page.endCursor && !job.cursors.includes(page.endCursor)) { job.cursors.push(page.endCursor); if (job.cursors.length > 20000) job.cursors.shift(); }
  if (page.hasNext === false) job.ended = true;
  const r = await applyPage(db, { acct: job.acct, kind: job.kind, posts: page.posts, t, jobId, viewerName: job.acctName });
  const known = new Set(r.known);
  for (const p of page.posts) {
    if (!job.order.includes(p.code)) job.order.push(p.code);
    if (known.has(p.code)) job.knownStreak++; else job.knownStreak = 0;
  }
  job.newCount += r.newCount;
  job.pages++;
  job.total = job.order.length;
  job.heartbeatAt = t;
  await putJob(db, job);
  const stop = job.mode === 'new' && job.knownStreak >= KNOWN_STOP;
  return { ok: true, stop, ended: job.ended, job };
}

export async function heartbeat(db, { jobId, t }) {
  const job = await getJob(db, jobId);
  if (!job) return { status: 'none' };
  if (job.status === 'running') { job.heartbeatAt = t; await putJob(db, job); }
  return { status: job.status, ended: job.ended };
}

export function isComplete(job, reason) {
  return reason === 'done' && job.mode === 'full' && job.firstOk && job.ended && !job.chainBroken && !!job.acct;
}

export async function endJob(db, { jobId, reason, msg, t }) {
  const job = await getJob(db, jobId);
  if (!job) return null;
  if (job.status !== 'running') return job;            // 이미 끝남 (두 번 와도 한 번만)
  job.reason = reason;
  job.msg = msg || '';
  job.endedAt = t;
  if (isComplete(job, reason)) {
    const f = await finalizeFull(db, { acct: job.acct, kind: job.kind, order: job.order, t });
    job.missing = f.missing;
    job.status = 'complete';
  } else if (reason === 'done' && (job.mode === 'new' || job.mode === 'thread')) job.status = 'complete';
  else if (reason === 'cancelled') job.status = 'cancelled';
  else job.status = job.pages > 0 ? 'partial' : 'failed';
  if (job.status !== 'complete' && job.mode === 'full' && reason === 'done') job.msg = job.msg || (job.chainBroken ? '중간 페이지 이어짐을 확인하지 못해 빠진 글 표시는 하지 않았어요' : !job.ended ? '마지막 페이지를 확인하지 못해 빠진 글 표시는 하지 않았어요' : '처음 페이지를 확인하지 못해 빠진 글 표시는 하지 않았어요');
  job.cursors = [];                                     // 끝난 작업의 커서는 버림
  await putJob(db, job);
  return job;
}

// 응답이 끊긴 작업(창 닫힘·서비스 워커 종료 등) 정리
export async function sweepStale(db, t) {
  const out = [];
  for (const j of await allJobs(db)) {
    if (j.status === 'running' && t - (j.heartbeatAt || j.startedAt) > STALE_MS) out.push(await endJob(db, { jobId: j.id, reason: 'interrupted', msg: '응답이 끊겨 멈췄어요', t }));
  }
  return out;
}
