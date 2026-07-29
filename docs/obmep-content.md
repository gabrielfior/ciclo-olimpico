# OBMEP study content — source of truth & pipeline

The study-hub content (lessons + practice problems) is **generated from a source
of truth**, not hand-edited inside `public/obmep/index.html`. This makes it
auditable and regenerable.

## Layout

```
content/obmep/
  problems.json            # 90 verified 2ª-fase problems (2021–2025, N1/N2/N3)
  lessons/n1/{CODE}.json    # one lesson per level×topic that has problems
  lessons/n2/{CODE}.json
  lessons/n3/{CODE}.json
scripts/obmep/
  build.mjs                # assembles + injects QDATA & LESSONS into index.html
  verify.mjs               # QA gate (run before build)
```

Topic codes: `CC` Contagem · `TN` Aritmética/Teoria dos Números · `GE` Geometria ·
`AL` Álgebra · `LO` Lógica · `SP` Sequências · `PE` Probabilidade.

## How the content was built (Option C)

1. **Ground truth from the real PDFs.** Every 2ª-fase prova + official solução
   (2021–2025 × N1/N2/N3 = 30 PDFs) was read and each of the 90 questions was
   tagged with topic, difficulty, a one-line summary, the key technique, and a
   step-by-step solution **verified against the official gabarito**. This is
   `problems.json`.
2. **Coverage is data-driven.** A topic card appears at a level only if that
   level's exams actually contain that topic. That is why **SP appears only at
   N1** and **PE only at N3** in the 2ª fase — real differences, not gaps.
3. **Lessons calibrated per level.** Each lesson was written against a depth
   rubric (N1 concrete/visual · N2 transition-to-formal · N3 rigor/generalization)
   using the real problems as evidence plus technique references from
   [NOIC](https://noic.com.br/olimpiadas/matematica/guia-obmep/).
4. **Worked examples never drift.** A lesson only *references* an example problem
   (`"exemplo": {"year", "num"}`); the build inlines that problem's verified
   statement and solution from `problems.json`.

## Editing / regenerating

- Fix a problem tag or solution → edit `content/obmep/problems.json`.
- Improve a lesson → edit `content/obmep/lessons/nX/CODE.json`.
- Per-topic hints are **per level**: `lesson.dica` (falls back to `TOPICS[code].dica`).

Then:

```bash
npm run obmep:verify   # coverage, dangling example refs, malformed data, LaTeX leakage
npm run obmep:build    # runs verify, then injects into public/obmep/index.html
```

`build.mjs` replaces the `const QDATA = …;` and `const LESSONS = …;` declarations
in place (string-aware brace matching), so the page stays a single static file.

## Lesson schema

```jsonc
{
  "intro": "why this topic matters at this level (grounded in real problems)",
  "dica": "one-line strategic hint (level-specific)",
  "conceitos": [
    "…",                                        // plain string, OR
    { "texto": "…", "svg": "<svg…>", "legenda": "…" } // concept with a diagram
  ],                                            // ≥3
  "tecnicas": [
    { "nome": "…", "texto": "…" },              // OR with an optional diagram:
    { "nome": "…", "texto": "…", "svg": "<svg…>", "legenda": "…" }
  ],                                            // ≥3
  "exemplo": { "year": 2023, "num": 5 },        // ref into problems.json
  "diveDeep": [{ "titulo": "…", "texto": "…" }],// ≥1, scales with level
  "erros": ["…"]                                // ≥3
}
```

All text is pt-BR with plain unicode math (× ² √ ≤ …) — no LaTeX.

### Diagrams (inline SVG)

Concepts and techniques may carry an optional `svg` (inline `<svg>` string) + `legenda`
(caption). Rules enforced by `verify.mjs`:

- self-contained inline SVG with a `viewBox`;
- **no** `<script>`, inline event handlers, `<image>`, or external references;
- theme-aware: use `fill="currentColor"` for lines/text (flips light/dark), accent
  `#e0873a` for the highlighted element, shaded fills at `fill-opacity` ~0.12.

See `scripts/obmep` history / the style guide conventions when adding new diagrams,
then `npm run obmep:build`.
