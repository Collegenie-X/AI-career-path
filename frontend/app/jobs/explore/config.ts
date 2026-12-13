// ─── Configuration ───────────────────────────────────────────────

import type React from 'react';
import type { SchoolDailyScheduleItem } from './types';

// ─── 일과 타입 색상 (SchoolDailyScheduleItem에는 type 필드가 없으므로 제거 또는 별도 타입 정의 필요) ────────────────────────────────────────────
// export const SCHEDULE_TYPE_COLORS: Record<SchoolDailyScheduleItem['type'], string> = {
//   morning: '#F59E0B',
//   meeting: '#8B5CF6',
//   work: '#10B981',
//   lunch: '#F97316',
//   review: '#3B82F6',
//   admin: '#6B7280',
//   evening: '#EC4899',
//   field: '#06B6D4',
// };

// ─── 일과 타입 라벨 ────────────────────────────────────────────
// export const SCHEDULE_TYPE_LABELS: Record<SchoolDailyScheduleItem['type'], string> = {
//   morning: '아침',
//   meeting: '미팅',
//   work: '작업',
//   lunch: '점심',
//   review: '검토',
//   admin: '행정',
//   evening: '저녁',
//   field: '현장',
// };

// ─── 홀랜드 코드 라벨 ─────────────────────────────────────────
export const HOLLAND_CODE_LABELS: Record<string, string> = {
  R: '현실형',
  I: '탐구형',
  A: '예술형',
  S: '사회형',
  E: '기업형',
  C: '관습형',
};

export const PHASE_BG_COLORS: Record<number, string> = {
  1: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  2: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  3: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  4: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  5: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
};

export const STAR_FIELD_CONFIG = {
  starCount: 40,
  xMultiplier: 137.5,
  yMultiplier: 97.3,
  sizeVariation: 3,
  delayMultiplier: 0.4,
  delayMod: 4,
  durationBase: 2,
  durationVariation: 3,
};

