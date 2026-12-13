'use client';

/**
 * 커리어 탐색(/jobs/explore) — 모바일 앱(teenpath/mobile) 「찾기」 화면과 상세 화면을 그대로 쓴다.
 *
 * 화면과 데이터는 모바일 소스·모바일 JSON(src/content/generated/axis/*)으로 만든
 * 웹 빌드(public/career-explore)다. 모바일을 고친 뒤에는 `pnpm sync:career-explore` 로 다시 싣는다.
 *
 * 레이아웃
 * - 넓은 화면(lg 이상): 왼쪽 전체 줄기(찾기) + 오른쪽 부분 줄기(유형·별자리 상세)(나머지 폭)로 두고,
 *   개별 학교는 780px 팝업으로 연다. 같은 빌드를 칸마다(iframe name) 띄우고 이 페이지가 잇는다.
 *   아무것도 고르지 않았으면 지금 탭의 첫 항목을 오른쪽에 연다(1번째 항목 기본 선택).
 * - 좁은 화면: 앱과 똑같이 한 칸에서 오간다.
 *
 * 주소창: ?view=/hs/meister 처럼 상세(또는 한 칸일 때 지금 화면) 경로를, 학교 팝업이 열려 있으면 &popup=/school/… 을
 * 적어 새로고침·공유해도 같은 곳이 열린다.
 * 예전 링크(?tab=admission|university|star, ?starId=…&jobId=…)도 앱 경로로 바꿔 연다.
 */

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { CAREER_EXPLORE_APP } from './config';
import {
  CareerExploreDetailSkeleton,
  CareerExploreListSkeleton,
  CareerExplorePopupSkeleton,
  CareerExploreSingleSkeleton,
} from './components/CareerExploreSkeletons';

type AppStage = 'highschool' | 'admission' | 'career' | 'field';

/** 예전 웹 탭 id → 모바일 찾기 탭(stage) */
const LEGACY_TAB_TO_STAGE: Record<string, AppStage> = {
  admission: 'highschool',
  university: 'admission',
  star: 'career',
};

/** 상세 경로가 어느 찾기 탭에 속하는지 (왼쪽 목록 탭을 맞출 때 쓴다) */
const STAGE_BY_PREFIX: readonly [string, AppStage][] = [
  ['/hs/', 'highschool'],
  ['/school/', 'highschool'],
  ['/admission/', 'admission'],
  ['/admission-hub', 'admission'],
  ['/university/', 'admission'],
  ['/star/', 'career'],
  ['/job/', 'career'],
  ['/field/', 'field'],
];

const APP_STAGES: readonly AppStage[] = ['highschool', 'admission', 'career', 'field'];

function stageOf(path: string | null): AppStage | null {
  if (!path) return null;
  if (isFindPath(path)) {
    const stage = new URLSearchParams(path.split('?')[1] ?? '').get('stage') as AppStage | null;
    return stage && APP_STAGES.includes(stage) ? stage : null;
  }
  return STAGE_BY_PREFIX.find(([prefix]) => path.startsWith(prefix))?.[1] ?? null;
}

function isFindPath(path: string) {
  const start = CAREER_EXPLORE_APP.startPath;
  return path === start || path.startsWith(`${start}?`);
}

/** 앱 안 경로만 받는다(다른 사이트 주소·상위 경로로 새지 않게). */
function safeAppPath(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('..')) return null;
  return value;
}

/** 웹 주소의 쿼리 → 앱 안에서 처음 열 경로 */
function initialAppPath(params: URLSearchParams | null): string {
  const start = CAREER_EXPLORE_APP.startPath;
  if (!params) return start;
  const view = safeAppPath(params.get('view'));
  if (view) return view;

  const starId = params.get('starId')?.replace(/-star$/, '');
  const jobId = params.get('jobId');
  if (jobId) {
    // 모바일 직업 id는 "별:직업" 꼴이다 (예: tech:ai-engineer).
    const id = jobId.includes(':') ? jobId : starId ? `${starId}:${jobId}` : null;
    if (id) return `/job/${encodeURIComponent(id)}`;
  }
  if (starId) return `/star/${encodeURIComponent(starId)}`;

  const stage = LEGACY_TAB_TO_STAGE[params.get('tab') ?? ''];
  return stage ? `${start}?stage=${stage}` : start;
}

