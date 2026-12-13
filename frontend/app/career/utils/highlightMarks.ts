/**
 * 템플릿 글 안의 ==주요 단어== 표시.
 * 화면에서는 HighlightText가 형광펜으로 칠하고, 내 패스로 복사하거나 검색할 때는 표시를 지운다.
 */
export const HIGHLIGHT_MARK_PATTERN = /==(.+?)==/g;

export function stripHighlightMarks(text: string): string;
export function stripHighlightMarks(text: string | undefined | null): string | undefined;
export function stripHighlightMarks(text: string | undefined | null): string | undefined {
  if (typeof text !== 'string') return undefined;
  return text.replace(HIGHLIGHT_MARK_PATTERN, '$1');
}
