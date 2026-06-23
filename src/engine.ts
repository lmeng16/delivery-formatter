import type { OutputField, TransformerStep } from "./types";

export const OMIT = Symbol("OMIT");

export function getByPath(root: unknown, path: string): unknown {
  if (!path) return root;
  const parts = path.split(".").filter(Boolean);
  let cur: any = root;
  for (const part of parts) {
    if (cur == null) return undefined;
    cur = cur[part];
  }
  return cur;
}

function isEmpty(v: unknown): boolean {
  return v == null || v === "" || (Array.isArray(v) && v.length === 0);
}

type Op =
  | "equals"
  | "notEquals"
  | "exists"
  | "notExists"
  | "contains"
  | "gt"
  | "lt"
  | "gte"
  | "lte"
  | "isTrue"
  | "isFalse";

function evalCondition(actual: unknown, op: Op, compare: string): boolean {
  switch (op) {
    case "exists":
      return !isEmpty(actual);
    case "notExists":
      return isEmpty(actual);
    case "isTrue":
      return actual === true || actual === "true";
    case "isFalse":
      return actual === false || actual === "false";
    case "equals":
      return String(actual) === compare;
    case "notEquals":
      return String(actual) !== compare;
    case "contains":
      return String(actual ?? "").includes(compare);
    case "gt":
      return Number(actual) > Number(compare);
    case "lt":
      return Number(actual) < Number(compare);
    case "gte":
      return Number(actual) >= Number(compare);
    case "lte":
      return Number(actual) <= Number(compare);
    default:
      return false;
  }
}

function fillTemplate(template: string, root: unknown): string {
  return String(template ?? "").replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, p) => {
    const v = getByPath(root, p.trim());
    return v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  });
}

function applyText(value: unknown, ops: any[]): unknown {
  let s = value == null ? "" : String(value);
  for (const op of ops || []) {
    try {
      switch (op.type) {
        case "trim":
          s = s.trim();
          break;
        case "lower":
          s = s.toLowerCase();
          break;
        case "upper":
          s = s.toUpperCase();
          break;
        case "replace":
          s = s.replace(new RegExp(op.pattern, op.flags || "g"), op.replacement ?? "");
          break;
        case "splitTake": {
          const parts = s.split(op.separator ?? " ");
          const idx = Number(op.index ?? 0);
          s = parts[idx < 0 ? parts.length + idx : idx] ?? "";
          break;
        }
        case "slice":
          s = s.slice(Number(op.start ?? 0), op.end === "" || op.end == null ? undefined : Number(op.end));
          break;
        case "hostname":
          try {
            s = new URL(s).hostname;
          } catch {
            /* leave as-is */
          }
          break;
      }
    } catch {
      /* ignore malformed op */
    }
  }
  return s;
}

function applyNumeric(value: unknown, cfg: any): unknown {
  const n = Number(value);
  if (Number.isNaN(n)) return value;
  switch (cfg.op) {
    case "round":
      return Number(n.toFixed(Number(cfg.decimals ?? 0)));
    case "floor":
      return Math.floor(n);
    case "ceil":
      return Math.ceil(n);
    case "fixed":
      return n.toFixed(Number(cfg.decimals ?? 2));
    case "scale":
      return n * Number(cfg.multiply ?? 1) + Number(cfg.add ?? 0);
    case "rescale": {
      const { fromMin = 0, fromMax = 10, toMin = -3, toMax = 3 } = cfg;
      const t = (n - Number(fromMin)) / (Number(fromMax) - Number(fromMin) || 1);
      return Number((Number(toMin) + t * (Number(toMax) - Number(toMin))).toFixed(2));
    }
    default:
      return n;
  }
}

