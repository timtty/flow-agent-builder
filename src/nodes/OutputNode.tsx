import type { NodeProps } from '@xyflow/react'
import type { AppNode, NodeData } from './nodeTypes'
import { BaseNode } from './BaseNode'

export function OutputNode(props: NodeProps<AppNode>) {
  const data = props.data as NodeData
  return (
    <BaseNode {...props} type="output_node" showSourceHandle={false}>
      {data.outputFormat && (
        <div className="text-[10px] text-gray-500 truncate">
          fmt: <span className="font-mono">{data.outputFormat}</span>
        </div>
      )}
    </BaseNode>
  )
}
