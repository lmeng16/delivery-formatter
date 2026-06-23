# Delivery Formatter

A low-code / no-code data transformer for non-technical users. Point at a field in
a raw task JSON, pick a transform, and watch the delivery output update live.

- **Source** pane: a readable, type-colored schema tree of the raw data. Click a
  field (or **+**) to add it to the output.
- **Output & transforms** pane: each output field is a card with a chain of
  transform pills. Click **+ transform** to open the picker, or a pill to configure
  it in a popover.
- **After** pane: the live delivery output, shown as a schema tree or raw JSON.

Transforms are grouped into four questions:

| Question | Transforms |
| --- | --- |
| What goes in the output? | Conditional · Filter · Aggregation · Multi-row |
| What is it called? | Rename · Value map |
| Where does it come from? | Fallback chain · Structural lookup |
| What does it look like? | Derive · Numeric · Text cleanup · JSON |

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
```

## Deploy

Pushing to `main` builds and publishes to GitHub Pages via
`.github/workflows/deploy.yml`.

## Tech

React + TypeScript + Vite. The transform engine lives in `src/engine.ts`; the
transform catalog (the four-quadrant picker) in `src/catalog.ts`.
