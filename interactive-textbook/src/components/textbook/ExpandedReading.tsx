import { useAnalytics } from "../../lib/analytics";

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
  const { track } = useAnalytics();
  return (
    <details
      className="expand"
      open={defaultOpen}
      onToggle={(e) => {
        if ((e.currentTarget as HTMLDetailsElement).open) {
          track("expanded_reading", summary);
        }
      }}
    >
      <summary>
        <span className="tag">Expanded reading</span>
        {summary}
        <span className="chev">›</span>
      </summary>
      <div className="body">{children}</div>
    </details>
  );
}
