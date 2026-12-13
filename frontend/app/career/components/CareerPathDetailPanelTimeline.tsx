'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Flag, Target } from 'lucide-react';
import { GRADE_YEARS } from '../config';
import type { CareerPathTemplate } from '@/data/path-templates';
import {
  CAREER_PATH_TERMS,
  CAREER_PATH_TERM_TREE_LABELS as L,
  isCareerPathTermId,
  schoolYearMonthOrder,
  type CareerPathTerm,
} from '../config/careerPathTerms.config';
import { HighlightText } from './HighlightText';
import { CareerPathTimelineTemplateItemRow } from './timeline-dream-path/CareerPathTimelineTemplateItemRow';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TemplateItem = Record<string, any>;

type TreeGroup = {
  readonly key: string;
  /** 학기·방학 칸. 칸 정보가 없는 템플릿이면 null이고 목표로 묶는다. */
  readonly term: CareerPathTerm | null;
  readonly goal: string;
  readonly items: TemplateItem[];
};

type TreeYear = {
  readonly key: string;
  readonly label: string;
  readonly badge: string;
  readonly badgeKind: 'grade' | 'step';
  readonly why?: string;
  readonly output?: string;
  readonly weeklyHours?: { readonly term: number; readonly vacation: number };
  readonly byTerm: boolean;
  readonly groups: TreeGroup[];
  readonly itemCount: number;
};

type NorthStarLike = { readonly goal?: string; readonly byWhen?: string };

const STEP_BADGE_ICONS = ['🌱', '💪', '🎯', '🚀', '⭐', '🏆', '💎', '🌟'];
const firstMonthOrder = (item: TemplateItem) =>
  Array.isArray(item.months) && item.months.length > 0 ? schoolYearMonthOrder(item.months[0]) : 99;

/** 칸 정보가 없는 템플릿: goalGroups·semesterPlans·goals+goalIndex 순서로 목표 묶음을 만든다. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function goalGroupsOf(yearAny: any): { goal: string; items: TemplateItem[] }[] {
  const groups: { goal: string; items: TemplateItem[] }[] = [];
  if (Array.isArray(yearAny.goalGroups) && yearAny.goalGroups.length > 0) groups.push(...yearAny.goalGroups);
  if (Array.isArray(yearAny.semesterPlans)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    yearAny.semesterPlans.forEach((plan: any) => {
      if (Array.isArray(plan.goalGroups)) groups.push(...plan.goalGroups);
    });
  }
  if (groups.length > 0) return groups;
  const goals: string[] = Array.isArray(yearAny.goals) && yearAny.goals.length > 0 ? yearAny.goals : ['활동 목록'];
  const items: TemplateItem[] = Array.isArray(yearAny.items) ? yearAny.items : [];
  const hasGoalIndex = items.some((item) => typeof item?.goalIndex === 'number');
  return goals.map((goal, index) => ({
    goal,
    items: hasGoalIndex
      ? items.filter((item) => (typeof item?.goalIndex === 'number' ? item.goalIndex : 0) === index)
      : index === 0 ? items : [],
  }));
}

function buildTreeYears(template: CareerPathTemplate): TreeYear[] {
  const gradeOrder = GRADE_YEARS.reduce<Record<string, number>>((acc, grade, index) => {
    acc[grade.id] = index;
    return acc;
  }, {});
  const years = [...template.years].sort((a, b) => (gradeOrder[a.gradeId] ?? 0) - (gradeOrder[b.gradeId] ?? 0));

  return years.map((year) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const yearAny = year as any;
    const key = String(year.gradeId ?? year.gradeLabel);
    const grade = GRADE_YEARS.find((g) => g.id === year.gradeId);
    const stepMatch = /^step(\d+)$/.exec(year.gradeId ?? '');
    const badgeKind: 'grade' | 'step' = !grade && stepMatch ? 'step' : 'grade';
    const badge = badgeKind === 'step'
      ? STEP_BADGE_ICONS[(parseInt(stepMatch![1], 10) - 1) % STEP_BADGE_ICONS.length]
      : grade?.label ?? year.gradeLabel;

    const items: TemplateItem[] = Array.isArray(yearAny.items) ? yearAny.items : [];
    const goals: string[] = Array.isArray(yearAny.goals) ? yearAny.goals : [];
    const byTerm = items.some((item) => isCareerPathTermId(item?.term));

    const groups: TreeGroup[] = byTerm
      ? CAREER_PATH_TERMS.map((term, termIndex) => {
          const termItems = items
            .filter((item) => item.term === term.id)
            .sort((a, b) => firstMonthOrder(a) - firstMonthOrder(b));
          const goalIndex = typeof termItems[0]?.goalIndex === 'number' ? termItems[0].goalIndex : termIndex;
          return { key: `${key}-${term.id}`, term, goal: goals[goalIndex] ?? '', items: termItems };
        })
      : goalGroupsOf(yearAny)
          .filter((group) => (group.items ?? []).length > 0)
          .map((group, index) => ({ key: `${key}-g${index}`, term: null, goal: group.goal, items: group.items ?? [] }));

    const weeklyHours = yearAny.weeklyHours && typeof yearAny.weeklyHours.term === 'number'
      ? { term: yearAny.weeklyHours.term, vacation: yearAny.weeklyHours.vacation ?? yearAny.weeklyHours.term * 2 }
      : undefined;

    return {
      key,
      label: year.gradeLabel,
      badge,
      badgeKind,
      why: typeof yearAny.why === 'string' ? yearAny.why : undefined,
      output: typeof yearAny.output === 'string' ? yearAny.output : undefined,
      weeklyHours,
      byTerm,
      groups,
      itemCount: groups.reduce((sum, group) => sum + group.items.length, 0),
    };
  });
}

/* ───────────── 가지(연결선) ───────────── */

