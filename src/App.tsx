import { useMemo, useState } from "react";
import { sampleTask } from "./sampleData";
import { buildSchema, type SchemaNode } from "./schema";
import { buildOutput, previewField, OMIT } from "./engine";
import { entryFor } from "./catalog";
import type { OutputField, TransformerKind, TransformerStep } from "./types";
import SchemaTree from "./components/SchemaTree";
import TransformerPicker from "./components/TransformerPicker";
import TransformerConfig from "./components/TransformerConfig";

let idCounter = 0;
const uid = (p: string) => `${p}-${++idCounter}`;

const CATEGORY_ACCENT: Record<string, string> = {
  output: "#db2777",
  naming: "#0ea5e9",
  source: "#16a34a",
  shape: "#8b5cf6",
};

function collectPaths(value: unknown, path = "", depth = 0, acc: string[] = []): string[] {
  if (depth > 5 || value == null || typeof value !== "object") return acc;
  if (Array.isArray(value)) {
    if (value.length) collectPaths(value[0], `${path}.0`, depth + 1, acc);
    return acc;
  }
  for (const [k, v] of Object.entries(value)) {
    const p = path ? `${path}.${k}` : k;
    acc.push(p);
    collectPaths(v, p, depth + 1, acc);
  }
  return acc;
}

function shortValue(v: unknown): string {
  if (v === OMIT) return "— omitted —";
  if (v === undefined) return "undefined";
  if (typeof v === "string") return v.length > 80 ? `"${v.slice(0, 77)}…"` : `"${v}"`;
  if (typeof v === "object") {
    const s = JSON.stringify(v);
    return s.length > 80 ? `${s.slice(0, 77)}…` : s;
  }
  return String(v);
}

