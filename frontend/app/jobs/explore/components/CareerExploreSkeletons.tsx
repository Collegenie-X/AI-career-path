'use client';

/**
 * 커리어 탐색(모바일 앱 웹 빌드) 로딩 스켈레톤.
 * 앱이 첫 화면을 그리기 전까지 실제 모바일 화면과 같은 골격을 보여 준다.
 * - 전체 줄기(왼쪽·한 칸): 찾기 화면 — 히어로 · 탭 · 도구 줄 · 궤도 · 2열 카드
 * - 부분 줄기(오른쪽, 칸 폭 전체): 유형·별자리 상세 — 히어로 카드 · 탭 · 학교 카드 줄 · 본문
 * - 학교 팝업: 학교 하나의 상세
 */

import { CAREER_EXPLORE_APP } from '../config';

const BLOCK = 'animate-pulse bg-white/[0.06]';
const CARD = 'animate-pulse border border-white/10 bg-[#1A1A2E]';
/** 모바일 theme MAX_WIDTH 와 같은 본문 폭 */
const COLUMN = 'mx-auto flex w-full max-w-[560px] flex-col gap-4 px-4 pt-4';

function SkeletonShell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="absolute inset-0 overflow-hidden"
      style={{ backgroundColor: CAREER_EXPLORE_APP.background }}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** 찾기 화면 골격 (왼쪽 전체 줄기 · 좁은 화면 한 칸 공통) */
function FindSkeletonBody() {
  return (
    <div className={COLUMN} aria-hidden>
      <div className={`h-[168px] rounded-[20px] ${CARD}`} />
      <div className={`h-11 rounded-full ${BLOCK}`} />
      <div className={`h-10 rounded-[20px] ${CARD}`} />
      <div className="aspect-[4/3] w-full animate-pulse rounded-[20px] border border-white/10 bg-[#08080F]" />
      <div className={`h-16 rounded-[14px] ${CARD}`} />
      <div className={`h-4 w-40 rounded ${BLOCK}`} />
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-[150px] rounded-[14px] ${CARD}`} />
        ))}
      </div>
    </div>
  );
}

/** 왼쪽 전체 줄기 — 찾기 화면 */
export function CareerExploreListSkeleton() {
  return (
    <SkeletonShell label="커리어 탐색 목록 불러오는 중">
      <FindSkeletonBody />
    </SkeletonShell>
  );
}

/** 오른쪽 부분 줄기 — 선택된 항목(처음에는 마이스터고) 상세가 뜨기 전 */
export function CareerExploreDetailSkeleton() {
  return (
    <SkeletonShell label="커리어 탐색 상세 불러오는 중">
      <div className="flex w-full flex-col gap-4 px-4 pt-4" aria-hidden>
        <div className={`h-[170px] rounded-[20px] ${CARD}`} />
        <div className={`h-11 rounded-full ${BLOCK}`} />
        <div className={`h-4 w-44 rounded ${BLOCK}`} />
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`h-24 rounded-[14px] ${CARD}`} />
          ))}
        </div>
        <div className={`h-16 rounded-[14px] ${CARD}`} />
        <div className={`h-36 rounded-[14px] ${CARD}`} />
      </div>
    </SkeletonShell>
  );
}

/** 학교 팝업 — 학교 하나의 상세가 뜨기 전 */
export function CareerExplorePopupSkeleton() {
  return (
    <SkeletonShell label="학교 상세 불러오는 중">
      <div className="mx-auto flex w-full flex-col gap-4 px-4 pt-4" aria-hidden>
        <div className="flex gap-2">
          {[96, 64, 88, 120].map((w) => (
            <div key={w} className={`h-7 rounded-full ${BLOCK}`} style={{ width: w }} />
          ))}
        </div>
        <div className={`h-[190px] rounded-[20px] ${CARD}`} />
        <div className={`h-11 rounded-full ${BLOCK}`} />
        <div className="grid grid-cols-2 gap-2">
          {[0, 1].map((i) => (
            <div key={i} className={`h-20 rounded-[14px] ${CARD}`} />
          ))}
        </div>
        <div className={`h-40 rounded-[14px] ${CARD}`} />
      </div>
    </SkeletonShell>
  );
}

/** 좁은 화면 한 칸 — 찾기 화면 */
export function CareerExploreSingleSkeleton() {
  return (
    <SkeletonShell label="커리어 탐색 불러오는 중">
      <FindSkeletonBody />
    </SkeletonShell>
  );
}
