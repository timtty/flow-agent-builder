# Flow Diagram → AGENT.md Builder — Project Spec

## Overview

A single-page React application that lets users visually construct an agent flow diagram
on a node-graph canvas, then export the diagram as structured `AGENT.md` markdown that
can be pasted directly into an agent harness (Claude Code, LangGraph, custom runner, etc.).

The system has two distinct phases:

1. **Draw** — user builds a flow using a typed node palette and a drag-and-drop canvas
2. **Export** — user clicks "Generate AGENT.md", the graph is serialized and emitted as
   structured markdown

---

## Tech Stack

| Layer | Library | Version | License |
|---|---|---|---|
| Canvas / node graph | `@xyflow/react` | latest | MIT |
| UI components | `shadcn/ui` + Radix primitives | latest | MIT |
| Styling | Tailwind CSS | v3 | MIT |
| State management | Zustand | latest | MIT |
| Graph layout (auto-arrange) | `elkjs` + `@elkjs/elk-worker` | latest | EPL-2.0 |
| Markdown export | hand-rolled serializer (no dep) | — | — |
| Build tool | Vite | latest | MIT |
| Language | TypeScript | 5.x | Apache-2.0 |

Do **not** add additional dependencies without explicit instruction.

---

## Repository Structure

```
flow-agent-builder/
├── src/
│   ├── main.tsx                    # Vite entry
│   ├── App.tsx                     # Root layout
│   ├── store/
│   │   └── flowStore.ts            # Zustand store (nodes, edges, metadata)
│   ├── nodes/
│   │   ├── nodeTypes.ts            # Node type registry + TypeScript types
│   │   ├── TriggerNode.tsx
│   │   ├── LLMNode.tsx
│   │   ├── ToolNode.tsx
│   │   ├── ConditionalNode.tsx
│   │   ├── LoopNode.tsx
│   │   ├── OutputNode.tsx
│   │   └── NoteNode.tsx            # Non-executable annotation
│   ├── components/
│   │   ├── Canvas.tsx              # React Flow canvas wrapper
│   │   ├── NodePalette.tsx         # Drag source sidebar
│   │   ├── Toolbar.tsx             # Top bar (save, load, auto-layout, export)
│   │   ├── PropertiesPanel.tsx     # Right panel — selected node editor
│   │   ├── ExportModal.tsx         # AGENT.md preview + copy/download
│   │   └── FlowMetaForm.tsx        # Agent name, description, version inputs
│   ├── lib/
│   │   ├── serializer.ts           # Graph → AGENT.md string
│   │   ├── layoutEngine.ts         # elkjs auto-layout
│   │   ├── persistence.ts          # localStorage save/load
│   │   └── validators.ts           # Graph validation before export
│   └── styles/
│       └── index.css
├── public/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Node Type System

Every node on the canvas has a `type` field drawn from this fixed enum.
The serializer uses `type` to determine AGENT.md section template.

```typescript
export type NodeType =
  | 'trigger'       // Entry point — what starts the agent
  | 'llm_call'      // LLM inference step
  | 'tool_use'      // External tool / function call
  | 'conditional'   // Branch on condition (yes/no or expression)
  | 'loop'          // Iterate over a collection or until condition
  | 'output'        // Terminal output / return value
  | 'note'          // Non-executable annotation (excluded from AGENT.md)
