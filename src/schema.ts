export type NodeType = "object" | "array" | "string" | "number" | "boolean" | "null";

export interface SchemaNode {
  key: string;
  path: string;
  type: NodeType;
  childCount: number;
  preview: string;
  children?: SchemaNode[];
  raw: unknown;
}

function typeOf(v: unknown): NodeType {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  const t = typeof v;
  if (t === "object") return "object";
  if (t === "number") return "number";
  if (t === "boolean") return "boolean";
  return "string";
}

function previewOf(v: unknown, type: NodeType): string {
  switch (type) {
    case "object":
      return `{ ${Object.keys(v as object).length} keys }`;
    case "array":
      return `[ ${(v as unknown[]).length} items ]`;
    case "string": {
      const s = v as string;
      return s.length > 60 ? `"${s.slice(0, 57)}…"` : `"${s}"`;
    }
    case "null":
      return "null";
    default:
      return String(v);
  }
}

export function buildSchema(value: unknown, key = "root", path = ""): SchemaNode {
  const type = typeOf(value);
  const node: SchemaNode = {
    key,
    path,
    type,
    childCount: 0,
    preview: previewOf(value, type),
    raw: value,
  };

  if (type === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    node.childCount = entries.length;
    node.children = entries.map(([k, v]) =>
      buildSchema(v, k, path ? `${path}.${k}` : k)
    );
  } else if (type === "array") {
    const arr = value as unknown[];
    node.childCount = arr.length;
    // Show up to 3 sample items so the tree stays readable.
    node.children = arr
      .slice(0, 3)
      .map((v, i) => buildSchema(v, `${i}`, path ? `${path}.${i}` : `${i}`));
    if (arr.length > 3 && node.children) {
      node.children.push({
        key: "…",
        path: "",
        type: "string",
        childCount: 0,
        preview: `+ ${arr.length - 3} more items`,
        raw: null,
      });
    }
  }

  return node;
}