/** 앱 경로 → 웹 주소. 찾기 첫 화면이면 깔끔하게 /jobs/explore, 학교 팝업이 열려 있으면 &popup= 을 붙인다. */
function syncWebUrl(appPath: string | null, popupPath: string | null = null) {
  const query = new URLSearchParams();
  if (appPath && appPath !== CAREER_EXPLORE_APP.startPath) query.set('view', appPath);
  if (popupPath) query.set('popup', popupPath);
  const qs = query.toString();
  const next = qs ? `/jobs/explore?${qs}` : '/jobs/explore';
  if (`${window.location.pathname}${window.location.search}` !== next) {
    window.history.replaceState(window.history.state, '', next);
  }
}

/** 지난번 오른쪽에 열어 둔 항목. 알 수 있는 상세 경로일 때만 쓴다. */
function readSavedSelection(): string | null {
  try {
    const saved = safeAppPath(window.localStorage.getItem(CAREER_EXPLORE_APP.selectionStorageKey));
    return saved && !isFindPath(saved) && !isPopupPath(saved) && stageOf(saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveSelection(path: string) {
  if (isFindPath(path) || isPopupPath(path) || !stageOf(path)) return;
  try {
    window.localStorage.setItem(CAREER_EXPLORE_APP.selectionStorageKey, path);
  } catch {
    // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 기억하지 않는다
  }
}

const isPopupPath = (path: string | null): path is string => !!path && path.startsWith(CAREER_EXPLORE_APP.popupPathPrefix);
const samePath = (a: string | null, b: string | null) => {
  if (!a || !b) return false;
  try {
    return decodeURIComponent(a) === decodeURIComponent(b);
  } catch {
    return a === b;
  }
};

type FrameMessage = {
  type?: string;
  path?: unknown;
  href?: unknown;
  stage?: unknown;
  first?: unknown;
  title?: unknown;
  emoji?: unknown;
  height?: unknown;
};

function postToFrame(frame: HTMLIFrameElement | null, message: Record<string, unknown>) {
  frame?.contentWindow?.postMessage(message, window.location.origin);
}

/** lg(1024px) 이상이면 2컬럼. 첫 렌더(서버)는 아직 모르므로 null. */
function useWideLayout() {
  const [wide, setWide] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia(CAREER_EXPLORE_APP.splitMediaQuery);
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide;
}

const FRAME_CLASS = 'block h-full w-full border-0';
/**
 * 화면 높이 = 뷰포트 - 헤더(65/73px) - 위아래 여백(PAGE_PADDING_CLASS).
 * 여백을 바꾸면 두 값을 함께 맞춘다 (모바일 16px·16px, md 이상 32px·32px).
 */
const HEIGHT_CLASS = 'h-[calc(100dvh-65px-32px)] md:h-[calc(100dvh-73px-64px)] overflow-hidden rounded-2xl border border-white/10';
const PAGE_PADDING_CLASS = 'px-0 py-4 md:py-8';
/**
 * 2컬럼은 틀 안에서 스크롤하지 않는다. 앱이 알려 준 내용 높이만큼 칸을 늘려 페이지 전체가 길게 스크롤된다.
 * 내용이 짧아도 최소 한 화면 높이는 채운다.
 */
const SPLIT_MIN_HEIGHT_CLASS = 'min-h-[calc(100dvh-65px-32px)] md:min-h-[calc(100dvh-73px-64px)]';

/* ── 넓은 화면: 왼쪽 전체 줄기(찾기) + 오른쪽 부분 줄기(상세) + 학교 팝업 ── */
function SplitExplore() {
  const searchParams = useSearchParams();
  const listRef = useRef<HTMLIFrameElement>(null);
  const detailRef = useRef<HTMLIFrameElement>(null);
  const popupRef = useRef<HTMLIFrameElement>(null);

  // 처음 열 경로 — 왼쪽(전체 줄기)에서 무조건 하나가 선택돼 있어야 두 화면이 함께 나온다.
  // 우선순위: 주소(?view·예전 링크) → 주소의 탭(?tab, 그 탭 첫 항목) → 지난번 고른 항목(localStorage) → 마이스터고.
  // 학교 경로면 그 학교는 팝업으로 연다.
  const [initial] = useState(() => {
    const path = initialAppPath(searchParams);
    const popupParam = safeAppPath(searchParams?.get('popup') ?? null);
    const popup = isPopupPath(popupParam) ? popupParam : isPopupPath(path) ? path : null;
    const tabOnly = isFindPath(path) ? stageOf(path) : null;
    const detail =
      isFindPath(path) || isPopupPath(path)
        ? tabOnly
          ? null // 탭만 정해졌으면 목록이 그 탭의 첫 항목을 알려 준다
          : readSavedSelection() ?? CAREER_EXPLORE_APP.defaultDetailPath
        : path;
    const stage = stageOf(detail) ?? tabOnly;
    return {
      listSrc: `${CAREER_EXPLORE_APP.basePath}${CAREER_EXPLORE_APP.startPath}${stage ? `?stage=${stage}` : ''}`,
      detailPath: detail,
      popupPath: popup,
    };
  });
  const [detailSrc, setDetailSrc] = useState<string | null>(
    initial.detailPath ? `${CAREER_EXPLORE_APP.basePath}${initial.detailPath}` : null
  );
  const [listReady, setListReady] = useState(false);
  /** 앱이 알려 준 칸별 내용 높이(px). 이만큼 iframe을 늘려 페이지가 스크롤된다. */
  const [listHeight, setListHeight] = useState<number | null>(null);
  const [detailHeight, setDetailHeight] = useState<number | null>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const [detailReady, setDetailReady] = useState(false);
  const detailPathRef = useRef<string | null>(initial.detailPath);
  const listStageRef = useRef<AppStage | null>(null);

  // 학교 팝업: iframe은 한 번 만들면 닫아도 숨겨 두고, 다음 학교는 앱 안에서 바꿔 연다(유형 데이터를 다시 읽지 않게).
  const [popupSrc, setPopupSrc] = useState<string | null>(
    initial.popupPath ? `${CAREER_EXPLORE_APP.basePath}${initial.popupPath}` : null
  );
  const [popupOpen, setPopupOpen] = useState(!!initial.popupPath);
  const [popupReady, setPopupReady] = useState(false);
  const popupPathRef = useRef<string | null>(initial.popupPath);
  const popupShownRef = useRef<string | null>(null);
  /** 팝업 머리줄에 적을 학교 이름 (앱이 알려 준다) */
  const [popupTitle, setPopupTitle] = useState<{ title: string; emoji: string } | null>(null);

  /** 오른쪽 칸에 경로를 연다. 아직 칸이 없으면 만들고, 있으면 앱 안에서 바꿔 연다(데이터를 다시 읽지 않게). */
  const openDetail = useCallback((href: unknown) => {
    const path = safeAppPath(href);
    if (!path) return;
    detailPathRef.current = path;
    if (!detailRef.current) {
      setDetailSrc(`${CAREER_EXPLORE_APP.basePath}${path}`);
      return;
    }
    postToFrame(detailRef.current, { type: 'career-explore:go', href: path });
  }, []);

  const closePopup = useCallback(() => {
    setPopupOpen(false);
    popupPathRef.current = null;
    syncWebUrl(detailPathRef.current, null);
  }, []);

  const openPopup = useCallback((href: unknown) => {
    const path = safeAppPath(href);
    if (!isPopupPath(path)) return;
    popupPathRef.current = path;
    setPopupOpen(true);
    syncWebUrl(detailPathRef.current, path);
    if (!popupRef.current) {
      setPopupReady(false);
      setPopupSrc(`${CAREER_EXPLORE_APP.basePath}${path}`);
      return;
    }
    if (samePath(path, popupShownRef.current)) {
      setPopupReady(true);
      return;
    }
    setPopupReady(false);
    setPopupTitle(null);
    // 숨겨 둔 팝업이 다시 보인 뒤에 화면을 바꿔야 앱이 제 폭으로 그린다.
    window.requestAnimationFrame(() => postToFrame(popupRef.current, { type: 'career-explore:go', href: path }));
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const fromList = event.source === listRef.current?.contentWindow;
      const fromDetail = !!detailRef.current && event.source === detailRef.current.contentWindow;
      const fromPopup = !!popupRef.current && event.source === popupRef.current.contentWindow;
      if (!fromList && !fromDetail && !fromPopup) return;
      const data = event.data as FrameMessage | null;

      switch (data?.type) {
        case 'career-explore:path': {
          const path = safeAppPath(data.path);
          if (fromList) {
            setListReady(true);
            return;
          }
          if (fromPopup) {
            popupShownRef.current = path;
            setPopupReady(true);
            if (popupPathRef.current && isPopupPath(path)) {
              popupPathRef.current = path;
              syncWebUrl(detailPathRef.current, path);
            }
            return;
          }
          setDetailReady(true);
          if (!path) return;
          const changed = detailPathRef.current !== path;
          detailPathRef.current = path;
          syncWebUrl(path, popupPathRef.current);
          // 긴 상세를 내려 본 뒤 다른 항목을 고르면 새 상세의 처음부터 보여 준다.
          const top = splitRef.current ? splitRef.current.getBoundingClientRect().top + window.scrollY - 16 : 0;
          if (changed && window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
          // 고른 항목을 기억해 다음에 들어오면 바로 연다.
          saveSelection(path);
          // 왼쪽 목록: 열린 항목 강조 + 다른 탭의 항목이면 그 탭으로 옮긴다.
          postToFrame(listRef.current, { type: 'career-explore:selected', path });
          const stage = stageOf(path);
          if (stage && stage !== listStageRef.current) postToFrame(listRef.current, { type: 'career-explore:stage', stage });
          return;
        }
        case 'career-explore:tab': {
          if (!fromList) return;
          const stage = APP_STAGES.includes(data.stage as AppStage) ? (data.stage as AppStage) : null;
          listStageRef.current = stage;
          // 1번째 항목 기본 선택: 오른쪽이 비었거나 다른 탭 것을 보고 있으면 이 탭의 첫 항목을 연다.
          if (stage && stageOf(detailPathRef.current) !== stage) openDetail(data.first);
          return;
        }
        case 'career-explore:open':
          // 목록에서 고른 항목, 또는 학교 팝업 안에서 학교가 아닌 화면 → 팝업을 닫고 오른쪽 상세에서 연다.
          closePopup();
          openDetail(data.href);
          return;
        case 'career-explore:popup':
          openPopup(data.href);
          return;
        case 'career-explore:height': {
          const height = typeof data.height === 'number' && Number.isFinite(data.height) ? Math.max(0, Math.round(data.height)) : null;
          if (height === null) return;
          if (fromList) setListHeight(height);
          else if (fromDetail) setDetailHeight(height);
          return;
        }
        case 'career-explore:title':
          if (fromPopup && typeof data.title === 'string') {
            setPopupTitle({ title: data.title, emoji: typeof data.emoji === 'string' ? data.emoji : '🏫' });
          }
          return;
        case 'career-explore:close':
          if (fromPopup) closePopup();
          return;
        case 'career-explore:list': {
          if (fromPopup) closePopup();
          const stage = stageOf(safeAppPath(data.href));
          if (stage) postToFrame(listRef.current, { type: 'career-explore:stage', stage });
          return;
        }
      }
    };
    window.addEventListener('message', onMessage);
    // 이 페이지보다 칸이 먼저 떴으면 첫 알림을 놓쳤으니 다시 알려 달라고 한다.
    postToFrame(listRef.current, { type: 'career-explore:hello' });
    postToFrame(detailRef.current, { type: 'career-explore:hello' });
    postToFrame(popupRef.current, { type: 'career-explore:hello' });
    return () => window.removeEventListener('message', onMessage);
  }, [openDetail, openPopup, closePopup]);

  // 팝업이 열린 동안: 바깥 Esc로 닫기 + 뒤 페이지 스크롤 막기
  useEffect(() => {
    if (!popupOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePopup();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [popupOpen, closePopup]);

  return (
    <div
      ref={splitRef}
      className={`flex w-full overflow-hidden rounded-2xl border border-white/10 ${SPLIT_MIN_HEIGHT_CLASS}`}
      style={{ backgroundColor: CAREER_EXPLORE_APP.background }}
    >
      <aside
        aria-label="커리어 탐색 전체 목록"
        className={`relative shrink-0 border-r border-white/10 ${CAREER_EXPLORE_APP.listWidthClass}`}
      >
        <iframe
          ref={listRef}
          name={CAREER_EXPLORE_APP.listFrameName}
          src={initial.listSrc}
          title="커리어 탐색 전체 목록"
          className={`${FRAME_CLASS} ${SPLIT_MIN_HEIGHT_CLASS}`}
          style={listHeight ? { height: listHeight } : undefined}
          allow="clipboard-write"
        />
        {listReady ? null : <CareerExploreListSkeleton />}
      </aside>
      <section aria-label="커리어 탐색 상세" className="relative min-w-0 flex-1">
        {detailSrc ? (
          <iframe
            ref={detailRef}
            name={CAREER_EXPLORE_APP.detailFrameName}
            src={detailSrc}
            title="커리어 탐색 상세"
            className={`${FRAME_CLASS} ${SPLIT_MIN_HEIGHT_CLASS}`}
            style={detailHeight ? { height: detailHeight } : undefined}
            allow="clipboard-write; fullscreen"
          />
        ) : null}
        {detailReady ? null : <CareerExploreDetailSkeleton />}
      </section>

      {popupSrc ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={popupTitle ? `${popupTitle.title} 학교 상세` : '학교 상세'}
          className={popupOpen ? 'fixed inset-0 z-[80] flex items-center justify-center p-4' : 'hidden'}
        >
          <button
            type="button"
            aria-label="학교 상세 닫기"
            className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            onClick={closePopup}
          />
          <div
            className="relative flex h-[min(92dvh,960px)] w-full flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
            style={{ maxWidth: CAREER_EXPLORE_APP.popupWidthPx, backgroundColor: CAREER_EXPLORE_APP.background }}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <h2 className="min-w-0 truncate text-base font-bold text-white">
                {popupReady && popupTitle ? (
                  <>
                    <span aria-hidden>{popupTitle.emoji} </span>
                    {popupTitle.title}
                    <span className="ml-2 text-xs font-medium text-white/50">학교 상세</span>
                  </>
                ) : (
                  <span className="text-white/60">🏫 학교 상세</span>
                )}
              </h2>
              <button
                type="button"
                onClick={closePopup}
                aria-label="닫기"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.07] text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative min-h-0 flex-1">
              <iframe
                ref={popupRef}
                name={CAREER_EXPLORE_APP.popupFrameName}
                src={popupSrc}
                title="학교 상세"
                className={FRAME_CLASS}
                allow="clipboard-write; fullscreen"
              />
              {popupReady ? null : <CareerExplorePopupSkeleton />}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ── 좁은 화면: 앱과 똑같이 한 칸 ─────────────────────────────────── */
function SingleExplore() {
  const searchParams = useSearchParams();
  const frameRef = useRef<HTMLIFrameElement>(null);
  // iframe 주소는 처음 한 번만 정한다. 이후 주소창은 앱이 알려 준 것을 따라 적을 뿐이다.
  const [src] = useState(() => `${CAREER_EXPLORE_APP.basePath}${initialAppPath(searchParams)}`);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    let fallbackTimer: number | undefined;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame?.contentWindow) return;
      const data = event.data as FrameMessage | null;
      if (data?.type !== 'career-explore:path') return;
      setReady(true);
      const path = safeAppPath(data.path);
      if (path) syncWebUrl(path);
    };
    // 앱이 알림을 못 보내는 경우에도 스켈레톤이 남지 않게 한다.
    const onLoad = () => {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(() => setReady(true), CAREER_EXPLORE_APP.readyFallbackMs);
    };
    window.addEventListener('message', onMessage);
    frame?.addEventListener('load', onLoad);
    if (frame?.contentDocument?.readyState === 'complete') onLoad();
    postToFrame(frame, { type: 'career-explore:hello' });
    return () => {
      window.removeEventListener('message', onMessage);
      frame?.removeEventListener('load', onLoad);
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  return (
    <div className={`relative w-full ${HEIGHT_CLASS}`} style={{ backgroundColor: CAREER_EXPLORE_APP.background }}>
      <iframe ref={frameRef} src={src} title="커리어 탐색" className={FRAME_CLASS} allow="clipboard-write; fullscreen" />
      {ready ? null : <CareerExploreSingleSkeleton />}
    </div>
  );
}

function CareerExploreContent() {
  const wide = useWideLayout();
  if (wide === null) {
    return (
      <div className={`relative w-full ${HEIGHT_CLASS}`} style={{ backgroundColor: CAREER_EXPLORE_APP.background }}>
        <CareerExploreSingleSkeleton />
      </div>
    );
  }
  return wide ? <SplitExplore /> : <SingleExplore />;
}

export default function JobsExplorePage() {
  return (
    <div className={PAGE_PADDING_CLASS}>
    <Suspense
      fallback={
        <div className={`relative w-full ${HEIGHT_CLASS}`} style={{ backgroundColor: CAREER_EXPLORE_APP.background }}>
          <CareerExploreSingleSkeleton />
        </div>
      }
    >
      <CareerExploreContent />
    </Suspense>
    </div>
  );
}
