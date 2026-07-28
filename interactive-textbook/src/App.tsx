import { useMemo, useState } from "react";
import {
  AnalyticsPanel,
  ConceptLink,
  Equation,
  ExclusionContext,
  ExpandedReading,
  Figure,
  Footnote,
  Footnotes,
  KnowledgeLevelSelect,
  ReadingGuide,
  Section,
  SectionRail,
  ThemeToggle,
  TooltipProvider,
  type NoteItem,
  type RailItem,
} from "./components/textbook";
import { ActionPotentialSimulator } from "./components/widgets/ActionPotentialSimulator";
import { Quiz } from "./components/widgets/Quiz";
import { CONCEPTS } from "./content/concepts";
import { DEFAULT_LEVEL_ID, KNOWLEDGE_LEVELS } from "./content/knowledgeLevels";
import { AnalyticsProvider, useAnalytics } from "./lib/analytics";

const RAIL: RailItem[] = [
  { id: "s1", label: "The resting state" },
  { id: "s2", label: "Reaching threshold" },
  { id: "s3", label: "The spike" },
  { id: "s4", label: "Equilibrium" },
];

const NOTES: NoteItem[] = [
  {
    n: 1,
    children: (
      <>
        Estimates vary by cell type, but the sodium–potassium pump alone can
        consume a large fraction of a neuron's ATP budget.
      </>
    ),
  },
  {
    n: 2,
    children: (
      <>
        Hodgkin, A. L. &amp; Huxley, A. F. (1952). <em>A quantitative
        description of membrane current.</em> J. Physiol.{" "}
        <em>(dummy citation for the demo).</em>
      </>
    ),
  },
  {
    n: 3,
    children: (
      <>
        The absolute refractory period reflects sodium-channel inactivation; the
        relative period reflects lingering potassium conductance.
      </>
    ),
  },
  {
    n: 4,
    children: (
      <>
        Goldman, D. E. (1943). <em>Potential, impedance, and rectification in
        membranes. (dummy citation).</em>
      </>
    ),
  },
];

export default function App() {
  return (
    <AnalyticsProvider>
      <TextbookApp />
    </AnalyticsProvider>
  );
}

