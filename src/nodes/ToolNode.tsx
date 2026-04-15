import type { NodeProps } from '@xyflow/react'
import type { AppNode, NodeData } from './nodeTypes'
import { BaseNode } from './BaseNode'

export function ToolNode(props: NodeProps<AppNode>) {
  const data = props.data as NodeData
  return (
    <BaseNode {...props} type="tool_use">
      {data.toolName && (
        <div className="text-[10px] text-blue-600 font-mono truncate">{data.toolName}</div>
      )}
    </BaseNode>
  )
}
