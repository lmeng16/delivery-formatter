export type TransformerKind =
  | "conditional"
  | "filter"
  | "aggregation"
  | "multirow"
  | "rename"
  | "valuemap"
  | "fallback"
  | "lookup"
  | "derive"
  | "numeric"
  | "text"
  | "json";

export type CategoryId = "output" | "naming" | "source" | "shape";

export interface TransformerStep {
  id: string;
  kind: TransformerKind;
  config: Record<string, any>;
}

export interface OutputField {
  id: string;
  key: string;
  sourcePath: string;
  steps: TransformerStep[];
}

export interface CatalogEntry {
  kind: TransformerKind;
  category: CategoryId;
  label: string;
  blurb: string;
  example: string;
  defaultConfig: () => Record<string, any>;
}

export interface CatalogCategory {
  id: CategoryId;
  title: string;
  subtitle: string;
}
