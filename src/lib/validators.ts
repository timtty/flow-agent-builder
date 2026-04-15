import type { Node, Edge } from '@xyflow/react'
import type { NodeData } from '../nodes/nodeTypes'

export interface ValidationResult {
  errors: string[]
  warnings: string[]
}

export function validateGraph(nodes: Node<NodeData>[], edges: Edge[]): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Check for trigger node
  const triggerNodes = nodes.filter(n => n.type === 'trigger')
  if (triggerNodes.length === 0) {
    errors.push('No trigger node exists. Add a Trigger node to define the entry point.')
  }

  // Check for output node
  const outputNodes = nodes.filter(n => n.type === 'output_node')
  if (outputNodes.length === 0) {
    errors.push('No output node exists. Add an Output node to define the terminal step.')
  }

  // Check for empty labels
  nodes.forEach(n => {
    if (!n.data.label || n.data.label.trim() === '') {
      errors.push(`Node "${n.id}" has an empty label.`)
    }
  })

  // Check connectivity (all non-note nodes reachable from trigger)
  if (triggerNodes.length > 0 && nodes.length > 1) {
    const trigger = triggerNodes[0]
    const reachable = new Set<string>()
    const stack = [trigger.id]
    const adjForward = new Map<string, string[]>()
    const adjBackward = new Map<string, string[]>()

    nodes.forEach(n => {
      adjForward.set(n.id, [])
      adjBackward.set(n.id, [])
    })

    edges.forEach(e => {
      adjForward.get(e.source)?.push(e.target)
      adjBackward.get(e.target)?.push(e.source)
    })

    while (stack.length) {
      const cur = stack.pop()!
      if (!reachable.has(cur)) {
        reachable.add(cur)
        adjForward.get(cur)?.forEach(n => stack.push(n))
      }
    }

    const executableNodes = nodes.filter(n => n.type !== 'note')
    const unreachable = executableNodes.filter(n => !reachable.has(n.id))
    if (unreachable.length > 0) {
      unreachable.forEach(n => {
        errors.push(`Node "${n.data.label || n.id}" is not reachable from the trigger.`)
      })
    }
  }

  // Check conditional nodes have at least 2 outgoing edges
  nodes
    .filter(n => n.type === 'conditional')
    .forEach(n => {
      const outgoing = edges.filter(e => e.source === n.id)
      if (outgoing.length < 2) {
        errors.push(
          `Conditional node "${n.data.label}" has fewer than 2 outgoing edges. Connect both "yes" and "no" branches.`
        )
      }
    })

  // Warnings
  nodes
    .filter(n => n.type === 'llm_call')
    .forEach(n => {
      if (!n.data.model) {
        warnings.push(`LLM Call node "${n.data.label}" has no model set.`)
      }
    })

  nodes
    .filter(n => n.type === 'tool_use')
    .forEach(n => {
      if (!n.data.toolName) {
        warnings.push(`Tool Use node "${n.data.label}" has no tool name set.`)
      }
    })

  nodes
    .filter(n => n.type === 'loop')
    .forEach(n => {
      if (!n.data.loopOver && !n.data.loopUntil) {
        warnings.push(`Loop node "${n.data.label}" has neither "loop over" nor "until" condition set.`)
      }
    })

  if (nodes.some(n => n.type === 'note')) {
    warnings.push('Note nodes are present and will be excluded from the AGENT.md output.')
  }

  return { errors, warnings }
}
