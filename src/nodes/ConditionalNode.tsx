import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { AppNode, NodeData } from './nodeTypes'
import { BaseNode } from './BaseNode'

export function ConditionalNode(props: NodeProps<AppNode>) {
  const data = props.data as NodeData
  return (
    <BaseNode
      {...props}
      type="conditional"
      showSourceHandle={false}
      extraHandles={
        <>
          <Handle
            type="source"
            position={Position.Right}
            id="yes"
            style={{ top: '30%' }}
            className="w-3 h-3 !bg-green-500"
          />
          <Handle
            type="source"
            position={Position.Right}
            id="no"
            style={{ top: '70%' }}
            className="w-3 h-3 !bg-red-500"
          />
        </>
      }
    >
      {data.condition && (
        <div className="text-[10px] text-amber-700 font-mono truncate">{data.condition}</div>
      )}
      <div className="flex gap-2 mt-1">
        <span className="text-[9px] text-green-600 font-semibold">YES ●</span>
        <span className="text-[9px] text-red-600 font-semibold">NO ●</span>
      </div>
    </BaseNode>
  )
}