/** 부모 줄기에서 이 줄로 가지를 친다. 마지막 줄은 ㄴ자로 줄기를 끝낸다. */
function TreeBranch({ color, last, top, children }: { readonly color: string; readonly last: boolean; readonly top: number; readonly children: ReactNode }) {
  return (
    <div className={`relative pl-5 ${last ? '' : 'pb-2'}`}>
      {last ? (
        <span
          aria-hidden
          className="pointer-events-none absolute left-[7px] top-0 w-3 rounded-bl-lg border-l-2 border-b-2"
          style={{ height: top, borderColor: color }}
        />
      ) : (
        <>
          <span aria-hidden className="pointer-events-none absolute left-[7px] top-0 bottom-0 w-[2px]" style={{ backgroundColor: color }} />
          <span aria-hidden className="pointer-events-none absolute left-[7px] h-[2px] w-3" style={{ top: top - 2, backgroundColor: color }} />
        </>
      )}
      {children}
    </div>
  );
}

/** 가지 없이 줄기만 지나가는 줄 (설명·팁처럼 가지 사이에 끼는 내용) */
function TreeSpineRow({ color, children }: { readonly color: string; readonly children: ReactNode }) {
  return (
    <div className="relative pl-5 pb-2">
      <span aria-hidden className="pointer-events-none absolute left-[7px] top-0 bottom-0 w-[2px]" style={{ backgroundColor: color }} />
      {children}
    </div>
  );
}

function Chevron({ open }: { readonly open: boolean }) {
  return (
    <ChevronDown
      aria-hidden
      className="w-4 h-4 text-gray-500 flex-shrink-0 transition-transform duration-200"
      style={{ transform: open ? 'rotate(180deg)' : undefined }}
    />
  );
}

/* ───────────── 한 주 시간 막대 ───────────── */

