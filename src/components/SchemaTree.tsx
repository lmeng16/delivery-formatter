import { useState } from "react";
import type { SchemaNode } from "../schema";

const TYPE_COLORS: Record<string, string> = {
  object: "#8b5cf6",
  array: "#0ea5e9",
  string: "#16a34a",
  number: "#d97706",
  boolean: "#db2777",
  null: "#94a3b8",
};

function Row({
  node,
  depth,
  selectedPath,
  usedPaths,
  onSelect,
  readOnly,
  openDepth,
}: {
  node: SchemaNode;
  depth: number;
  selectedPath?: string | null;
  usedPaths?: Set<string>;
  onSelect?: (node: SchemaNode) => void;
  readOnly?: boolean;
  openDepth: number;
}) {
  const hasChildren = !!node.children && node.children.length > 0;
  const [open, setOpen] = useState(depth < openDepth);
  const isLeaf = node.type !== "object" && node.type !== "array";
  const selectable = !readOnly && !!onSelect && node.path !== "" && node.key !== "…";
  const isSelected = node.path === selectedPath;
  const isUsed = usedPaths?.has(node.path) ?? false;

  return (
    <div>
      <div
        className={`tree-row${isSelected ? " selected" : ""}${isUsed ? " used" : ""}`}
        style={{ paddingLeft: depth * 16 + 8 }}
      >
        <button
          className="twisty"
          onClick={() => hasChildren && setOpen((o) => !o)}
          style={{ visibility: hasChildren ? "visible" : "hidden" }}
          aria-label={open ? "collapse" : "expand"}
        >
          {open ? "▾" : "▸"}
        </button>

        <span
          className="tree-label"
          onClick={() => selectable && onSelect!(node)}
          role={selectable ? "button" : undefined}
          style={{ cursor: selectable ? "pointer" : "default" }}
        >
          <span className="tree-key">{node.key}</span>
          <span className="tree-type" style={{ color: TYPE_COLORS[node.type] }}>
            {node.type === "array" ? `array(${node.childCount})` : node.type}
          </span>
          {isLeaf && <span className="tree-preview">{node.preview}</span>}
          {!isLeaf && !open && <span className="tree-preview muted">{node.preview}</span>}
        </span>

        {selectable && (
          <button className="add-btn" onClick={() => onSelect!(node)} title="Add to output">
            {isUsed ? "✓" : "+"}
          </button>
        )}
      </div>

      {open &&
        node.children?.map((child, i) => (
          <Row
            key={child.path || `${node.path}-${i}`}
            node={child}
            depth={depth + 1}
            selectedPath={selectedPath}
            usedPaths={usedPaths}
            onSelect={onSelect}
            readOnly={readOnly}
            openDepth={openDepth}
          />
        ))}
    </div>
  );
}

export default function SchemaTree({
  root,
  selectedPath,
  usedPaths,
  onSelect,
  readOnly = false,
  openDepth = 1,
}: {
  root: SchemaNode;
  selectedPath?: string | null;
  usedPaths?: Set<string>;
  onSelect?: (node: SchemaNode) => void;
  readOnly?: boolean;
  openDepth?: number;
}) {
  return (
    <div className="tree">
      {root.children?.map((child) => (
        <Row
          key={child.path}
          node={child}
          depth={0}
          selectedPath={selectedPath}
          usedPaths={usedPaths}
          onSelect={onSelect}
          readOnly={readOnly}
          openDepth={openDepth}
        />
      ))}
    </div>
  );
}
