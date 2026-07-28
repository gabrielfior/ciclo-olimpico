import { ConceptLink } from "../components/textbook/ConceptLink";
import { PumpDiagram } from "../components/widgets/PumpDiagram";

/**
 * Dummy knowledge graph. Each concept's Body may embed <ConceptLink>s, which is
 * what produces the nested-tooltip chains. In the production build this map is
 * filled by the concept-loop worker pool described in the spec.
 */
export interface Concept {
  kicker: string;
  title: string;
  Body: React.FC;
}

const Leaf = ({ text = "leaf concept — no further prerequisites" }) => (
  <div className="leaf">■ {text}</div>
);

export const CONCEPTS: Record<string, Concept> = {
  rmp: {
    kicker: "Concept",
    title: "Resting membrane potential",
    Body: () => (
      <p>
        The steady voltage across a neuron's{" "}
        <ConceptLink concept="bilayer">lipid bilayer</ConceptLink> when it is not
        firing — about <b>−70 mV</b>, inside negative. It is produced by{" "}
        <ConceptLink concept="ion-grad">ion gradients</ConceptLink> combined with
        the membrane's selective permeability.
      </p>
    ),
  },
  bilayer: {
    kicker: "Concept",
    title: "Lipid bilayer",
    Body: () => (
      <p>
        A double sheet of{" "}
        <ConceptLink concept="phospholipid">phospholipids</ConceptLink> forming
        the cell's boundary. Its oily core blocks ions, so charge can only cross
        through dedicated proteins — which is what makes controlled voltages
        possible.
      </p>
    ),
  },
  phospholipid: {
    kicker: "Molecule",
    title: "Phospholipid",
    Body: () => (
      <>
        <p>
          A molecule with a water-loving head and two water-fearing tails. In
          water they self-assemble tails-inward into a bilayer.
        </p>
        <Leaf />
      </>
    ),
  },
  "ion-grad": {
    kicker: "Concept",
    title: "Ion gradients",
    Body: () => (
      <p>
        Unequal concentrations of ions across the membrane — Na⁺ high outside,
        K⁺ high inside. They store potential energy and are actively maintained
        by the <ConceptLink concept="pump">sodium–potassium pump</ConceptLink>.
      </p>
    ),
  },
  pump: {
    kicker: "Transporter",
    title: "Sodium–potassium pump",
    Body: () => (
      <>
        <p>
          An active transporter that pushes <b>3 Na⁺ out</b> and <b>2 K⁺ in</b>{" "}
          per molecule of <ConceptLink concept="atp">ATP</ConceptLink> it spends
          — building the very gradients the neuron later spends firing.
        </p>
        <PumpDiagram />
      </>
    ),
  },
  atp: {
    kicker: "Molecule",
    title: "ATP",
    Body: () => (
      <>
        <p>
          Adenosine triphosphate — the cell's energy currency. Snapping off its
          terminal phosphate releases the energy that drives the pump.
        </p>
        <Leaf />
      </>
    ),
  },
  depol: {
    kicker: "Event",
    title: "Depolarisation",
    Body: () => (
      <p>
        Any shift of the{" "}
        <ConceptLink concept="rmp">membrane potential</ConceptLink> toward more
        positive (less negative) values. Small ones fade; a large enough one
        triggers the spike.
      </p>
    ),
  },
  vgic: {
    kicker: "Protein",
    title: "Voltage-gated ion channels",
    Body: () => (
      <p>
        Membrane pores that open and close in response to the{" "}
        <ConceptLink concept="rmp">membrane potential</ConceptLink> itself,
        letting ions flow down their{" "}
        <ConceptLink concept="echem">electrochemical gradient</ConceptLink>.
        Their voltage-sensitivity is what makes the spike self-amplifying.
      </p>
    ),
  },
  echem: {
    kicker: "Concept",
    title: "Electrochemical gradient",
    Body: () => (
      <p>
        The combined push on an ion from its{" "}
        <ConceptLink concept="conc-grad">concentration gradient</ConceptLink> and
        from the electrical field across the membrane. Ions move to satisfy both
        at once.
      </p>
    ),
  },
  "conc-grad": {
    kicker: "Concept",
    title: "Concentration gradient",
    Body: () => (
      <>
        <p>
          A difference in the concentration of a substance between two regions.
          Particles tend to diffuse from high to low until it flattens.
        </p>
        <Leaf />
      </>
    ),
  },
  threshold: {
    kicker: "Concept",
    title: "Threshold",
    Body: () => (
      <p>
        The membrane voltage (≈ <b>−55 mV</b>) past which the spike becomes
        inevitable. Below it, nothing lasting; at or above it, a full{" "}
        <ConceptLink concept="aon">all-or-none</ConceptLink> response.
      </p>
    ),
  },
  aon: {
    kicker: "Principle",
    title: "All-or-none",
    Body: () => (
      <>
        <p>
          Once threshold is crossed, the action potential fires at full
          amplitude regardless of stimulus strength. A stronger stimulus makes
          spikes <em>more frequent</em>, never <em>bigger</em>.
        </p>
        <Leaf text="demonstrated by the simulator above" />
      </>
    ),
  },
  refractory: {
    kicker: "Concept",
    title: "Refractory period",
    Body: () => (
      <p>
        A brief window after a spike when another is hard (relative) or
        impossible (absolute) to fire, caused by{" "}
        <ConceptLink concept="vgic">channel</ConceptLink> inactivation. It gives
        the signal its one-way direction.
      </p>
    ),
  },
  nernst: {
    kicker: "Equation",
    title: "Equilibrium potential",
    Body: () => (
      <p>
        The voltage at which an ion's{" "}
        <ConceptLink concept="conc-grad">concentration gradient</ConceptLink> and
        the electrical force on it exactly cancel, so there is no net flow. Given
        by the Nernst equation; ≈ −90 mV for K⁺, ≈ +60 mV for Na⁺.
      </p>
    ),
  },
};
