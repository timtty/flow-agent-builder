import type { NodeProps } from '@xyflow/react'
import type { AppNode } from './nodeTypes'
import { BaseNode } from './BaseNode'

export function NoteNode(props: NodeProps<AppNode>) {
  return (
    <BaseNode {...props} type="note" showSourceHandle={false} showTargetHandle={false} />
  )
}
