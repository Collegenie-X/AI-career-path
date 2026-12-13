import { Fragment } from 'react';
import { HIGHLIGHT_MARK_PATTERN } from '../utils/highlightMarks';

type HighlightTextProps = {
  readonly text?: string | null;
  /** 형광펜 색. 보통 별(왕국) 색을 넘긴다. */
  readonly color?: string;
};

const DEFAULT_HIGHLIGHT_COLOR = '#FBBF24';

/** 글 안의 ==주요 단어==를 형광펜으로 칠한다. 표시가 없으면 글을 그대로 둔다. */
export function HighlightText({ text, color = DEFAULT_HIGHLIGHT_COLOR }: HighlightTextProps) {
  if (!text) return null;
  const parts = text.split(HIGHLIGHT_MARK_PATTERN);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <mark
            key={index}
            className="font-semibold text-white rounded-[3px] px-[2px]"
            style={{
              background: `linear-gradient(transparent 52%, ${color}66 52%, ${color}66 92%, transparent 92%)`,
              boxDecorationBreak: 'clone',
              WebkitBoxDecorationBreak: 'clone',
            }}
          >
            {part}
          </mark>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
