import type { CareerPlan } from '../components/CareerPathBuilder';
import careerPathTemplates from '@/data/path-templates';
import { buildStructuredCareerItem } from '@/data/path-templates/career-item-structure';
import { careerPathTermOf, isCareerPathTermId } from '../config/careerPathTerms.config';
import { stripHighlightMarks } from './highlightMarks';

type Template = typeof careerPathTemplates[0];

export function buildPlanFromTemplate(
  template: Template,
  customTitle: string,
): CareerPlan {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapItem = (item: any, prefix: string, iIdx: number) => buildStructuredCareerItem({
    id: item.id ?? `${prefix}-${iIdx}-${Date.now()}`,
    type: item.type ?? 'activity',
    title: stripHighlightMarks(item.title ?? ''),
    months: Array.isArray(item.months) ? item.months : (typeof item.month === 'number' ? [item.month] : [3]),
    difficulty: item.difficulty ?? 2,
    cost: item.cost ?? '무료',
    organizer: item.organizer ?? '',
    url: item.url,
    description: stripHighlightMarks(item.description),
    links: item.links,
    categoryTags: item.categoryTags,
    activitySubtype: item.activitySubtype,
  });

  return {
    id: `from-template-${Date.now()}`,
    starId: template.starId,
    starName: template.starName,
    starEmoji: template.starEmoji,
    starColor: template.starColor,
    jobId: template.jobId,
    jobName: template.jobName,
    jobEmoji: template.jobEmoji,
    title: customTitle.trim().length > 0 ? customTitle.trim() : template.title,
    createdAt: new Date().toISOString(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    years: (template.years as any[]).map((y: any, yIdx: number) => {
      const rawItems = y.items ?? [];
      // 학기·방학 칸(term)이 있는 해는 목표 앞에 "☀️ 여름방학 ·"을 붙여 내 패스에서도 칸이 보이게 한다.
      const goals: string[] = (y.goals ?? []).map((goal: string, goalIdx: number) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const termId = rawItems.find((it: any) => it?.goalIndex === goalIdx && isCareerPathTermId(it?.term))?.term;
        const plain = stripHighlightMarks(goal);
        if (!termId) return plain;
        const term = careerPathTermOf(termId);
        return `${term.emoji} ${term.label} · ${plain}`;
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const hasGoalIndex = rawItems.some((it: any) => typeof it?.goalIndex === 'number');

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let goalGroups: { id: string; goal: string; items: any[] }[];
      if (Array.isArray(y.goalGroups) && y.goalGroups.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        goalGroups = y.goalGroups.map((g: any, gi: number) => ({
          id: g.id ?? `tpl-g-${yIdx}-${gi}-${Date.now()}`,
          goal: g.goal ?? '',
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          items: (g.items ?? []).map((item: any, iIdx: number) => mapItem(item, `tpl-${y.gradeId}-g${gi}`, iIdx)),
        }));
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const items = rawItems.map((item: any, iIdx: number) => mapItem(item, `tpl-${y.gradeId}`, iIdx));
        const firstGoal = goals.length > 0 ? goals[0] : '활동 목록';
        goalGroups = items.length > 0 && hasGoalIndex && goals.length > 0
          // item.goalIndex가 있으면 목표마다 나눠 담는다 (탐색 상세 트리와 같은 묶음)
          ? goals.map((g: string, idx: number) => ({
              id: `goal-${y.gradeId}-${idx}`,
              goal: g,
              items: items.filter((_: unknown, iIdx: number) => {
                const gi = rawItems[iIdx]?.goalIndex;
                return (typeof gi === 'number' && gi >= 0 && gi < goals.length ? gi : 0) === idx;
              }),
            }))
          : items.length > 0
          ? [
              { id: `goal-${y.gradeId}-0`, goal: firstGoal, items },
              ...goals.slice(1).map((g: string, idx: number) => ({
                id: `goal-${y.gradeId}-${idx + 1}`,
                goal: g,
                items: [] as ReturnType<typeof mapItem>[],
              })),
            ]
          : goals.map((g: string, idx: number) => ({
              id: `goal-${y.gradeId}-${idx}`,
              goal: g,
              items: [] as ReturnType<typeof mapItem>[],
            }));
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const keyOf = (item: any) => {
        const id = item?.id;
        if (typeof id === 'string' && id.trim()) return `id:${id}`;
        const type = item?.type ?? 'activity';
        const title = item?.title ?? '';
        return `tt:${type}::${String(title).trim()}`;
      };
      const keysInGoalGroups = new Set<string>(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (y.goalGroups ?? []).flatMap((g: any) => (g.items ?? []).map(keyOf))
      );
      const keysInSemesterPlans = new Set<string>(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (y.semesterPlans ?? []).flatMap((sp: any) => (sp.goalGroups ?? []).flatMap((g: any) => (g.items ?? []).map(keyOf)))
      );
      const ungroupedItems =
        Array.isArray(rawItems) && rawItems.length > 0
          ? rawItems
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              .filter((it: any) => !keysInGoalGroups.has(keyOf(it)) && !keysInSemesterPlans.has(keyOf(it)))
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              .map((item: any, iIdx: number) => mapItem(item, `tpl-${y.gradeId}`, iIdx))
          : [];

      return {
        gradeId: y.gradeId,
        gradeLabel: y.gradeLabel,
        semester: y.semester ?? 'both',
        goals,
        items: ungroupedItems,
        goalGroups,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        semesterPlans: (y.semesterPlans ?? []).map((sp: any) => ({
          ...sp,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          goalGroups: (sp.goalGroups ?? []).map((g: any, gi: number) => ({
            ...g,
            id: g.id ?? `tpl-sp-${yIdx}-${gi}`,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            items: (g.items ?? []).map((item: any, iIdx: number) => mapItem(item, `tpl-sp-${y.gradeId}`, iIdx)),
          })),
        })),
      };
    }),
  };
}
