import * as ELKModule from 'elkjs/lib/elk.bundled.js'
import type { Node, Edge } from '@xyflow/react'
import type { NodeData } from '../nodes/nodeTypes'

// CJS interop: esbuild wraps module.exports as default
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ELK = (ELKModule as any).default ?? ELKModule
const elk = new ELK()

const NODE_WIDTH = 200
const NODE_HEIGHT = 80

export async function autoLayout(
  nodes: Node<NodeData>[],
  edges: Edge[]
): Promise<Node<NodeData>[]> {
  const elkNodes = nodes.map(n => ({
    id: n.id,
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
  }))

  const elkEdges = edges.map(e => ({
    id: e.id,
    sources: [e.source],
    targets: [e.target],
  }))

  const graph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': 'RIGHT',
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.layered.spacing.nodeNodeBetweenLayers': '80',
      'elk.spacing.nodeNode': '50',
    },
    children: elkNodes,
    edges: elkEdges,
  }

  const layout = await elk.layout(graph)

  return nodes.map(n => {
    const layoutNode = layout.children?.find(c => c.id === n.id)
    if (layoutNode?.x !== undefined && layoutNode?.y !== undefined) {
      return { ...n, position: { x: layoutNode.x, y: layoutNode.y } }
    }
    return n
  })
}