export const LABELS = {
  page_title: '직업 우주 탐험 🚀',
  page_subtitle: '별 8개 중에 어떤 게 나랑 맞을까?',
  /** 상단 우측 pill (데스크톱) — 패스·실행 헤더와 동일 톤 */
  page_header_trailing_badge: '🌌 별 8개 직업 모험',
  star_selected_subtitle: '개 직업이 기다리는 중!',
  intro_banner_title: '🎮 직업 우주 대모험',
  intro_banner_subtitle: '별 콕! 골라서 직업 모험',
  /** 히어로 제목 그라데이션 강조 구문 */
  intro_banner_highlight: '떠나볼까? 🚀',
  intro_banner_description: '진짜 직장에서 일하는 모습을 게임처럼 미리 체험! 클릭 한 번으로 직업 세계 입장 완료예요 ✨',
  star_grid_title: '🌟 어느 별로 갈까?',
  /** 별 그리드 패널: 패스·커리어와 동일한 그룹 테두리 느낌 */
  star_grid_panel_caption: '8개 별이 하나의 모험으로 이어져 있어요 ✨',
  jobs_title: '개 직업 체험',
  cta_title: '내 직업 모험 만들기',
  cta_description: '이 별의 활동·수상·미션을 내 계획에 담아봐요',
  cta_button: '출발 ✨',
  coming_soon: '준비 중',
  
  // Modal
  /** 별 상세 패널·다이얼로그 공통 닫기 (원형 X) 접근성 라벨 */
  star_detail_panel_close_aria: '닫기',
  modal_process_tab: '직무 프로세스',
  modal_ai_tab: 'AI 변화',
  modal_daily_tab: '주요 일과',
  modal_timeline_tab: '커리어 패스',
  modal_duration: '소요 시간',
  modal_example: '실제 예시',
  modal_tools: '사용 도구',
  modal_skills: '필요 스킬',
  modal_summary: '직업 종합 정보',
  modal_salary: '연봉',
  modal_ai_risk: 'AI 대체 위험',
  modal_future_growth: '미래 성장성',
  modal_prev: '이전',
  modal_next: '다음 단계',
  modal_view_timeline: '커리어 패스 보기',
  modal_total_cost: '총 예상 비용',
  modal_key_success: '핵심 성공 지표',
  modal_step: 'STEP',

  // Hero banner
  hero_job_intro: '직업 소개',
  hero_suitable_personality: '유리한 성향',

  // Daily schedule tab
  daily_coming_soon: '이 직업의 일과 데이터를 준비 중입니다.',
  daily_note: '실제 일과는 직장 유형·상황에 따라 다를 수 있습니다. 위 일과는 대표적인 하루의 흐름을 보여줍니다.',

  // Process tab
  process_step_counter: '단계',
  process_step_label: 'STEP',
  process_job_tendency: '직무 성향',

  // Timeline tab
  timeline_setak_label: '세특 포인트',
  timeline_cost_prefix: '💰 총',
  timeline_cost_inline: '💰',

  // Page header
  features_section_title: '✨ 주요 기능',

  // StarInfoBanner / StarProfile
  star_core_traits_title: '핵심 특성',
  star_fit_title: '이런 사람에게 딱 맞아요',
  star_fit_simple_description: '이 별에 잘 맞는 성향을 확인해보세요.',
  star_why_grouped_title: '왜 이 직업들을 묶었나요?',
  star_fit_not_recommend_title: '이런 분께는 다른 별을 추천해요',
  star_view_more_traits: '가지 특성 보기',
  star_not_fit_title: '이런 사람은 신중하게 고려하세요',
  star_not_fit_count_suffix: '가지 주의 사항',
  star_career_keywords_label: '커리어 키워드',
  star_core_features_title: '이 별의 핵심 특징',
  star_ai_orchestra_title: 'AI 오케스트라 : 지금 바뀌는 역할',
  star_orchestra_role_shift_label: '역할 이동',
  star_orchestra_from_label: '예전',
  star_orchestra_to_label: '지금~2032',
  star_orchestra_tool_label: '지금 익혀야 할 AI 스택',
  star_orchestra_watch_label: '지금 주목할 변화',
  star_orchestra_routine_label: 'AI 오케스트레이션 루틴',
  star_venture2032_title: '2032 창직 프로젝트',
  star_venture_thesis_label: '왜 창직인가',
  star_venture_skills_label: 'AI 시대 필수 역량',
  star_venture_time_note_label: '먼저 알아둘 것 — 시간 배분',
  star_venture_tracks_label: '내 학교 유형별 실행 트랙',
  star_venture_track_when_label: '언제',
  star_venture_track_load_label: '주당 투입',
  star_venture_projects_label: '단계별 실행 프로젝트',
  star_venture_timing_label: '시기',
  star_venture_load_label: '투입',
  star_venture_problem_label: '풀 문제',
  star_venture_steps_label: '실행 단계',
  star_venture_stack_label: 'AI·도구',
  star_venture_deliverable_label: '산출물',
  star_venture_proof_label: '검증 지표',
  star_venture_revenue_label: '수익화 경로',
  star_venture_duration_label: '기간',
  star_venture_cost_label: '예산',
  star_venture_solo_path_label: '1인 스튜디오 로드맵',
  modal_project_tab: '프로젝트',
  modal_future2032_tab: '2032',
  future2032_badge: '2032년 현재',
  future2032_empty: '이 직업의 2032년 데이터를 준비 중입니다.',
  future2032_shift_label: '역할 이동',
  future2032_from_label: '2020년대 초',
  future2032_to_label: '2032년',
  future2032_skills_label: 'AI 시대 필수 역량',
  future2032_train_label: '지금 훈련법',
  future2032_tools_label: '실제로 쓰는 AI 도구',
  future2032_fading_label: 'AI가 가져간 일',
  future2032_moat_label: '사람 몫으로 남은 일',
  future2032_new_roles_label: '2032년에 새로 생긴 역할',
  future2032_start_now_label: '중·고등학생이 지금 시작할 것',
  future2032_day_note: '2032년 시나리오는 현재 기술 흐름을 바탕으로 한 예측입니다. 실제 일과는 회사·팀에 따라 다릅니다.',
  project_track_why_label: '왜 프로젝트로 하나요',
  project_track_stack_label: '이 직업의 기본 제작 라인',
  project_track_mission_label: '이 프로젝트의 목표',
  project_track_steps_label: '실행 단계',
  project_track_stack_item_label: '쓰는 도구',
  project_track_deliverable_label: '산출물',
  project_track_proof_label: '완료 판정 기준',
  project_track_record_label: '기록·활용',
  project_track_duration_label: '기간',
  project_track_cost_label: '예산',
  project_track_count_suffix: '단계 프로젝트',
  star_key_subjects_section_title: '관련 핵심 과목',
  star_preparation_difficulty_label: '준비 난이도',
  star_preparation_period_label: '준비 기간',
  star_preparation_years_prefix: '약',
  star_preparation_years_suffix: '년',
  star_preparation_summary_prefix: '준비',
  star_common_dna_label: '공통 DNA',
  star_view_detail: '상세 보기',
  star_view_detail_button: '자세히 보기',
  star_difficulty_label: '난이도',
  star_difficulty_levels: {
    '1': '매우 쉬움',
    '2': '쉬움',
    '3': '보통',
    '4': '어려움',
    '5': '매우 어려움',
  } as Record<string, string>,
  star_preparation_label: '준비 기간',
  star_preparation_unit: '년',
  star_preparation_sub_label: '평균 준비 기간',
  star_holland_code_label: 'Holland 코드',
  star_job_tendency_label: '직무 성향',
  star_job_tendency_hint: 'Holland 코드 기반 직무 유형',
  star_detail_scroll_next: '다음 섹션으로',
  star_difficulty_hint: '1~5단계 도달 난이도',
  star_preparation_hint: '목표 달성까지 예상 연수',
  star_key_subjects_label: '핵심 과목',

  /** 상세 보기에서 fit/notFit 항목에 사용할 아이콘 (순환) */
  star_fit_item_icons: ['✨', '👍', '💡', '🎯', '🧪', '📚', '✓'] as const,
  star_not_fit_item_icons: ['⚠️', '✗'] as const,

  process_phase_badge: '단계 프로세스',
  process_step_prefix: 'STEP',


  timeline_key_success: '핵심 성공 지표',
  timeline_total_cost: '총 예상 비용',
  /** milestones가 비어 있을 때 entryProcess 등으로 단계를 나눈 경우 안내 */
  timeline_fallback_caption:
    '학년·학기별 상세 타임라인이 없을 때는, 아래 단계는 입사·준비 경로(entryProcess)를 나눈 예시예요.',

  // Explore tab navigations (이모지 제거 — emoji 필드로 분리)
  explore_tab_star: '취업',
  explore_tab_admission: '고입',
  explore_tab_university: '대입',
};