export function applyStep(value: unknown, step: TransformerStep, root: unknown): unknown {
  const c = step.config || {};
  switch (step.kind) {
    case "rename":
      return value; // key handled when building output

    case "valuemap": {
      const hit = (c.map || []).find((m: any) => String(value) === String(m.from));
      if (hit) return hit.to;
      return c.useDefault ? c.default : value;
    }

    case "fallback": {
      for (const p of c.paths || []) {
        const v = getByPath(root, p);
        if (!isEmpty(v)) return v;
      }
      return c.default ?? null;
    }

    case "lookup":
      return getByPath(value, c.path || "");

    case "conditional": {
      const actual = c.conditionPath ? getByPath(root, c.conditionPath) : value;
      return evalCondition(actual, c.operator, c.compare) ? value : OMIT;
    }

    case "filter": {
      if (!Array.isArray(value)) return value;
      return value.filter((item) => {
        const actual = c.itemPath ? getByPath(item, c.itemPath) : item;
        return evalCondition(actual, c.operator, c.compare);
      });
    }

    case "aggregation": {
      if (!Array.isArray(value)) return value;
      const arr = value;
      switch (c.op) {
        case "first":
          return arr[0];
        case "last":
          return arr[arr.length - 1];
        case "count":
          return arr.length;
        case "pick": {
          const found = arr.find((item) => {
            const actual = c.itemPath ? getByPath(item, c.itemPath) : item;
            return evalCondition(actual, c.operator, c.compare);
          });
          return found ?? null;
        }
        case "sum":
        case "avg":
        case "min":
        case "max": {
          const nums = arr
            .map((item) => Number(c.itemPath ? getByPath(item, c.itemPath) : item))
            .filter((x) => !Number.isNaN(x));
          if (nums.length === 0) return null;
          if (c.op === "sum") return nums.reduce((a, b) => a + b, 0);
          if (c.op === "avg") return Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));
          if (c.op === "min") return Math.min(...nums);
          return Math.max(...nums);
        }
        default:
          return arr;
      }
    }

    case "derive":
      return fillTemplate(c.template || "", root);

    case "numeric":
      return applyNumeric(value, c);

    case "text":
      return applyText(value, c.ops || []);

    case "json": {
      if (c.mode === "parse") {
        try {
          return JSON.parse(String(value));
        } catch {
          return value;
        }
      }
      return JSON.stringify(value);
    }

    case "multirow":
      return value; // handled in buildOutput

    default:
      return value;
  }
}

export function previewField(field: OutputField, root: unknown): unknown {
  return runField(field, root);
}

function runField(field: OutputField, root: unknown): unknown {
  let value = getByPath(root, field.sourcePath);
  for (const step of field.steps) {
    if (step.kind === "multirow") continue;
    value = applyStep(value, step, root);
    if (value === OMIT) return OMIT;
  }
  return value;
}

export interface BuildResult {
  rows: Record<string, unknown>[];
  isMultiRow: boolean;
}

export function buildOutput(fields: OutputField[], root: unknown): BuildResult {
  const multiField = fields.find((f) => f.steps.some((s) => s.kind === "multirow"));

  const assemble = (rowRoot: unknown): Record<string, unknown> => {
    const obj: Record<string, unknown> = {};
    for (const f of fields) {
      const val = runField(f, rowRoot);
      if (val !== OMIT) obj[f.key || f.sourcePath.split(".").pop() || "field"] = val;
    }
    return obj;
  };

  if (multiField) {
    const arr = getByPath(root, multiField.sourcePath);
    if (Array.isArray(arr) && arr.length > 0) {
      const rows = arr.map((item) => {
        const obj: Record<string, unknown> = {};
        for (const f of fields) {
          if (f === multiField) {
            obj[f.key || "item"] = item;
            continue;
          }
          const val = runField(f, root);
          if (val !== OMIT) obj[f.key || f.sourcePath.split(".").pop() || "field"] = val;
        }
        return obj;
      });
      return { rows, isMultiRow: true };
    }
  }

  return { rows: [assemble(root)], isMultiRow: false };
}