export default function App() {
  const schema = useMemo(() => buildSchema(sampleTask, "root", ""), []);
  const allPaths = useMemo(() => collectPaths(sampleTask), []);

  const [fields, setFields] = useState<OutputField[]>([
    { id: uid("f"), key: "delivery_id", sourcePath: "task_id", steps: [] },
    {
      id: uid("f"),
      key: "rubric_criteria",
      sourcePath: "response.turns.0.step-RubricCriteriaBuilder-3bfaffa92bf8.output.criteria",
      steps: [],
    },
  ]);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [pickerForField, setPickerForField] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<{ fieldId: string; stepId: string } | null>(null);
  const [afterView, setAfterView] = useState<"tree" | "json">("tree");

  const usedPaths = useMemo(() => new Set(fields.map((f) => f.sourcePath)), [fields]);
  const result = useMemo(() => buildOutput(fields, sampleTask), [fields]);
  const afterValue = result.isMultiRow ? result.rows : result.rows[0];
  const afterSchema = useMemo(() => buildSchema(afterValue, "output", ""), [afterValue]);

  const addField = (node: SchemaNode) => {
    setSelectedPath(node.path);
    if (usedPaths.has(node.path)) return;
    const key = node.path.split(".").pop() || "field";
    setFields((f) => [...f, { id: uid("f"), key, sourcePath: node.path, steps: [] }]);
  };

  const removeField = (fieldId: string) =>
    setFields((f) => f.filter((x) => x.id !== fieldId));

  const setKey = (fieldId: string, key: string) =>
    setFields((f) => f.map((x) => (x.id === fieldId ? { ...x, key } : x)));

  const addStep = (fieldId: string, kind: TransformerKind) => {
    const step: TransformerStep = { id: uid("s"), kind, config: entryFor(kind).defaultConfig() };
    setFields((f) =>
      f.map((x) => (x.id === fieldId ? { ...x, steps: [...x.steps, step] } : x))
    );
    setPickerForField(null);
    setActiveStep({ fieldId, stepId: step.id });
  };

  const updateStep = (fieldId: string, stepId: string, config: Record<string, any>) => {
    setFields((f) =>
      f.map((x) => {
        if (x.id !== fieldId) return x;
        const steps = x.steps.map((s) => (s.id === stepId ? { ...s, config } : s));
        const renamed = steps.find((s) => s.id === stepId && s.kind === "rename");
        return { ...x, steps, key: renamed && config.to ? config.to : x.key };
      })
    );
  };

  const removeStep = (fieldId: string, stepId: string) => {
    setFields((f) =>
      f.map((x) => (x.id === fieldId ? { ...x, steps: x.steps.filter((s) => s.id !== stepId) } : x))
    );
    setActiveStep(null);
  };

  const activeStepObj = useMemo(() => {
    if (!activeStep) return null;
    const field = fields.find((f) => f.id === activeStep.fieldId);
    const step = field?.steps.find((s) => s.id === activeStep.stepId);
    return field && step ? { field, step } : null;
  }, [activeStep, fields]);

  return (
    <div className="app">
      <header className="app-head">
        <div className="brand">
          <span className="logo">◑</span>
          <div>
            <h1>Delivery Formatter</h1>
            <p className="muted small">Point at your data, pick a transform, watch the output change.</p>
          </div>
        </div>
        <div className="head-stats">
          <span className="pill">{fields.length} output fields</span>
          <span className="pill">
            {result.isMultiRow ? `${result.rows.length} rows` : "1 row"}
          </span>
        </div>
      </header>

      <div className="cols">
        {/* LEFT — source schema */}
        <section className="col source-col">
          <div className="col-head">
            <h2>Source data</h2>
            <span className="muted small">Click a field or “+” to add it to the output.</span>
          </div>
          <SchemaTree
            root={schema}
            selectedPath={selectedPath}
            usedPaths={usedPaths}
            onSelect={addField}
          />
        </section>

        {/* MIDDLE — output builder */}
        <section className="col build-col">
          <div className="col-head">
            <h2>Output &amp; transforms</h2>
            <span className="muted small">Each card is one output field. Click a chip to configure it.</span>
          </div>

          {fields.length === 0 && (
            <div className="empty">Pick a field from the source tree to get started.</div>
          )}

          {fields.map((field) => {
            const value = previewField(field, sampleTask);
            return (
              <div className="field-card" key={field.id}>
                <div className="field-head">
                  <input
                    className="key-in"
                    value={field.key}
                    onChange={(e) => setKey(field.id, e.target.value)}
                  />
                  <code className="src-path" title={field.sourcePath}>
                    {field.sourcePath}
                  </code>
                  <button className="icon-btn" onClick={() => removeField(field.id)}>
                    ✕
                  </button>
                </div>

                <div className="chip-area">
                  <div className="chip-row">
                    {field.steps.map((s) => {
                      const e = entryFor(s.kind);
                      const accent = CATEGORY_ACCENT[e.category];
                      const active =
                        activeStep?.fieldId === field.id && activeStep?.stepId === s.id;
                      return (
                        <button
                          key={s.id}
                          className={`step-chip${active ? " active" : ""}`}
                          style={{ borderColor: accent, color: accent }}
                          onClick={() =>
                            setActiveStep(
                              active ? null : { fieldId: field.id, stepId: s.id }
                            )
                          }
                        >
                          {e.label.split(" — ")[0]}
                        </button>
                      );
                    })}
                    <button className="add-step" onClick={() => setPickerForField(field.id)}>
                      + transform
                    </button>
                  </div>

                  {activeStepObj && activeStep?.fieldId === field.id && (
                    <>
                      <div className="popover-backdrop" onClick={() => setActiveStep(null)} />
                      <div className="popover">
                        <TransformerConfig
                          step={activeStepObj.step}
                          paths={allPaths}
                          onChange={(cfg) =>
                            updateStep(activeStepObj.field.id, activeStepObj.step.id, cfg)
                          }
                          onRemove={() =>
                            removeStep(activeStepObj.field.id, activeStepObj.step.id)
                          }
                          onClose={() => setActiveStep(null)}
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className={`field-preview${value === OMIT ? " omit" : ""}`}>
                  <span className="muted small">becomes</span> {shortValue(value)}
                </div>
              </div>
            );
          })}
        </section>

        {/* RIGHT — after */}
        <section className="col after-col">
          <div className="col-head after-head">
            <div>
              <h2>After</h2>
              <span className="muted small">
                Live delivery output{result.isMultiRow ? ` · ${result.rows.length} rows` : ""}.
              </span>
            </div>
            <div className="seg">
              <button
                className={afterView === "tree" ? "seg-on" : ""}
                onClick={() => setAfterView("tree")}
              >
                Schema
              </button>
              <button
                className={afterView === "json" ? "seg-on" : ""}
                onClick={() => setAfterView("json")}
              >
                JSON
              </button>
            </div>
          </div>

          {afterView === "tree" ? (
            afterSchema.children && afterSchema.children.length > 0 ? (
              <div className="after-tree">
                <SchemaTree root={afterSchema} readOnly openDepth={2} />
              </div>
            ) : (
              <div className="empty">No output yet — add a field on the left.</div>
            )
          ) : (
            <pre className="json-out">{JSON.stringify(afterValue, null, 2)}</pre>
          )}
        </section>
      </div>

      {pickerForField && (
        <TransformerPicker
          onPick={(kind) => addStep(pickerForField, kind)}
          onClose={() => setPickerForField(null)}
        />
      )}

    </div>
  );
}
