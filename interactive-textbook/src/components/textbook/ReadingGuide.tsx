interface GuideItem {
  key: string;
  body: React.ReactNode;
}

/** The "how to read this page" callout that teaches the interaction model. */
export function ReadingGuide({
  title = "How to read this page",
  items,
}: {
  title?: string;
  items: GuideItem[];
}) {
  return (
    <div className="guide">
      <h3>{title}</h3>
      <ul>
        {items.map((it) => (
          <li key={it.key}>
            <span className="k">{it.key}</span>
            <span>{it.body}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