function TextbookApp() {
  const { track } = useAnalytics();
  const [levelId, setLevelId] = useState(DEFAULT_LEVEL_ID);

  const changeLevel = (id: string) => {
    setLevelId(id);
    track("level_change", id);
  };

  const known = useMemo(() => {
    const lvl = KNOWLEDGE_LEVELS.find((l) => l.id === levelId);
    return new Set(lvl?.known ?? []);
  }, [levelId]);

  // Concepts that still get a tooltip = everything in the graph minus what the
  // reader already knows.
  const tooltipCount = useMemo(
    () => Object.keys(CONCEPTS).filter((k) => !known.has(k)).length,
    [known],
  );

  return (
    <ExclusionContext.Provider value={known}>
      <TooltipProvider>
        <div className="banner">
          <div className="banner-inner">
            <span className="dot" />
            <span>
              <b>Interactive Textbook</b> — Vite · React · TS · Tailwind build
            </span>
            <span className="spacer" />
            <KnowledgeLevelSelect value={levelId} onChange={changeLevel} />
            <ThemeToggle />
          </div>
        </div>

      <div className="page">
        <header className="chapter">
          <p className="eyebrow">Chapter 7 · Cellular Neuroscience</p>
          <h1 className="title">The Action Potential</h1>
          <p className="standfirst">
            How a neuron turns a whisper of charge into an all-or-none electrical
            signal that travels a metre in milliseconds.
          </p>
          <div className="meta-row">
            <span className="chip">
              Written for a <b>curious first-year</b>
            </span>
            <span className="chip">
              Assumed background: <b>non-AP high-school biology</b>
            </span>
            <span className="chip">
              <b>{tooltipCount}</b> concept tooltips active
            </span>
            <span className="chip">
              <b>2</b> gears-level widgets
            </span>
          </div>

          <ReadingGuide
            items={[
              {
                key: "hover",
                body: (
                  <>
                    Rest on a <b>teal concept link</b> to preview an
                    explanation. Keep the cursor there and it <b>locks</b> — the
                    edge bar fills and the pin turns amber.
                  </>
                ),
              },
              {
                key: "nest",
                body: (
                  <>
                    Inside a locked tooltip, its own concept links become live.
                    Hover them to <b>spawn child tooltips</b>, chaining down a
                    dependency.
                  </>
                ),
              },
              {
                key: "Esc",
                body: (
                  <>
                    Press <b>Escape</b> to dismiss the whole chain. Drift off it
                    entirely and it fades after a short grace period.
                  </>
                ),
              },
              {
                key: "open",
                body: (
                  <>
                    Expand the <b>Expanded reading</b> panels for deeper detail
                    and interactive models — they never block the main flow.
                  </>
                ),
              },
              {
                key: "level",
                body: (
                  <>
                    Change <b>Reader knows</b> (top-right) to raise the assumed
                    level: concepts the reader already understands drop their
                    tooltips and become plain prose.
                  </>
                ),
              },
            ]}
          />
        </header>

        <div className="layout">
          <SectionRail items={RAIL} />

          <article>
            <Section id="s1" num="7.1" title="The resting state">
              <p className="lead">
                Before a neuron does anything at all, it is already doing
                something expensive. Across its membrane sits a steady voltage of
                roughly −70 millivolts, the inside negative relative to the
                outside. This is the{" "}
                <ConceptLink concept="rmp">resting membrane potential</ConceptLink>
                , and maintaining it is the single largest energy cost most
                neurons face.
                <Footnote n={1} />
              </p>

              <p>
                The potential does not appear by magic. It is the arithmetic of
                charge: a small excess of negative ions on the inner face of the{" "}
                <ConceptLink concept="bilayer">lipid bilayer</ConceptLink> and a
                matching excess of positive ions just outside it. Because the
                membrane is a good insulator, these opposing layers of charge sit
                only nanometres apart, storing energy exactly as the two plates of
                a capacitor do.
              </p>

              <p>
                What holds the imbalance in place is the cell's careful control
                over which ions may cross, and when. At rest the membrane is far
                more permeable to potassium than to sodium, so the resting
                potential sits close to — but not exactly at — the value potassium
                alone would dictate.
                <Footnote n={2} />
              </p>

              <Figure
                caption={
                  <>
                    <b>Figure 7.1</b> — At rest, sodium is concentrated outside
                    the cell and potassium inside. The membrane's selective
                    permeability, not the ion counts alone, sets the voltage.{" "}
                    <em>
                      (Illustrative schematic; in the production textbook this is
                      the exact graphic from the source.)
                    </em>
                  </>
                }
              >
                <MembraneFigure />
              </Figure>
            </Section>

            <Section id="s2" num="7.2" title="Reaching threshold">
              <p>
                Suppose an incoming signal nudges the inside of the cell a little
                less negative. This is{" "}
                <ConceptLink concept="depol">depolarisation</ConceptLink>. For
                small nudges, nothing dramatic happens — the membrane simply leaks
                back to rest. But the neuron's membrane is studded with{" "}
                <ConceptLink concept="vgic">voltage-gated ion channels</ConceptLink>
                , and these are watching the voltage.
              </p>

              <p>
                If depolarisation reaches about −55 mV — the{" "}
                <ConceptLink concept="threshold">threshold</ConceptLink> — enough
                sodium channels snap open that sodium rushing in depolarises the
                membrane further, which opens still more channels. The loop has
                caught. From this instant the outcome is fixed, and the neuron
                commits to a full response regardless of how hard it was pushed.
              </p>

              <ExpandedReading summary="Feel the all-or-none rule for yourself">
                <p>
                  The passage above states the <b>all-or-none</b> principle in
                  words. It is far easier to <em>feel</em> it. Below is a
                  simplified model of one patch of membrane: set a stimulus
                  strength, then fire it. Below threshold, the voltage sags and
                  recovers. Cross threshold — even by a hair — and you get the
                  full spike, identical every time. Strength decides{" "}
                  <em>whether</em>, never <em>how big</em>.
                </p>
                <ActionPotentialSimulator />
              </ExpandedReading>
            </Section>

            <Section id="s3" num="7.3" title="The spike">
              <p>
                The rising phase is brutal and brief. In under a millisecond the
                membrane potential swings from −55 mV up past 0 and on to roughly
                +40 mV, chasing the value sodium alone would set. Then the sodium
                channels inactivate — a distinct closed state, different from
                simply shutting — and slower potassium channels open, letting
                potassium flood out and dragging the voltage back down.
              </p>

              <p>
                Potassium overshoots, briefly pushing the membrane below rest, and
                the cell enters a{" "}
                <ConceptLink concept="refractory">refractory period</ConceptLink>{" "}
                during which a second spike is difficult or impossible. This
                enforced pause is not a flaw; it is what makes the signal travel
                in one direction and sets a ceiling on firing rate.
                <Footnote n={3} />
              </p>

              <Quiz
                id="q-amplitude"
                question="A neuron is stimulated twice as strongly as before, well above threshold. What happens to the action potential it fires?"
                options={[
                  { text: "It has the same amplitude as before" , correct: true },
                  { text: "Its amplitude roughly doubles" },
                  { text: "It reaches threshold twice as fast and grows taller" },
                  { text: "Nothing — a stronger stimulus prevents firing" },
                ]}
                explanation={
                  <>
                    Above threshold the spike is <b>all-or-none</b>: amplitude is
                    fixed by the ion gradients, not the stimulus. A stronger
                    stimulus raises the firing <em>rate</em>, never the height.
                  </>
                }
              />
            </Section>

            <Section id="s4" num="7.4" title="Equilibrium, quantified">
              <p>
                Why +40 mV and not +200? Each ion has a voltage at which its
                tendency to diffuse down its{" "}
                <ConceptLink concept="conc-grad">concentration gradient</ConceptLink>{" "}
                is exactly balanced by the electrical force pulling it back. That
                balance point is its{" "}
                <ConceptLink concept="nernst">equilibrium potential</ConceptLink>,
                given by the Nernst equation:
              </p>

              <Equation
                tex={"E_{\\text{ion}} = \\frac{RT}{zF}\\,\\ln\\frac{[\\text{ion}]_{\\text{out}}}{[\\text{ion}]_{\\text{in}}}"}
                ariaLabel="E ion equals R T over z F times natural log of outside over inside concentration"
              />

              <p>
                The membrane never rests at any single ion's equilibrium, though,
                because several ions cross at once. The true resting potential is a
                permeability-weighted average of them — the Goldman equation —
                which is why blocking a channel type shifts the whole balance.
                <Footnote n={4} />
              </p>

              <ExpandedReading summary="Where the numbers in the Nernst equation come from">
                <p>
                  At body temperature the clumsy-looking prefactor <b>RT/zF</b>{" "}
                  collapses to a friendly number: for a singly-charged positive ion
                  it is about <b>26.7 mV</b>. So the whole equation becomes{" "}
                  <em>E</em> ≈ 26.7 mV × ln(out/in). For potassium, with far more
                  inside than out, the log is negative and you land near −90 mV;
                  for sodium, the reverse, and you land near +60 mV. The action
                  potential is simply the membrane sprinting from the first number
                  toward the second and back.
                </p>
              </ExpandedReading>
            </Section>
          </article>
        </div>

        <Footnotes notes={NOTES} />

        <footer className="foot">
          <b>PROTOTYPE — content is illustrative dummy text.</b>
          <br />
          Built as a real Vite · React · TS · Tailwind app with a reusable
          component library (ConceptLink, TooltipProvider, ExpandedReading,
          Equation, Figure, Section, Footnotes). In the full pipeline each section
          is a generated component and the tooltip knowledge graph is filled by
          the concept-loop worker pool described in the spec.
        </footer>
      </div>

      <AnalyticsPanel />
      </TooltipProvider>
    </ExclusionContext.Provider>
  );
}

