# Flow Agent Builder

A visual canvas for designing multi-agent AI workflows. Drag, connect, and configure nodes to map out LLM pipelines — then export a structured `AGENT.md` spec file ready to hand off to any agent runtime.

![Canvas view showing a connected agent workflow](nodeview.png)

---

## What it does

Flow Agent Builder lets you visually compose agent workflows without writing code. You wire together nodes representing the building blocks of an AI pipeline — triggers, LLM calls, tool use, conditionals, loops, and outputs — then generate a markdown spec that describes the full workflow in a structured, portable format.

![AGENT.md preview modal showing the exported markdown spec](mdview.png)

---

## Node types

| Node | Purpose |
|---|---|
| **Trigger** | Entry point — defines what starts the agent |
| **LLM Call** | A model invocation with system prompt and user prompt template |
| **Tool Use** | External tool or API call with parameters |
| **Conditional** | Branching logic with yes/no paths |
| **Loop** | Iteration over a collection or until a condition |
| **Output** | Terminal node — defines the final output format |
| **Note** | Non-executable annotation (excluded from export) |

---

## Features

- Drag-and-drop canvas with snap-to-grid
- Visual connection handles with cycle detection
- Auto-layout via ELK.js
- Per-node property inspector with typed variable tags
- Validates the graph before export (missing nodes, disconnected steps, etc.)
- Export to `AGENT.md` or JSON
- Import/load JSON flows
- Auto-saves to localStorage

---

## Stack

- [React 19](https://react.dev) + TypeScript
- [React Flow (XYFlow)](https://reactflow.dev) — canvas and graph engine
- [Zustand](https://zustand-demo.pmnd.rs) — state management
- [ELK.js](https://www.eclipse.org/elk/) — auto-layout
- [Tailwind CSS](https://tailwindcss.com) + [Radix UI](https://www.radix-ui.com)
- [Vite](https://vitejs.dev)

---

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```bash
# Build for production
npm run build
```

---

## AGENT.md format

The exported spec is a structured markdown file describing the agent's identity, steps, flow logic, and output expectations. It's designed to be readable by both humans and agent runtimes that accept markdown-based instructions.

Example output:

```markdown
# Agent: My Agent

**Version:** 1.0.0

---

## Steps

### Step 1 — Trigger [TRIGGER]

...

### Step 2 — LLM Call [LLM_CALL]

...
```