```

### Node Data Shape

Each node carries a `data` object with these fields (all optional except `label`):

```typescript
interface NodeData {
  label: string                   // Required. Short display name
  description?: string            // What this step does
  model?: string                  // llm_call: e.g. "claude-sonnet-4-6"
  systemPrompt?: string           // llm_call: system prompt text
  userPromptTemplate?: string     // llm_call: prompt with {{variable}} placeholders
  toolName?: string               // tool_use: function/tool identifier
  toolParams?: string             // tool_use: param schema or description (freetext)
  condition?: string              // conditional: the branching expression
  loopOver?: string               // loop: collection variable name
  loopUntil?: string              // loop: termination condition
  outputFormat?: string           // output: expected output schema/type
  inputVars?: string[]            // Variables consumed by this step
  outputVars?: string[]           // Variables produced by this step
  notes?: string                  // Freetext notes, included as comments in export
}
```

---

## Canvas Behavior

### Node Palette (left sidebar)

- Fixed vertical panel, ~220px wide
- One draggable chip per node type, color-coded by type
- Drag a chip onto the canvas to instantiate that node type
- Each chip shows type icon + type name

Color coding (Tailwind classes):

| Type | Background | Border |
|---|---|---|
| trigger | `bg-green-50` | `border-green-400` |
| llm_call | `bg-purple-50` | `border-purple-400` |
| tool_use | `bg-blue-50` | `border-blue-400` |
| conditional | `bg-amber-50` | `border-amber-400` |
| loop | `bg-orange-50` | `border-orange-400` |
| output | `bg-gray-50` | `border-gray-400` |
| note | `bg-yellow-50` | `border-yellow-300` dashed |

### Canvas (center)

- React Flow canvas with `fitView` on load
- Background: `BackgroundVariant.Dots`, subtle gray
- Controls: zoom in/out, fit view, lock
- MiniMap: bottom-right, always visible
- Snap to grid: 20px grid, enabled by default (toggle in toolbar)
- Multi-select: shift+click or drag-box select
- Delete selected: `Backspace` or `Delete` key
- Nodes are **not** connectable handle-to-handle if the connection would create a cycle
  (detect with DFS before allowing connection)

### Edges

- Edge type: `smoothstep` (default)
- Edges are labeled; label is editable on double-click
- Conditional nodes have two outgoing edges labeled `yes` and `no` by default
- Edge label character limit: 40

### Properties Panel (right sidebar)

- Opens when a node is selected
- Renders the appropriate form fields for the selected node type
- Uses shadcn/ui `Input`, `Textarea`, `Badge`, `Label` components
- Changes write directly to Zustand store (no local form state)
- Panel is hidden / collapsed when nothing is selected
- Width: 280px

### Toolbar (top bar)

Buttons, left to right:

1. App title / logo
2. `[New]` — clears canvas after confirmation dialog
3. `[Save]` — writes to localStorage
4. `[Load]` — reads from localStorage, confirms overwrite
5. `[Import JSON]` — accepts React Flow JSON export
6. `[Export JSON]` — downloads raw flow JSON
7. `---` separator
8. `[Auto Layout]` — runs elkjs layout (left-to-right, hierarchical)
9. `---` separator
10. `[Generate AGENT.md]` — validates then opens ExportModal (primary CTA, accented button)

---

## Graph Validation

Run before export. Collect all errors into an array and display in a toast if non-empty.
Block export if any **errors** exist. **Warnings** allow export with a notice.

### Errors (block export)

- No `trigger` node exists
- No `output` node exists
- Graph is disconnected (nodes exist with no path to/from trigger)
- A `conditional` node has fewer than 2 outgoing edges
- Any node has an empty `label`

### Warnings (allow export with notice)

- A `llm_call` node has no `model` set
- A `tool_use` node has no `toolName` set
- A `loop` node has neither `loopOver` nor `loopUntil` set
- Notes nodes present (they will be excluded from output)

---

## AGENT.md Serializer

File: `src/lib/serializer.ts`

### Algorithm

1. Load the flow graph from Zustand store (`nodes[]`, `edges[]`)
2. Build an adjacency list from edges
3. Topological sort from the trigger node (Kahn's algorithm)
4. Assign a step number to each node in topo order (skip `note` nodes)
5. Emit the markdown document using the templates below

### Output Format

```markdown
# Agent: {agentName}

> {agentDescription}

**Version:** {version}
**Generated:** {ISO timestamp}

---

## Inputs