function WeeklyHoursBar({ hours, accent }: { readonly hours: { term: number; vacation: number }; readonly accent: string }) {
  const row = (count: number, fill: string) => (
    <div className="flex flex-wrap gap-[3px]">
      {Array.from({ length: Math.min(count, 24) }, (_, i) => (
        <span key={i} className="w-[7px] h-[7px] rounded-[2px]" style={{ backgroundColor: fill }} />
      ))}
    </div>
  );
  return (
    <div className="rounded-lg px-2.5 py-2 space-y-1.5" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-bold" style={{ color: accent }}>{L.weeklyHours}</span>
        <span className="text-gray-400 tabular-nums">학기 중 {hours.term}시간 · 방학 {hours.vacation}시간</span>
      </div>
      <div className="grid grid-cols-[52px_1fr] items-center gap-x-2 gap-y-1 text-[10px] text-gray-500">
        <span>🌸🍂 학기</span>
        {row(hours.term, accent)}
        <span>☀️❄️ 방학</span>
        {row(hours.vacation, `${accent}88`)}
      </div>
      <p className="text-[10.5px] text-gray-500 leading-snug">{L.weeklyHoursNote}</p>
    </div>
  );
}

/* ───────────── 칸(학기·방학) 또는 목표 묶음 ───────────── */

