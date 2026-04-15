import { useCallback, useRef } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
  type NodeMouseHandler,
  type NodeTypes,
  type Node,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useFlowStore } from '../store/flowStore'
import type { NodeType, AppNode, NodeData } from '../nodes/nodeTypes'
import { NODE_COLORS } from '../nodes/nodeTypes'
import { TriggerNode } from '../nodes/TriggerNode'
import { LLMNode } from '../nodes/LLMNode'
import { ToolNode } from '../nodes/ToolNode'
import { ConditionalNode } from '../nodes/ConditionalNode'
import { LoopNode } from '../nodes/LoopNode'
import { OutputNode } from '../nodes/OutputNode'
import { NoteNode } from '../nodes/NoteNode'

const nodeTypes: NodeTypes = {
  trigger: TriggerNode as NodeTypes[string],
  llm_call: LLMNode as NodeTypes[string],
  tool_use: ToolNode as NodeTypes[string],
  conditional: ConditionalNode as NodeTypes[string],
  loop: LoopNode as NodeTypes[string],
  output_node: OutputNode as NodeTypes[string],
  note: NoteNode as NodeTypes[string],
}

export function Canvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNode,
    snapToGrid,
  } = useFlowStore()

  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const reactFlowInstance = useRef<ReactFlowInstance<AppNode> | null>(null)

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/reactflow') as NodeType
      if (!type || !reactFlowInstance.current || !reactFlowWrapper.current) return

      const bounds = reactFlowWrapper.current.getBoundingClientRect()
      const position = reactFlowInstance.current.screenToFlowPosition({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      })

      addNode(type, position)
    },
    [addNode]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      setSelectedNode(node.id)
    },
    [setSelectedNode]
  )

  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [setSelectedNode])

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onInit={instance => {
          reactFlowInstance.current = instance as ReactFlowInstance<AppNode>
        }}
        defaultViewport={{ x: 0, y: 0, zoom: 0.9 }}
        snapToGrid={snapToGrid}
        snapGrid={[20, 20]}
        deleteKeyCode={['Backspace', 'Delete']}
        defaultEdgeOptions={{ type: 'smoothstep' }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} color="#d1d5db" />
        <Controls />
        <MiniMap
          nodeColor={(node: Node<NodeData>) => NODE_COLORS[(node.type as NodeType) ?? 'note']?.accent ?? '#B4B2A9'}
          nodeStrokeWidth={0}
          zoomable
          pannable
        />
      </ReactFlow>
    </div>
  )
}