{list of inputVars from trigger node, one per line as `- \`varName\`}

---

## Steps

### Step {n} — {label} [{TYPE}]

> {description}

**Model:** {model}                    ← llm_call only
**System prompt:**
\`\`\`
{systemPrompt}
\`\`\`

**User prompt template:**
\`\`\`
{userPromptTemplate}
\`\`\`

**Tool:** `{toolName}`                ← tool_use only
**Parameters:** {toolParams}

**Condition:** `{condition}`          ← conditional only
- `yes` → Step {n} ({label})
- `no` → Step {n} ({label})

**Loop over:** `{loopOver}`           ← loop only
**Until:** `{loopUntil}`

**Inputs:** `{inputVars.join(', ')}`
**Outputs:** `{outputVars.join(', ')}`

<!-- {notes} -->                      ← if notes present

---

## Output

**Format:** {outputFormat}

{description from output node}

---

## Flow Summary

{auto-generated plain-English summary of the path from trigger to output,
 walking the topo-sorted step list}
```

### Template Rules

- Only emit a field if it has a value — skip empty fields entirely
- Conditional branch targets must resolve to step numbers using the topo-sorted list
- The Flow Summary section is prose, generated by walking the step list and joining
  step labels with connective language: "The agent begins by... then... if [condition],
  it... otherwise it... and finally outputs..."
- Field order within each step section must match the template above exactly

---

## Export Modal

Component: `src/components/ExportModal.tsx`

- Full-screen modal overlay
- Top: "AGENT.md Preview" heading + `[Copy to Clipboard]` button + `[Download .md]` button
- Center: read-only code block with syntax highlighting (use `highlight.js` or a
  simple `<pre>` with monospace font — do not add a new dep for this)
- Bottom: `[Close]` button
- Keyboard: `Escape` closes the modal

---

## State Management (Zustand)

File: `src/store/flowStore.ts`

```typescript
interface FlowStore {
  // React Flow state
  nodes: Node<NodeData>[]
  edges: Edge[]
  onNodesChange: OnNodesChange
  onEdgesChange: OnEdgesChange
  onConnect: OnConnect

  // Agent metadata
  agentName: string
  agentDescription: string
  agentVersion: string

  // UI state
  selectedNodeId: string | null
  snapToGrid: boolean

  // Actions
  setAgentMeta: (meta: Partial<AgentMeta>) => void
  setSelectedNode: (id: string | null) => void
  updateNodeData: (id: string, data: Partial<NodeData>) => void
  addNode: (type: NodeType, position: XYPosition) => void
  toggleSnapToGrid: () => void
  clearFlow: () => void
  loadFlow: (flow: SerializedFlow) => void
  exportFlow: () => SerializedFlow
}
```

Do not put serializer logic in the store. Store is data only.

---

## Auto Layout

File: `src/lib/layoutEngine.ts`

- Use `elkjs` with algorithm `layered`, direction `LEFT`
- Node size: width 200, height 80 (pass to elk as fixed)
- Edge routing: `ORTHOGONAL`
- After layout, update node positions in Zustand via `onNodesChange`
- Show a brief loading state in the toolbar button during layout computation
- `elkjs` must run in a Web Worker to avoid blocking the UI thread
  (use `@elkjs/elk-worker` and `elk.js` worker mode)

---

## Persistence

File: `src/lib/persistence.ts`

- `saveFlow(store)` — JSON.stringify the serialized flow to `localStorage['flow-builder-v1']`
- `loadFlow()` — parse and return, or return `null` if empty
- Auto-save on every node/edge change with 1000ms debounce
- Show "Saved" indicator in toolbar for 2s after save

---

## Styling Notes

- Use Tailwind utility classes throughout — no custom CSS files except global resets
- shadcn/ui components should use default variants; do not restyle component internals
- Node components: fixed width 200px, min-height 80px, rounded-lg, border-2, shadow-sm
- Selected node: `ring-2 ring-offset-2 ring-blue-500`
- Font: system UI stack (Tailwind default)
- No dark mode required in v1

---

## Implementation Order

Work in this sequence to maintain a buildable state at each step:

1. **Project scaffold** — Vite + React + TypeScript + Tailwind + shadcn/ui init
2. **Install deps** — `@xyflow/react`, `zustand`, `elkjs`, `@elkjs/elk-worker`
3. **Zustand store** — stub all fields and actions
4. **Node type definitions** — `nodeTypes.ts`, all 7 node component stubs
5. **Canvas** — React Flow canvas with nodes and edges wired to store
6. **Node Palette** — draggable chips, `onDrop` handler adding nodes to store
7. **Node components** — implement each node type's visual with color coding
8. **Properties Panel** — form fields per node type, writes to store
9. **Toolbar** — all buttons wired, save/load working, auto-layout wired
10. **Validators** — implement all error and warning checks
11. **Serializer** — topological sort + AGENT.md template emission
12. **Export Modal** — preview, copy, download
13. **FlowMetaForm** — agent name/description/version inputs in toolbar or side panel
14. **Polish** — keyboard shortcuts, toasts, loading states, edge label editing

---

## Out of Scope (v1)

- Real-time collaboration
- Backend / server-side persistence
- User accounts or auth
- Running / executing the agent from the UI
- Undo/redo (defer to v2)
- Custom node types defined by the user
- Import from existing AGENT.md (parse back to graph)

---

## Acceptance Criteria

- [ ] User can drag all 7 node types onto the canvas from the palette
- [ ] Nodes can be connected with edges; cycles are rejected
- [ ] Selecting a node opens the properties panel with correct fields for that type
- [ ] Property edits persist in the Zustand store and survive save/load
- [ ] Auto-layout produces a readable left-to-right hierarchical arrangement
- [ ] Clicking "Generate AGENT.md" runs validation and either shows errors or opens modal
- [ ] Generated AGENT.md contains one section per non-note node in topological order
- [ ] Conditional node branch targets resolve to correct step numbers
- [ ] Copy to clipboard and download both work in the export modal
- [ ] Flow is auto-saved to localStorage and survives page refresh
