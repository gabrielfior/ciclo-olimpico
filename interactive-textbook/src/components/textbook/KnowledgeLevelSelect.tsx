import { KNOWLEDGE_LEVELS } from "../../content/knowledgeLevels";

/** Dropdown that switches the reader's assumed knowledge level (exclusion list). */
export function KnowledgeLevelSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="level-select">
      <span>Reader knows</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {KNOWLEDGE_LEVELS.map((lvl) => (
          <option key={lvl.id} value={lvl.id}>
            {lvl.label}
          </option>
        ))}
      </select>
    </label>
  );
}