/** Illustrative membrane schematic (stand-in for the source graphic). */
function MembraneFigure() {
  return (
    <svg
      viewBox="0 0 640 220"
      width="100%"
      role="img"
      aria-label="Diagram of a membrane with sodium outside and potassium inside"
      style={{ display: "block" }}
    >
      <text x="20" y="30" fontFamily="ui-monospace, monospace" fontSize="12" fill="currentColor" opacity="0.55">
        OUTSIDE  (high Na⁺)
      </text>
      <text x="20" y="205" fontFamily="ui-monospace, monospace" fontSize="12" fill="currentColor" opacity="0.55">
        INSIDE   (high K⁺, negative)
      </text>
      <rect x="0" y="95" width="640" height="14" fill="var(--signal)" opacity="0.16" />
      <rect x="0" y="98" width="640" height="2" fill="var(--signal)" opacity="0.5" />
      <rect x="0" y="104" width="640" height="2" fill="var(--signal)" opacity="0.5" />
      <g fontFamily="ui-monospace, monospace" fontSize="13" fill="var(--signal)">
        <text x="90" y="65">Na⁺</text>
        <text x="230" y="55">Na⁺</text>
        <text x="410" y="62">Na⁺</text>
        <text x="540" y="58">Na⁺</text>
      </g>
      <g fontFamily="ui-monospace, monospace" fontSize="13" fill="var(--lock)">
        <text x="120" y="165">K⁺</text>
        <text x="260" y="175">K⁺</text>
        <text x="380" y="160">K⁺</text>
        <text x="500" y="172">K⁺</text>
        <text x="600" y="165">K⁺</text>
      </g>
    </svg>
  );
}
