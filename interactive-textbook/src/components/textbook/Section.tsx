interface SectionProps {
  id: string;
  num: string;
  title: string;
  children: React.ReactNode;
}

/** A numbered chapter section with a scroll anchor. */
export function Section({ id, num, title, children }: SectionProps) {
  return (
    <section id={id}>
      <h2 className="head">
        <span className="num">{num}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
