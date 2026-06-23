import { catalog, categories } from "../catalog";
import type { CategoryId, TransformerKind } from "../types";

const CATEGORY_ACCENT: Record<CategoryId, string> = {
  output: "#db2777",
  naming: "#0ea5e9",
  source: "#16a34a",
  shape: "#8b5cf6",
};

export default function TransformerPicker({
  onPick,
  onClose,
}: {
  onPick: (kind: TransformerKind) => void;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="picker" onClick={(e) => e.stopPropagation()}>
        <div className="picker-head">
          <h2>Add a transform</h2>
          <button className="icon-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="picker-grid">
          {categories.map((cat) => (
            <div className="picker-card" key={cat.id}>
              <h3>{cat.title}</h3>
              <p className="muted">{cat.subtitle}</p>
              <div className="chip-list">
                {catalog
                  .filter((c) => c.category === cat.id)
                  .map((entry) => (
                    <button
                      key={entry.kind}
                      className="pick-chip"
                      style={{
                        borderColor: CATEGORY_ACCENT[cat.id] + "55",
                        background: CATEGORY_ACCENT[cat.id] + "11",
                        color: CATEGORY_ACCENT[cat.id],
                      }}
                      title={entry.example}
                      onClick={() => onPick(entry.kind)}
                    >
                      {entry.label}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
