/** An inline footnote reference that links to the notes list. */
export function Footnote({ n }: { n: number }) {
  return (
    <sup className="fn">
      <a href={`#n${n}`} id={`r${n}`}>
        {n}
      </a>
    </sup>
  );
}

export interface NoteItem {
  n: number;
  children: React.ReactNode;
}

/** The notes & references list at the end of the chapter. */
export function Footnotes({ notes }: { notes: NoteItem[] }) {
  return (
    <div className="notes">
      <h3>Notes &amp; references</h3>
      <ol>
        {notes.map((note) => (
          <li id={`n${note.n}`} key={note.n}>
            {note.children}{" "}
            <a className="back" href={`#r${note.n}`} aria-label="Back to text">
              ↩
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
