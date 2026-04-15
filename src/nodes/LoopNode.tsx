import type { NodeProps } from '@xyflow/react'
import type { AppNode, NodeData } from './nodeTypes'
import { BaseNode } from './BaseNode'

export function LoopNode(props: NodeProps<AppNode>) {
  const data = props.data as NodeData
  return (
    <BaseNode {...props} type="loop">
      {data.loopOver && (
        <div className="text-[10px] text-orange-600 truncate">
          over: <span className="font-mono">{data.loopOver}</span>
        </div>
      )}
      {data.loopUntil && (
        <div className="text-[10px] text-orange-600 truncate">
          until: <span className="font-mono">{data.loopUntil}</span>
        </div>
      )}
    </BaseNode>
  )
}
