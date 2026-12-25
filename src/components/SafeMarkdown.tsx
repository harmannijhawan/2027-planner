import type { ReactNode } from 'react';
import { safeExternalHref } from '../utils/plannerStats';

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={k++} className="font-semibold text-[var(--text-primary)]">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={k++} className="italic">{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={k++} className="rounded bg-[var(--bg-surface-muted)] px-1.5 py-0.5 font-mono text-[0.88em]">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const safe = safeExternalHref(linkMatch[2]);
        if (safe) {
          parts.push(
            <a
              key={k++}
              href={safe}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-2 hover:decoration-[var(--accent)]"
            >
              {linkMatch[1]}
            </a>,
          );
        } else {
          parts.push(linkMatch[1]);
        }
      }
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyBase: number) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${keyBase}`} className="my-2 ml-5 list-disc space-y-1 text-[var(--text-secondary)]">
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      blocks.push(<div key={`sp-${idx}`} className="h-2" />);
      return;
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2));
      return;
    }
    flushList(idx);
    if (line.startsWith('### ')) {
      blocks.push(
        <h4 key={idx} className="font-display mt-3 mb-1 text-base font-semibold text-[var(--text-primary)]">
          {renderInline(line.slice(4))}
        </h4>,
      );
    } else if (line.startsWith('## ')) {
      blocks.push(
        <h3 key={idx} className="font-display mt-4 mb-1.5 text-lg font-semibold text-[var(--text-primary)]">
          {renderInline(line.slice(3))}
        </h3>,
      );
    } else if (line.startsWith('# ')) {
      blocks.push(
        <h2 key={idx} className="font-display mt-4 mb-2 text-2xl font-semibold text-[var(--text-primary)]">
          {renderInline(line.slice(2))}
        </h2>,
      );
    } else if (line.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={idx}
          className="my-2 rounded-r-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-4 py-2.5 text-sm italic text-[var(--text-secondary)]"
        >
          {renderInline(line.slice(2))}
        </blockquote>,
      );
    } else {
      blocks.push(
        <p key={idx} className="leading-relaxed text-[var(--text-secondary)]">
          {renderInline(line)}
        </p>,
      );
    }
  });
  flushList(lines.length);

  return <div className="space-y-1 text-[15px]">{blocks}</div>;
}
