import type { CatalogCategory, CatalogEntry } from "./types";

export const categories: CatalogCategory[] = [
  { id: "output", title: "What goes in the output?", subtitle: "Decide which fields and rows make it through" },
  { id: "naming", title: "What is it called?", subtitle: "Change the name or label of a value" },
  { id: "source", title: "Where does it come from?", subtitle: "Find or assemble the right source" },
  { id: "shape", title: "What does it look like?", subtitle: "Format or compute the actual value" },
];

export const catalog: CatalogEntry[] = [
  {
    kind: "conditional",
    category: "output",
    label: "Conditional — include only if…",
    blurb: "Keep this field only when a condition is met, otherwise drop it.",
    example: "Only include cited_justification if the contributor actually provided one.",
    defaultConfig: () => ({ conditionPath: "", operator: "exists", compare: "" }),
  },
  {
    kind: "filter",
    category: "output",
    label: "Filter — remove items from a list",
    blurb: "From an array, keep only the items that match a rule.",
    example: "Keep only rubric criteria with weight > 0.",
    defaultConfig: () => ({ itemPath: "weight", operator: "gt", compare: "0" }),
  },
  {
    kind: "aggregation",
    category: "output",
    label: "Aggregation — pick / reduce a list",
    blurb: "Collapse an array to one value: pick one item, or sum/avg/count.",
    example: "Loop through all attempts to find the accepted one.",
    defaultConfig: () => ({ op: "first", itemPath: "", operator: "isTrue", compare: "" }),
  },
  {
    kind: "multirow",
    category: "output",
    label: "Multi-row — split into many rows",
    blurb: "Turn one array into many delivery rows, one per item.",
    example: "One task with 5 turns becomes 5 delivery rows.",
    defaultConfig: () => ({}),
  },
  {
    kind: "rename",
    category: "naming",
    label: "Rename — new key, same value",
    blurb: "Give the output field a different name.",
    example: "Rename title → statement and weight → points.",
    defaultConfig: () => ({ to: "" }),
  },
  {
    kind: "valuemap",
    category: "naming",
    label: "Value map — swap the vocabulary",
    blurb: "Replace specific values with canonical ones.",
    example: 'Map "User-Uploaded" → "user_uploaded".',
    defaultConfig: () => ({
      map: [{ from: "true", to: "ratable" }],
      useDefault: false,
      default: "",
    }),
  },
  {
    kind: "fallback",
    category: "source",
    label: "Fallback chain — try A, then B, then default",
    blurb: "Use the first source that has a value; otherwise a default.",
    example: "Use metadata.domain, else prefilled_domain, else empty.",
    defaultConfig: () => ({ paths: [], default: "" }),
  },
  {
    kind: "lookup",
    category: "source",
    label: "Structural lookup — dig into nested data",
    blurb: "Reach deeper into the selected value by sub-path.",
    example: "Descend to message.content inside a candidate.",
    defaultConfig: () => ({ path: "" }),
  },
  {
    kind: "derive",
    category: "shape",
    label: "Derive — compute a new value",
    blurb: "Build a value from a template using other fields.",
    example: 'scale_{{task_id}} → "scale_692f…".',
    defaultConfig: () => ({ template: "scale_{{task_id}}" }),
  },
  {
    kind: "numeric",
    category: "shape",
    label: "Numeric — rescale or round numbers",
    blurb: "Round, fix decimals, scale, or rescale a numeric range.",
    example: "Convert a 1–10 weight into a centered [-3, 3] scale.",
    defaultConfig: () => ({ op: "round", decimals: 0 }),
  },
  {
    kind: "text",
    category: "shape",
    label: "Text cleanup — trim, extract, fix",
    blurb: "Apply a chain of string operations.",
    example: "Split a timestamp on space and take the date part.",
    defaultConfig: () => ({ ops: [{ type: "trim" }] }),
  },
  {
    kind: "json",
    category: "shape",
    label: "JSON — pack or unpack data",
    blurb: "Parse a stringified payload, or stringify an object.",
    example: "Parse metadata.browsing_list into a real array.",
    defaultConfig: () => ({ mode: "parse" }),
  },
];

export function entryFor(kind: string): CatalogEntry {
  return catalog.find((c) => c.kind === kind)!;
}