function GroupNode({
  group,
  accent,
  open,
  onToggle,
}: {
  readonly group: TreeGroup;
  readonly accent: string;
  readonly open: boolean;
  readonly onToggle: () => void;
}) {
  const { term, goal, items } = group;
  const empty = items.length === 0;
  const vacation = term?.vacation ?? false;
  const spine = `${accent}70`;

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        disabled={empty}
        aria-expanded={empty ? undefined : open}
        className="w-full text-left rounded-lg px-2.5 py-2 transition-colors hover:brightness-125 disabled:cursor-default"
        style={{
          backgroundColor: vacation ? `${accent}17` : 'rgba(255,255,255,0.035)',
          border: `1px solid ${vacation ? `${accent}45` : 'rgba(255,255,255,0.07)'}`,
          opacity: empty ? 0.55 : 1,
        }}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          {term ? (
            <span className="text-[15px] leading-none flex-shrink-0" aria-hidden>{term.emoji}</span>
          ) : (
            <Target className="w-3.5 h-3.5 flex-shrink-0" style={{ color: accent }} aria-hidden />
          )}
          <span className="text-[13px] font-bold text-white truncate">
            {term ? term.label : <HighlightText text={goal} color={accent} />}
          </span>
          {term ? <span className="text-[11px] text-gray-500 flex-shrink-0">{term.months}</span> : null}
          {term ? (
            <span
              className="text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0"
              style={vacation
                ? { backgroundColor: `${accent}30`, color: '#fff' }
                : { backgroundColor: 'rgba(255,255,255,0.06)', color: '#9ca3af' }}
            >
              {term.mode}
            </span>
          ) : null}
          <span className="ml-auto text-[11px] font-bold text-gray-500 flex-shrink-0 tabular-nums">{items.length}개</span>
          {empty ? null : <Chevron open={open} />}
        </span>
        {term && goal ? (
          <span className="mt-1.5 flex items-start gap-1.5 text-[12px] text-gray-300 leading-snug">
            <span aria-hidden className="flex-shrink-0">🎯</span>
            <span>
              <span className="sr-only">{L.goal}: </span>
              <HighlightText text={goal} color={accent} />
            </span>
          </span>
        ) : null}
        {empty ? <span className="mt-1 block text-[11px] text-gray-500">{L.emptyTerm}</span> : null}
      </button>

      {open && !empty ? (
        <div className="pt-2">
          {term ? (
            <TreeSpineRow color={spine}>
              <p className="text-[11px] text-gray-500 leading-snug">💡 {term.tip}</p>
            </TreeSpineRow>
          ) : null}
          {items.map((item, index) => (
            <TreeBranch key={item.id ?? `${group.key}-${index}`} color={spine} last={index === items.length - 1} top={22}>
              <CareerPathTimelineTemplateItemRow item={item} accentColor={accent} />
            </TreeBranch>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ───────────── 연차 ───────────── */

function YearNode({
  year,
  accent,
  open,
  closedGroups,
  hasNext,
  nextLabel,
  onToggleYear,
  onToggleGroup,
  onOpenGroup,
}: {
  readonly year: TreeYear;
  readonly accent: string;
  readonly open: boolean;
  readonly closedGroups: Set<string>;
  readonly hasNext: boolean;
  readonly nextLabel?: string;
  readonly onToggleYear: () => void;
  readonly onToggleGroup: (key: string) => void;
  readonly onOpenGroup: (key: string) => void;
}) {
  const spine = `${accent}90`;
  const shownGroups = year.groups;
  return (
    <div className="relative pl-12 pb-5">
      {hasNext ? (
        <span aria-hidden className="pointer-events-none absolute left-[18px] top-[38px] bottom-0 w-[2px]" style={{ backgroundColor: `${accent}66` }} />
      ) : null}
      <div
        className="absolute left-0 top-0 w-[38px] h-[38px] rounded-full flex items-center justify-center font-black z-10 select-none leading-none"
        style={{ backgroundColor: accent, color: '#fff', boxShadow: `0 0 0 3px #0d0d24, 0 0 10px ${accent}55` }}
        aria-hidden
      >
        <span style={{ fontSize: year.badgeKind === 'step' ? 19 : year.badge.length <= 2 ? 13 : 11 }}>{year.badge}</span>
      </div>

      <button
        type="button"
        onClick={onToggleYear}
        aria-expanded={open}
        className="w-full flex items-center gap-2 text-left rounded-xl px-3 py-2 min-h-[38px] transition-colors"
        style={{ backgroundColor: open ? `${accent}14` : 'rgba(255,255,255,0.03)', border: `1px solid ${open ? `${accent}40` : 'rgba(255,255,255,0.06)'}` }}
      >
        <span className="flex-1 min-w-0 text-[14px] font-bold text-white leading-snug">{year.label}</span>
        <span className="text-[11px] font-bold text-gray-500 flex-shrink-0 tabular-nums">{year.itemCount}개</span>
        <Chevron open={open} />
      </button>

      {!open ? (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {year.byTerm
            ? shownGroups.filter((group) => group.items.length > 0).map((group) => (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => onOpenGroup(group.key)}
                  className="text-[11px] px-2 py-0.5 rounded-full text-gray-300 hover:text-white transition-colors"
                  style={{
                    backgroundColor: group.term?.vacation ? `${accent}20` : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${group.term?.vacation ? `${accent}45` : 'rgba(255,255,255,0.08)'}`,
                  }}
                >
                  {group.term?.emoji} {group.term?.label} {group.items.length}
                </button>
              ))
            : (
                <span className="text-[11px] text-gray-500">🎯 목표 {shownGroups.length} · 할 일 {year.itemCount}</span>
              )}
        </div>
      ) : (
        <div className="pt-2">
          {year.why ? (
            <TreeSpineRow color={spine}>
              <p className="text-[12px] text-gray-400 leading-relaxed"><HighlightText text={year.why} color={accent} /></p>
            </TreeSpineRow>
          ) : null}
          {year.weeklyHours ? (
            <TreeSpineRow color={spine}>
              <WeeklyHoursBar hours={year.weeklyHours} accent={accent} />
            </TreeSpineRow>
          ) : null}
          {shownGroups.map((group, index) => (
            <TreeBranch key={group.key} color={spine} last={index === shownGroups.length - 1} top={19}>
              <GroupNode
                group={group}
                accent={accent}
                open={!closedGroups.has(group.key)}
                onToggle={() => onToggleGroup(group.key)}
              />
            </TreeBranch>
          ))}
          {year.output ? (
            <div
              className="mt-3 rounded-lg px-3 py-2"
              style={{ backgroundColor: `${accent}12`, border: `1px dashed ${accent}50` }}
            >
              <div className="text-[11px] font-bold" style={{ color: accent }}>📦 {L.yearOutput}</div>
              <div className="text-[12.5px] text-gray-200 leading-snug mt-0.5">
                <HighlightText text={year.output} color={accent} />
              </div>
              {hasNext && nextLabel ? (
                <div className="text-[11px] text-gray-500 mt-1">↓ {L.nextYear} · {nextLabel}</div>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

/* ───────────── 트리 전체 ───────────── */

/**
 * 커리어 패스 템플릿 상세 — 위에서 아래로 내려가는 트리.
 *   연차 ─┬─ 학기·방학 칸(목표) ─┬─ 할 일
 *         │                      └─ 할 일
 *         └─ …                → 도착(북극성)
 * 칸 정보(item.term)가 없는 템플릿은 연차 → 목표 → 할 일로 묶는다.
 * 연차·칸 모두 열고 닫을 수 있고, 처음에는 1년차만 펼친다.
 */
export function CareerPathDetailPanelTimeline({ template }: { readonly template: CareerPathTemplate }) {
  const accent = template.starColor;
  const years = useMemo(() => buildTreeYears(template), [template]);
  const [openYears, setOpenYears] = useState<Set<string>>(() => new Set(years[0] ? [years[0].key] : []));
  const [closedGroups, setClosedGroups] = useState<Set<string>>(() => new Set());
  const northStar = (template as unknown as { northStar?: NorthStarLike }).northStar;
  const hasTerms = years.some((year) => year.byTerm);
  const allOpen = years.every((year) => openYears.has(year.key)) && closedGroups.size === 0;

  const toggleYear = (key: string) =>
    setOpenYears((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const toggleGroup = (key: string) =>
    setClosedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const openGroup = (yearKey: string, groupKey: string) => {
    setOpenYears((prev) => new Set(prev).add(yearKey));
    setClosedGroups((prev) => {
      const next = new Set(prev);
      next.delete(groupKey);
      return next;
    });
  };
  const expandAll = () => {
    setOpenYears(new Set(years.map((year) => year.key)));
    setClosedGroups(new Set());
  };
  const collapseAll = () => setOpenYears(new Set());

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12px] font-bold text-white">🌳 {hasTerms ? L.legend : L.legendByGoal}</div>
          {hasTerms ? <div className="text-[11px] text-gray-500 mt-0.5">{L.rhythm}</div> : null}
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={expandAll}
            disabled={allOpen}
            className="text-[11px] font-bold px-2 py-1 rounded-md text-gray-300 hover:text-white disabled:opacity-40 transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
          >
            {L.expandAll}
          </button>
          <button
            type="button"
            onClick={collapseAll}
            disabled={openYears.size === 0}
            className="text-[11px] font-bold px-2 py-1 rounded-md text-gray-300 hover:text-white disabled:opacity-40 transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
          >
            {L.collapseAll}
          </button>
        </div>
      </div>

      <div>
        {years.map((year, index) => (
          <YearNode
            key={year.key}
            year={year}
            accent={accent}
            open={openYears.has(year.key)}
            closedGroups={closedGroups}
            hasNext={index < years.length - 1 || !!northStar?.goal}
            nextLabel={years[index + 1]?.label}
            onToggleYear={() => toggleYear(year.key)}
            onToggleGroup={toggleGroup}
            onOpenGroup={(groupKey) => openGroup(year.key, groupKey)}
          />
        ))}
        {northStar?.goal ? (
          <div className="relative pl-12 min-h-[38px]">
            <div
              className="absolute left-0 top-0 w-[38px] h-[38px] rounded-full flex items-center justify-center z-10"
              style={{ backgroundColor: '#0d0d24', border: `2px solid ${accent}`, boxShadow: `0 0 10px ${accent}55` }}
              aria-hidden
            >
              <Flag className="w-4 h-4" style={{ color: accent }} />
            </div>
            <div className="pt-0.5">
              <div className="text-[11px] font-bold" style={{ color: accent }}>
                🏁 {L.finish}{northStar.byWhen ? ` · ${northStar.byWhen}` : ''}
              </div>
              <div className="text-[13px] text-gray-200 leading-snug mt-0.5">
                <HighlightText text={northStar.goal} color={accent} />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
