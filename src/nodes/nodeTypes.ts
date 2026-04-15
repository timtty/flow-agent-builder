import type { Node } from '@xyflow/react'

export type NodeType =
  | 'trigger'
  | 'llm_call'
  | 'tool_use'
  | 'conditional'
  | 'loop'
  | 'output_node'
  | 'note'

export interface NodeData {
  label: string
  description?: string
  model?: string
  systemPrompt?: string
  userPromptTemplate?: string
  toolName?: string
  toolParams?: string
  condition?: string
  loopOver?: string
  loopUntil?: string
  outputFormat?: string
  inputVars?: string[]
  outputVars?: string[]
  notes?: string
  [key: string]: unknown
}

// AppNode is the full node type used throughout the app
export type AppNode = Node<NodeData>

export const NODE_COLORS: Record<NodeType, { bg: string; border: string; text: string; accent: string }> = {
  trigger:     { bg: 'bg-green-50',  border: 'border-green-400',  text: 'text-green-700',  accent: '#1D9E75' },
  llm_call:    { bg: 'bg-purple-50', border: 'border-purple-400', text: 'text-purple-700', accent: '#7F77DD' },
  tool_use:    { bg: 'bg-blue-50',   border: 'border-blue-400',   text: 'text-blue-700',   accent: '#378ADD' },
  conditional: { bg: 'bg-amber-50',  border: 'border-amber-400',  text: 'text-amber-700',  accent: '#BA7517' },
  loop:        { bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-700', accent: '#D85A30' },
  output_node: { bg: 'bg-slate-100', border: 'border-slate-500',  text: 'text-slate-700',  accent: '#888780' },
  note:        { bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-700', accent: '#EF9F27' },
}

export const NODE_LABELS: Record<NodeType, string> = {
  trigger:     'Trigger',
  llm_call:    'LLM Call',
  tool_use:    'Tool Use',
  conditional: 'Conditional',
  loop:        'Loop',
  output_node: 'Output',
  note:        'Note',
}

export const NODE_ICONS: Record<NodeType, string> = {
  trigger:     '⚡',
  llm_call:    '🧠',
  tool_use:    '🔧',
  conditional: '🔀',
  loop:        '🔄',
  output_node: '📤',
  note:        '📝',
}
