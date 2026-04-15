import type { NodeProps } from '@xyflow/react'
import type { AppNode } from './nodeTypes'
import { BaseNode } from './BaseNode'

export function TriggerNode(props: NodeProps<AppNode>) {
  return <BaseNode {...props} type="trigger" showTargetHandle={false} />
}
