import { create } from 'zustand'
import {
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type XYPosition,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react'
import type { NodeData, NodeType } from '../nodes/nodeTypes'

export interface AgentMeta {
  agentName: string
  agentDescription: string
  agentVersion: string
}

export interface SerializedFlow {
  nodes: Node<NodeData>[]
  edges: Edge[]
  agentName: string
  agentDescription: string
  agentVersion: string
}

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
  removeNode: (id: string) => void
  toggleSnapToGrid: () => void
  clearFlow: () => void
  loadFlow: (flow: SerializedFlow) => void
  exportFlow: () => SerializedFlow
  setNodes: (nodes: Node<NodeData>[]) => void
  setEdges: (edges: Edge[]) => void
}

let nodeCounter = 0

function createNodeId(): string {
  return `node_${Date.now()}_${++nodeCounter}`
}

const defaultNodeData = (type: NodeType): NodeData => {
  const labels: Record<NodeType, string> = {
    trigger: 'Trigger',
    llm_call: 'LLM Call',
    tool_use: 'Tool Use',
    conditional: 'Conditional',
    loop: 'Loop',
    output_node: 'Output',
    note: 'Note',
  }
  return { label: labels[type] }
}

export const useFlowStore = create<FlowStore>((set, get) => ({
  nodes: [],
  edges: [],

  agentName: 'My Agent',
  agentDescription: '',
  agentVersion: '1.0.0',

  selectedNodeId: null,
  snapToGrid: true,

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) as Node<NodeData>[] })
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) })
  },

  onConnect: (connection) => {
    // Cycle detection before adding edge
    const { nodes, edges } = get()
    const source = connection.source
    const target = connection.target
    if (!source || !target) return

    // Build adjacency list
    const adj = new Map<string, string[]>()
    nodes.forEach(n => adj.set(n.id, []))
    edges.forEach(e => {
      const list = adj.get(e.source) || []
      list.push(e.target)
      adj.set(e.source, list)
    })

    // DFS to check if target can reach source (would create cycle)
    const visited = new Set<string>()
    const stack = [target]
    while (stack.length > 0) {
      const current = stack.pop()!
      if (current === source) return // cycle detected
      if (!visited.has(current)) {
        visited.add(current)
        const neighbors = adj.get(current) || []
        stack.push(...neighbors)
      }
    }

    set({ edges: addEdge({ ...connection, type: 'smoothstep' }, get().edges) })
  },

  setAgentMeta: (meta) => {
    set(meta)
  },

  setSelectedNode: (id) => {
    set({ selectedNodeId: id })
  },

  updateNodeData: (id, data) => {
    set({
      nodes: get().nodes.map(n =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ),
    })
  },

  addNode: (type, position) => {
    const id = createNodeId()
    const newNode: Node<NodeData> = {
      id,
      type,
      position,
      data: defaultNodeData(type),
    }
    set({ nodes: [...get().nodes, newNode] })
  },

  removeNode: (id) => {
    set({
      nodes: get().nodes.filter(n => n.id !== id),
      edges: get().edges.filter(e => e.source !== id && e.target !== id),
      selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
    })
  },

  toggleSnapToGrid: () => {
    set({ snapToGrid: !get().snapToGrid })
  },

  clearFlow: () => {
    set({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      agentName: 'My Agent',
      agentDescription: '',
      agentVersion: '1.0.0',
    })
  },

  loadFlow: (flow) => {
    set({
      nodes: flow.nodes,
      edges: flow.edges,
      agentName: flow.agentName,
      agentDescription: flow.agentDescription,
      agentVersion: flow.agentVersion,
      selectedNodeId: null,
    })
  },

  exportFlow: () => {
    const { nodes, edges, agentName, agentDescription, agentVersion } = get()
    return { nodes, edges, agentName, agentDescription, agentVersion }
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
}))
