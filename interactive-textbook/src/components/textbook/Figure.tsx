interface FigureProps {
  children: React.ReactNode;
  caption: React.ReactNode;
}

/** A figure with the graphic in a bordered box plus a caption. */
export function Figure({ children, caption }: FigureProps) {
  return (
    <figure>
      <div className="figbox">{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
