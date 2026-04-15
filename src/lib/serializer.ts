import type { Node, Edge } from '@xyflow/react'
import type { NodeData } from '../nodes/nodeTypes'
import type { AgentMeta } from '../store/flowStore'

function topologicalSort(nodes: Node<NodeData>[], edges: Edge[]): Node<NodeData>[] {
  const triggerNode = nodes.find(n => n.type === 'trigger')
  if (!triggerNode) return []

  const adj = new Map<string, string[]>()

  nodes.forEach(n => {
    adj.set(n.id, [])
  })

  edges.forEach(e => {
    adj.get(e.source)?.push(e.target)
  })

  const sorted: string[] = []
  const visited = new Set<string>()

  // Re-run from trigger only (ignore unreachable nodes)
  const reachable = new Set<string>()
  const bfsStack = [triggerNode.id]
  while (bfsStack.length) {
    const cur = bfsStack.pop()!
    if (!reachable.has(cur)) {
      reachable.add(cur)
      adj.get(cur)?.forEach(n => bfsStack.push(n))
    }
  }

  // Kahn's over reachable nodes
  const reachableInDegree = new Map<string, number>()
  reachable.forEach(id => reachableInDegree.set(id, 0))
  edges.forEach(e => {
    if (reachable.has(e.source) && reachable.has(e.target)) {
      reachableInDegree.set(e.target, (reachableInDegree.get(e.target) || 0) + 1)
    }
  })

  const topoQueue: string[] = []
  reachableInDegree.forEach((deg, id) => {
    if (deg === 0) topoQueue.push(id)
  })

  while (topoQueue.length) {
    const cur = topoQueue.shift()!
    if (!visited.has(cur)) {
      visited.add(cur)
      sorted.push(cur)
      adj.get(cur)?.forEach(neighbor => {
        if (reachable.has(neighbor)) {
          const newDeg = (reachableInDegree.get(neighbor) || 0) - 1
          reachableInDegree.set(neighbor, newDeg)
          if (newDeg === 0) topoQueue.push(neighbor)
        }
      })
    }
  }

  const nodeMap = new Map(nodes.map(n => [n.id, n]))
  return sorted.map(id => nodeMap.get(id)!).filter(Boolean)
}

function generateFlowSummary(
  steps: Array<{ node: Node<NodeData>; stepNum: number }>,
  edges: Edge[]
): string {
  if (steps.length === 0) return ''

  const parts: string[] = []
  steps.forEach(({ node, stepNum }, index) => {
    const label = node.data.label
    const type = node.type

    if (index === 0) {
      parts.push(`The agent begins by ${label} (Step ${stepNum})`)
    } else if (type === 'conditional') {
      const outEdges = edges.filter(e => e.source === node.id)
      const yesEdge = outEdges.find(e => e.sourceHandle === 'yes' || e.label === 'yes')
      const noEdge = outEdges.find(e => e.sourceHandle === 'no' || e.label === 'no')
      const yesStep = steps.find(s => s.node.id === yesEdge?.target)
      const noStep = steps.find(s => s.node.id === noEdge?.target)
      let branchText = `then evaluates the condition "${node.data.condition || label}" (Step ${stepNum})`
      if (yesStep) branchText += `, proceeding to Step ${yesStep.stepNum} if true`
      if (noStep) branchText += ` or Step ${noStep.stepNum} if false`
      parts.push(branchText)
    } else if (type === 'loop') {
      parts.push(`then loops${node.data.loopOver ? ` over ${node.data.loopOver}` : ''}${node.data.loopUntil ? ` until ${node.data.loopUntil}` : ''} at Step ${stepNum}`)
    } else if (type === 'output_node') {
      parts.push(`and finally outputs the result at Step ${stepNum}`)
    } else {
      parts.push(`then proceeds to ${label} (Step ${stepNum})`)
    }
  })

  return parts.join(', ') + '.'
}