// ─── High School Admission Labels ─────────────────────────────
export const HIGH_SCHOOL_LABELS = {
  difficulty_label: '입학 난이도',
  admission_process: '입학 전형',
  key_activities: '핵심 활동 비중',
  preparation_timeline: '준비 타임라인',
  pros: '장점',
  cons: '단점',
  admission_tip: '합격 전략 TIP',
  representative_schools: '대표 학교',
  annual_admission_prefix: '연 ',
  annual_admission_suffix: '명',
  school_types_title: '고교 유형별 전략',
  section_guide: '유형별 가이드',
  section_flow: '나에게 맞는 고교 찾기',
  decision_flow_title: '나에게 맞는 고교는?',
  decision_flow_reset: '다시 시작',
  decision_flow_yes: '예',
  decision_flow_no: '아니오',
  decision_flow_result: '추천 고교',
  decision_flow_view_detail: '상세 전략 보기',
  school_list_section_title: '개 학교 탐방',
  school_list_click_hint: '학교를 눌러 자세히 보세요',
  school_difficulty_label: '난이도',
  school_view_detail: '자세히 보기',
  school_trait_detail_title: '이 유형의 특성 상세',
  school_trait_detail_button: '상세 보기 + 적성 검사',
  /** 학교 유형 다이얼로그 — AI 전략 탭 (카테고리 공통 JSON) */
  category_ai_era_tab_label: 'AI 전략',
  category_ai_era_empty_title: 'AI 전략 준비 중',
  category_ai_era_empty_sub: '이 학교 유형의 AI 시대 생존 전략을 준비 중이에요.',
  school_annual_admission_suffix: '명',
  school_difficulty_levels: {
    '1': '쉬움',
    '2': '보통',
    '3': '보통+',
    '4': '어려움',
    '5': '매우 어려움',
  } as Record<string, string>,
};

// ─── Job Career Route Labels ──────────────────────────────────
export const JOB_ROUTE_LABELS = {
  career_path: '고입 → 대입 → 취업 루트',
  recommended_universities: '추천 대학',
  key_preparation: '핵심 준비 사항',
  future_outlook: '미래 전망',
  show_overview: '전체 연결도 보기',
  hide_overview: '전체 연결도 닫기',
  job_count_suffix: '개 직업',
};

