import type { NodeProps } from '@xyflow/react'
import type { AppNode, NodeData } from './nodeTypes'
import { BaseNode } from './BaseNode'

export function LLMNode(props: NodeProps<AppNode>) {
  const data = props.data as NodeData
  return (
    <BaseNode {...props} type="llm_call">
      {data.model && (
        <div className="text-[10px] text-purple-600 font-mono truncate">{data.model}</div>
      )}
    </BaseNode>
  )
}
