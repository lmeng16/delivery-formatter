import type { TransformerStep } from "../types";
import { entryFor } from "../catalog";

const OPERATORS = [
  ["exists", "exists / not empty"],
  ["notExists", "is empty"],
  ["equals", "equals"],
  ["notEquals", "does not equal"],
  ["contains", "contains"],
  ["isTrue", "is true"],
  ["isFalse", "is false"],
  ["gt", "greater than"],
  ["lt", "less than"],
  ["gte", "≥"],
  ["lte", "≤"],
];

function needsCompare(op: string) {
  return ["equals", "notEquals", "contains", "gt", "lt", "gte", "lte"].includes(op);
}

export default function TransformerConfig({
  step,
  paths,
  onChange,
  onRemove,
  onClose,
}: {
  step: TransformerStep;
  paths: string[];
  onChange: (config: Record<string, any>) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const entry = entryFor(step.kind);
  const c = step.config;
  const set = (patch: Record<string, any>) => onChange({ ...c, ...patch });

  const pathInput = (value: string, on: (v: string) => void, placeholder = "path.into.data") => (
    <>
      <input
        list="path-suggestions"
        className="text-in"
        value={value}
        placeholder={placeholder}
        onChange={(e) => on(e.target.value)}
      />
      <datalist id="path-suggestions">
        {paths.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
    </>
  );

  const conditionRow = (
    actualLabel: string,
    pathKey: "conditionPath" | "itemPath",
    pathPlaceholder: string
  ) => (
    <>
      <label>{actualLabel}</label>
      {pathInput(c[pathKey] || "", (v) => set({ [pathKey]: v }), pathPlaceholder)}
      <label>Condition</label>
      <div className="row">
        <select className="text-in" value={c.operator} onChange={(e) => set({ operator: e.target.value })}>
          {OPERATORS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        {needsCompare(c.operator) && (
          <input
            className="text-in"
            value={c.compare ?? ""}
            placeholder="value"
            onChange={(e) => set({ compare: e.target.value })}
          />
        )}
      </div>
    </>
  );

  return (
    <div className="config">
      <div className="config-head">
        <div>
          <div className="config-title">{entry.label}</div>
          <div className="muted small">{entry.blurb}</div>
        </div>
        <button className="icon-btn" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="config-body">
        {step.kind === "rename" && (
          <>
            <label>New output key</label>
            <input
              className="text-in"
              value={c.to || ""}
              placeholder="statement"
              onChange={(e) => set({ to: e.target.value })}
            />
            <p className="muted small">Renames the output field. The value is unchanged.</p>
          </>
        )}

        {step.kind === "conditional" &&
          conditionRow("Look at this field", "conditionPath", "leave blank = this field")}

        {step.kind === "filter" && (
          <>
            <p className="muted small">Keeps array items where the rule is true.</p>
            {conditionRow("Check item field", "itemPath", "weight  (blank = item itself)")}
          </>
        )}

        {step.kind === "aggregation" && (
          <>
            <label>Operation</label>
            <select className="text-in" value={c.op} onChange={(e) => set({ op: e.target.value })}>
              <option value="first">first item</option>
              <option value="last">last item</option>
              <option value="count">count items</option>
              <option value="pick">pick where condition…</option>
              <option value="sum">sum of field</option>
              <option value="avg">average of field</option>
              <option value="min">min of field</option>
              <option value="max">max of field</option>
            </select>
            {(c.op === "sum" || c.op === "avg" || c.op === "min" || c.op === "max") && (
              <>
                <label>Number field on each item</label>
                {pathInput(c.itemPath || "", (v) => set({ itemPath: v }), "weight")}
              </>
            )}
            {c.op === "pick" && conditionRow("Pick item where", "itemPath", "state  (blank = item)")}
          </>
        )}

        {step.kind === "multirow" && (
          <p className="muted small">
            The selected field must be an array. The output becomes one row per item, with the other
            fields copied into each row.
          </p>
        )}

        {step.kind === "valuemap" && (
          <>
            <label>Replacements</label>
            {(c.map || []).map((m: any, i: number) => (
              <div className="row" key={i}>
                <input
                  className="text-in"
                  value={m.from}
                  placeholder="from"
                  onChange={(e) => {
                    const map = [...c.map];
                    map[i] = { ...m, from: e.target.value };
                    set({ map });
                  }}
                />
                <span className="arrow">→</span>
                <input
                  className="text-in"
                  value={m.to}
                  placeholder="to"
                  onChange={(e) => {
                    const map = [...c.map];
                    map[i] = { ...m, to: e.target.value };
                    set({ map });
                  }}
                />
                <button
                  className="icon-btn"
                  onClick={() => set({ map: c.map.filter((_: any, j: number) => j !== i) })}
                >
                  ✕
                </button>
              </div>
            ))}
            <button className="ghost-btn" onClick={() => set({ map: [...(c.map || []), { from: "", to: "" }] })}>
              + add mapping
            </button>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={!!c.useDefault}
                onChange={(e) => set({ useDefault: e.target.checked })}
              />
              Replace unmatched values with a default
            </label>
            {c.useDefault && (
              <input
                className="text-in"
                value={c.default ?? ""}
                placeholder="default value"
                onChange={(e) => set({ default: e.target.value })}
              />
            )}
          </>
        )}

        {step.kind === "fallback" && (
          <>
            <label>Try these sources in order</label>
            {(c.paths || []).map((p: string, i: number) => (
              <div className="row" key={i}>
                {pathInput(p, (v) => {
                  const next = [...c.paths];
                  next[i] = v;
                  set({ paths: next });
                })}
                <button
                  className="icon-btn"
                  onClick={() => set({ paths: c.paths.filter((_: any, j: number) => j !== i) })}
                >
                  ✕
                </button>
              </div>
            ))}
            <button className="ghost-btn" onClick={() => set({ paths: [...(c.paths || []), ""] })}>
              + add source
            </button>
            <label>Default if none found</label>
            <input
              className="text-in"
              value={c.default ?? ""}
              placeholder='"" (empty)'
              onChange={(e) => set({ default: e.target.value })}
            />
          </>
        )}

        {step.kind === "lookup" && (
          <>
            <label>Sub-path inside the selected value</label>
            {pathInput(c.path || "", (v) => set({ path: v }), "message.content")}
          </>
        )}

        {step.kind === "derive" && (
          <>
            <label>Template</label>
            <textarea
              className="text-in"
              rows={3}
              value={c.template || ""}
              placeholder="scale_{{task_id}}"
              onChange={(e) => set({ template: e.target.value })}
            />
            <p className="muted small">
              Use <code>{"{{ path }}"}</code> to insert any field, e.g. <code>scale_{"{{task_id}}"}</code>.
            </p>
          </>
        )}

        {step.kind === "numeric" && (
          <>
            <label>Operation</label>
            <select className="text-in" value={c.op} onChange={(e) => set({ op: e.target.value })}>
              <option value="round">round to N decimals</option>
              <option value="fixed">fixed N decimals (string)</option>
              <option value="floor">floor</option>
              <option value="ceil">ceil</option>
              <option value="scale">scale (× then +)</option>
              <option value="rescale">rescale range</option>
            </select>
            {(c.op === "round" || c.op === "fixed") && (
              <>
                <label>Decimals</label>
                <input
                  className="text-in"
                  type="number"
                  value={c.decimals ?? 0}
                  onChange={(e) => set({ decimals: Number(e.target.value) })}
                />
              </>
            )}
            {c.op === "scale" && (
              <div className="row">
                <input
                  className="text-in"
                  type="number"
                  value={c.multiply ?? 1}
                  onChange={(e) => set({ multiply: Number(e.target.value) })}
                  placeholder="× multiply"
                />
                <input
                  className="text-in"
                  type="number"
                  value={c.add ?? 0}
                  onChange={(e) => set({ add: Number(e.target.value) })}
                  placeholder="+ add"
                />
              </div>
            )}
            {c.op === "rescale" && (
              <div className="grid2">
                <input className="text-in" type="number" placeholder="from min" value={c.fromMin ?? 1} onChange={(e) => set({ fromMin: Number(e.target.value) })} />
                <input className="text-in" type="number" placeholder="from max" value={c.fromMax ?? 10} onChange={(e) => set({ fromMax: Number(e.target.value) })} />
                <input className="text-in" type="number" placeholder="to min" value={c.toMin ?? -3} onChange={(e) => set({ toMin: Number(e.target.value) })} />
                <input className="text-in" type="number" placeholder="to max" value={c.toMax ?? 3} onChange={(e) => set({ toMax: Number(e.target.value) })} />
              </div>
            )}
          </>
        )}

        {step.kind === "text" && (
          <>
            <label>Operations (run top to bottom)</label>
            {(c.ops || []).map((op: any, i: number) => (
              <div className="op-row" key={i}>
                <select
                  className="text-in"
                  value={op.type}
                  onChange={(e) => {
                    const ops = [...c.ops];
                    ops[i] = { type: e.target.value };
                    set({ ops });
                  }}
                >
                  <option value="trim">trim whitespace</option>
                  <option value="lower">lowercase</option>
                  <option value="upper">uppercase</option>
                  <option value="replace">replace (regex)</option>
                  <option value="splitTake">split & take</option>
                  <option value="slice">slice characters</option>
                  <option value="hostname">extract hostname</option>
                </select>
                {op.type === "replace" && (
                  <div className="row">
                    <input className="text-in" placeholder="pattern" value={op.pattern || ""} onChange={(e) => updOp(c, i, { pattern: e.target.value }, set)} />
                    <input className="text-in" placeholder="replacement" value={op.replacement || ""} onChange={(e) => updOp(c, i, { replacement: e.target.value }, set)} />
                  </div>
                )}
                {op.type === "splitTake" && (
                  <div className="row">
                    <input className="text-in" placeholder='separator e.g. " "' value={op.separator ?? ""} onChange={(e) => updOp(c, i, { separator: e.target.value }, set)} />
                    <input className="text-in" type="number" placeholder="index" value={op.index ?? 0} onChange={(e) => updOp(c, i, { index: Number(e.target.value) }, set)} />
                  </div>
                )}
                {op.type === "slice" && (
                  <div className="row">
                    <input className="text-in" type="number" placeholder="start" value={op.start ?? 0} onChange={(e) => updOp(c, i, { start: Number(e.target.value) }, set)} />
                    <input className="text-in" type="number" placeholder="end" value={op.end ?? ""} onChange={(e) => updOp(c, i, { end: e.target.value }, set)} />
                  </div>
                )}
                <button className="icon-btn" onClick={() => set({ ops: c.ops.filter((_: any, j: number) => j !== i) })}>
                  ✕
                </button>
              </div>
            ))}
            <button className="ghost-btn" onClick={() => set({ ops: [...(c.ops || []), { type: "trim" }] })}>
              + add operation
            </button>
          </>
        )}

        {step.kind === "json" && (
          <>
            <label>Mode</label>
            <select className="text-in" value={c.mode} onChange={(e) => set({ mode: e.target.value })}>
              <option value="parse">parse — string → object</option>
              <option value="stringify">stringify — object → string</option>
            </select>
          </>
        )}
      </div>

      <div className="config-foot">
        <button className="danger-btn" onClick={onRemove}>
          Remove transform
        </button>
      </div>
    </div>
  );
}

function updOp(c: any, i: number, patch: any, set: (p: any) => void) {
  const ops = [...c.ops];
  ops[i] = { ...ops[i], ...patch };
  set({ ops });
}
