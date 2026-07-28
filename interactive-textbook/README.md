# Interactive Textbook

A prototype of the interactive-textbook spec: verbatim body text augmented with
Paradox-style **nested tooltips**, **expanded-reading** accordions,
gears-level **interactive widgets**, MathJax equations, a concepts
**exclusion list**, inline **quizzes**, and **analytics**.

The demo chapter ("The Action Potential") uses dummy content to show the
reading experience end to end.

## Stack

Vite · React 19 · TypeScript (strict) · Tailwind v4. MathJax is loaded from CDN
in `index.html`, so there is no math npm dependency.

## Run

```bash
yarn install
yarn dev       # http://localhost:5173 (or --port)
yarn build     # tsc -b && vite build
```

## Layout

```
src/
  App.tsx                     # the dummy chapter, composed from the library
  content/
    concepts.tsx              # concept knowledge graph (drives nested tooltips)
    knowledgeLevels.ts        # exclusion-list presets
  components/
    textbook/                 # reusable library
      ConceptLink · TooltipChain (+ TooltipContext)
      ExpandedReading · Equation · Figure · Section · Footnote
      ReadingGuide · SectionRail · ThemeToggle
      ExclusionContext · KnowledgeLevelSelect · AnalyticsPanel
    widgets/
      ActionPotentialSimulator · PumpDiagram · Quiz
  lib/
    useMathJax.ts · analytics.tsx
```

## Interaction model (nested tooltips)

Hover a teal concept link → 300 ms → tooltip appears (armed). Dwell or enter it
→ **locks** (its own concept links go live). Hovering those spawns **child
tooltips** recursively. Leaving the chain starts a grace timer; returning to an
ancestor prunes its descendants. A **safe corridor** keeps the chain alive while
the cursor travels diagonally toward the deepest tooltip. `Esc` closes the
chain. Soft depth cap of 5; circular references render as stubs.

## Spec coverage

| Spec area | Status |
| --- | --- |
| Verbatim body + footnotes | ✅ |
| Nested tooltips (lock / grace / prune / depth cap / circular / Esc) | ✅ |
| Safe corridor (§2.2.3) | ✅ |
| Expanded readings | ✅ |
| Interactive gears-level widgets | ✅ |
| MathJax + LaTeX equations | ✅ |
| Concepts exclusion list | ✅ (live switcher) |
| Quizzes (spec "Future") | ✅ |
| Analytics (spec "Future") | ✅ (in-memory, visible panel) |
| Generation pipeline (fan-out agents → concept loop) | ⬜ not run — needs explicit opt-in |

The content here is authored by hand as dummy data. In the full pipeline each
section would be a generated component and the concept graph would be filled by
the worker-pool concept loop described in the spec.