// ─── Explore Page Layout (Responsive — web-first, career 셸 정렬) ──────────────
export const EXPLORE_PAGE_LAYOUT_CLASS = {
  /** 페이지 루트: career 페이지와 동일한 배경 */
  pageRoot: 'min-h-screen relative overflow-clip pb-12',
  /** career 페이지의 web-container + py-4 md:py-6 와 동일 */
  contentShell: 'web-container relative z-10 py-4 md:py-6',
  /**
   * career 셸과 동일한 통합 border 패널
   * (탭 네비게이션 + 히어로 배너 + 본문이 한 덩어리로 이어짐)
   */
  contentFrame:
    'rounded-none border border-t-0 border-x border-b overflow-clip',
  /** section-shell-layout.constants SECTION_SHELL_FRAME_STYLE 과 동일 */
  contentFrameStyle: {
    borderColor: 'rgba(255,255,255,0.12)',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
    boxShadow: '0 18px 50px rgba(0,0,0,0.4)',
  } as React.CSSProperties,
  /** 탭 네비게이션 영역 — 패스·실행과 동일 */
  tabNavigationArea:
    'border-b border-white/[0.08] px-4 pt-4 pb-3 md:px-5 md:pt-5 md:pb-3.5',
  tabNavigationAreaStyle: { backgroundColor: 'rgba(255,255,255,0.02)' } as React.CSSProperties,
  /**
   * 2컬럼 왼쪽 리스트 고정(md+) — WebHeader(73px) + sticky 탭 바(~89px) 아래에 붙인다.
   * 오른쪽 상세를 길게 스크롤해도 왼쪽(맵·카테고리)이 계속 보이고,
   * 왼쪽이 화면보다 길면 패널 안에서만 스크롤되도록 max-h 를 건다.
   */
  stickyListColumn:
    'md:sticky md:top-[162px] md:max-h-[calc(100vh-178px)] md:overflow-y-auto md:overscroll-contain',
  /** 오른쪽 상세 패널 제목 바 — WebHeader + sticky 탭 바 바로 아래에 고정 */
  stickyDetailHeader: 'sticky top-[145px] md:top-[162px] z-10',
  /** 히어로 배너 바로 아래 본문 패딩 */
  bodyContentArea: 'px-4 pb-4 md:px-5 md:pb-5',
  /** 직업 탐색 탭 — 좌측 그리드 패널 */
  starGridListPanel:
    'rounded-none border px-4 py-4 md:px-5 md:py-5',
  starGridListPanelStyle: {
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgb(var(--background))',
    boxShadow: '0 20px 55px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.04)',
  } as React.CSSProperties,
  /** 별 그리드: 2열 → 3열 → 4열 반응형 */
  /** 좌측 리스트 패널(~520px) 기준: 모바일 2열 → 태블릿 이상 3열 고정 */
  starGrid: 'grid grid-cols-2 gap-3 sm:grid-cols-3',
  /** StarGridGroupedPanel — path `glass-card` + primary 테두리와 정렬 */
  starGridPanelRoot:
    'relative overflow-hidden rounded-2xl md:rounded-[26px] glass-card border-2 border-primary/30 shadow-[0_18px_50px_rgba(0,0,0,0.38)]',
  starGridPanelGlow: 'pointer-events-none absolute -top-8 -right-8 h-40 w-40 rounded-full bg-primary/10 blur-3xl',
  starGridPanelHeader:
    'relative border-b border-white/10 bg-white/[0.03] px-3 py-3 md:px-5 md:py-3.5',
  starGridPanelBody: 'relative p-3 md:p-4 lg:p-5',
} as const;

// ─── 커리어 탐색 = 모바일 앱 웹 빌드 ─────────────────────────────────
/**
 * /jobs/explore 는 모바일 앱(teenpath/mobile) 「찾기」 화면의 웹 빌드를 띄운다.
 * basePath 는 scripts/sync-career-explore.mjs 의 BASE_URL, next.config.mjs 의 rewrites 와 같아야 한다.
 */
export const CAREER_EXPLORE_APP = {
  basePath: '/career-explore',
  /** 앱 안 시작 화면 (모바일 찾기 탭) */
  startPath: '/find',
  /** 모바일 theme colors.bg — 앱이 뜨기 전·후 배경이 끊기지 않게 맞춘다 */
  background: '#141420',
  /** 앱이 경로를 알려 오지 않을 때 로딩 화면을 걷는 시간(ms) */
  readyFallbackMs: 4000,
  /** 이 폭 이상이면 왼쪽 목록 + 오른쪽 상세 2컬럼 */
  splitMediaQuery: '(min-width: 1024px)',
  /** 왼쪽(전체 줄기: 찾기) 칸 폭. 오른쪽(부분 줄기: 유형·별자리 상세)보다 좁게 고정 폭 */
  listWidthClass: 'w-[420px] xl:w-[440px]',
  /** 학교 하나의 상세 팝업 폭 */
  popupWidthPx: 780,
  /** 앱(src/data/embed.ts)이 iframe 이름으로 칸 역할을 알아낸다 */
  listFrameName: 'career-explore-list',
  detailFrameName: 'career-explore-detail',
  popupFrameName: 'career-explore-popup',
  /** 팝업으로 여는 앱 경로 (학교 하나의 상세) */
  popupPathPrefix: '/school/',
  /** 처음 오는 사람에게 오른쪽에 먼저 여는 항목 (고입 › 마이스터고) */
  defaultDetailPath: '/hs/meister',
  /** 사용자가 고른 항목을 기억하는 localStorage 키 */
  selectionStorageKey: 'aicareerpath.careerExplore.selected',
} as const;