export function serializeToAgentMd(
  nodes: Node<NodeData>[],
  edges: Edge[],
  meta: AgentMeta
): string {
  const sorted = topologicalSort(nodes, edges)
  const executableNodes = sorted.filter(n => n.type !== 'note')

  const stepMap = new Map<string, number>()
  executableNodes.forEach((n, i) => stepMap.set(n.id, i + 1))

  const steps = executableNodes.map(n => ({ node: n, stepNum: stepMap.get(n.id)! }))

  const lines: string[] = []

  // Header
  lines.push(`# Agent: ${meta.agentName}`)
  lines.push('')
  if (meta.agentDescription) {
    lines.push(`> ${meta.agentDescription}`)
    lines.push('')
  }
  lines.push(`**Version:** ${meta.agentVersion}`)
  lines.push(`**Generated:** ${new Date().toISOString()}`)
  lines.push('')
  lines.push('---')
  lines.push('')

  // Inputs from trigger node
  const triggerNode = executableNodes.find(n => n.type === 'trigger')
  if (triggerNode?.data.inputVars && triggerNode.data.inputVars.length > 0) {
    lines.push('## Inputs')
    lines.push('')
    triggerNode.data.inputVars.forEach(v => lines.push(`- \`${v}\``))
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  // Steps
  lines.push('## Steps')
  lines.push('')

  steps.forEach(({ node, stepNum }) => {
    const d = node.data
    const typeLabel = (node.type || 'unknown').toUpperCase()

    lines.push(`### Step ${stepNum} — ${d.label} [${typeLabel}]`)
    lines.push('')

    if (d.description) {
      lines.push(`> ${d.description}`)
      lines.push('')
    }

    if (node.type === 'llm_call') {
      if (d.model) {
        lines.push(`**Model:** ${d.model}`)
        lines.push('')
      }
      if (d.systemPrompt) {
        lines.push('**System prompt:**')
        lines.push('```')
        lines.push(d.systemPrompt)
        lines.push('```')
        lines.push('')
      }
      if (d.userPromptTemplate) {
        lines.push('**User prompt template:**')
        lines.push('```')
        lines.push(d.userPromptTemplate)
        lines.push('```')
        lines.push('')
      }
    }

    if (node.type === 'tool_use') {
      if (d.toolName) {
        lines.push(`**Tool:** \`${d.toolName}\``)
      }
      if (d.toolParams) {
        lines.push(`**Parameters:** ${d.toolParams}`)
      }
      if (d.toolName || d.toolParams) lines.push('')
    }

    if (node.type === 'conditional') {
      if (d.condition) {
        lines.push(`**Condition:** \`${d.condition}\``)
        lines.push('')
      }
      const outEdges = edges.filter(e => e.source === node.id)
      const yesEdge = outEdges.find(e => e.sourceHandle === 'yes' || e.label === 'yes' || e.sourceHandle === 'yes')
      const noEdge = outEdges.find(e => e.sourceHandle === 'no' || e.label === 'no' || e.sourceHandle === 'no')

      const yesTargetStep = yesEdge ? stepMap.get(yesEdge.target) : undefined
      const noTargetStep = noEdge ? stepMap.get(noEdge.target) : undefined
      const yesTargetNode = yesEdge ? executableNodes.find(n => n.id === yesEdge.target) : undefined
      const noTargetNode = noEdge ? executableNodes.find(n => n.id === noEdge.target) : undefined

      if (yesTargetStep !== undefined) {
        lines.push(`- \`yes\` → Step ${yesTargetStep} (${yesTargetNode?.data.label || ''})`)
      }
      if (noTargetStep !== undefined) {
        lines.push(`- \`no\` → Step ${noTargetStep} (${noTargetNode?.data.label || ''})`)
      }
      lines.push('')
    }

    if (node.type === 'loop') {
      if (d.loopOver) {
        lines.push(`**Loop over:** \`${d.loopOver}\``)
      }
      if (d.loopUntil) {
        lines.push(`**Until:** \`${d.loopUntil}\``)
      }
      if (d.loopOver || d.loopUntil) lines.push('')
    }

    if (d.inputVars && d.inputVars.length > 0) {
      lines.push(`**Inputs:** ${d.inputVars.map(v => `\`${v}\``).join(', ')}`)
    }
    if (d.outputVars && d.outputVars.length > 0) {
      lines.push(`**Outputs:** ${d.outputVars.map(v => `\`${v}\``).join(', ')}`)
    }
    if ((d.inputVars?.length || 0) > 0 || (d.outputVars?.length || 0) > 0) lines.push('')

    if (d.notes) {
      lines.push(`<!-- ${d.notes} -->`)
      lines.push('')
    }

    lines.push('---')
    lines.push('')
  })

  // Output section
  const outputNode = executableNodes.find(n => n.type === 'output_node')
  if (outputNode) {
    lines.push('## Output')
    lines.push('')
    if (outputNode.data.outputFormat) {
      lines.push(`**Format:** ${outputNode.data.outputFormat}`)
      lines.push('')
    }
    if (outputNode.data.description) {
      lines.push(outputNode.data.description)
      lines.push('')
    }
    lines.push('---')
    lines.push('')
  }

  // Flow Summary
  lines.push('## Flow Summary')
  lines.push('')
  lines.push(generateFlowSummary(steps, edges))
  lines.push('')

  return lines.join('\n')
}
