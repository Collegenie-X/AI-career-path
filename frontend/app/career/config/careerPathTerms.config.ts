/**
 * 커리어 패스 템플릿의 한 해를 나누는 네 칸 (모바일 플랜의 학기·방학 칸과 같은 기준).
 * 항목에 term이 있으면 상세 트리는 연차 → 학기·방학 칸 → 항목으로 그린다.
 * 학기 중은 끊기지 않게만 잇고, 큰 작업은 방학에 몰아 한다.
 */
export type CareerPathTermId = 's1' | 'v1' | 's2' | 'v2';

export type CareerPathTerm = {
  readonly id: CareerPathTermId;
  readonly label: string;
  readonly months: string;
  readonly emoji: string;
  readonly vacation: boolean;
  /** 칸의 성격 한 줄 */
  readonly mode: string;
  /** 시험·학교 일정에 맞춘 현실 팁 */
  readonly tip: string;
};

export const CAREER_PATH_TERMS: readonly CareerPathTerm[] = [
  { id: 's1', label: '1학기', months: '3~6월', emoji: '🌸', vacation: false, mode: '학기 중 · 끊기지 않게', tip: '중간·기말고사 2주 전에는 멈춘다. 학교 안 활동이 먼저다.' },
  { id: 'v1', label: '여름방학', months: '7~8월', emoji: '☀️', vacation: true, mode: '방학 · 몰입', tip: '기말고사가 끝난 뒤 시작해 한 가지를 끝까지 한다.' },
  { id: 's2', label: '2학기', months: '9~11월', emoji: '🍂', vacation: false, mode: '학기 중 · 끊기지 않게', tip: '시험과 겹치는 대회·공모전은 다음 해로 미룬다.' },
  { id: 'v2', label: '겨울방학', months: '12~2월', emoji: '❄️', vacation: true, mode: '방학 · 몰입', tip: '12월 기말고사 뒤 시작하고, 한 해를 돌아보며 다음 해를 정한다.' },
];

const TERM_IDS = new Set<string>(CAREER_PATH_TERMS.map((term) => term.id));

export const isCareerPathTermId = (value: unknown): value is CareerPathTermId =>
  typeof value === 'string' && TERM_IDS.has(value);

export const careerPathTermOf = (id: CareerPathTermId): CareerPathTerm =>
  CAREER_PATH_TERMS.find((term) => term.id === id) ?? CAREER_PATH_TERMS[0];

/** 학년도 순서(3월 시작)로 월을 정렬하는 값. 1·2월은 그 해 겨울방학 끝이다. */
export const schoolYearMonthOrder = (month: number): number => (month < 3 ? month + 12 : month);

export const CAREER_PATH_TERM_TREE_LABELS = {
  legend: '연차 → 학기·방학 칸 → 할 일 순서로 이어져요',
  legendByGoal: '연차 → 목표 → 할 일 순서로 이어져요',
  rhythm: '🌸🍂 학기 중엔 끊기지 않게만 · ☀️❄️ 방학엔 한 가지에 몰입',
  expandAll: '모두 펼치기',
  collapseAll: '모두 접기',
  goal: '이 칸의 목표',
  yearOutput: '이 해가 끝나면 남는 것',
  nextYear: '다음 해로 이어져요',
  weeklyHours: '한 주 시간 예시',
  weeklyHoursNote: '공부·잠·쉬는 시간을 먼저 잡고 남는 시간에 맞춰 줄여요.',
  emptyTerm: '비워 둔 칸 — 학교생활과 휴식에 써요',
  finish: '도착',
} as const;
