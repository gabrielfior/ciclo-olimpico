interface ExpandedReadingProps {
  summary: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

/**
 * Deeper detail or an interactive model, rendered right after a key paragraph
 * as an expandable accordion. Collapsed by default so it never breaks the
 * "happy path" reading flow.
 */
export function ExpandedReading({
  summary,
  children,
  defaultOpen = false,
}: ExpandedReadingProps) {
  return (
    <details className="expand" open={defaultOpen}>
      <summary>
        <span className="tag">Expanded reading</span>
        {summary}
        <span className="chev">›</span>
      </summary>
      <div className="body">{children}</div>
    </details>
  );
}
