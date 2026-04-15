import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { AppNode, NodeData, NodeType } from './nodeTypes'
import { NODE_COLORS, NODE_ICONS, NODE_LABELS } from './nodeTypes'

interface BaseNodeProps extends NodeProps<AppNode> {
  type: NodeType
  showSourceHandle?: boolean
  showTargetHandle?: boolean
  extraHandles?: React.ReactNode
  children?: React.ReactNode
}

export function BaseNode({
  type,
  data,
  selected,
  showSourceHandle = true,
  showTargetHandle = true,
  extraHandles,
  children,
}: BaseNodeProps) {
  const nodeData = data as NodeData
  const colors = NODE_COLORS[type]
  const icon = NODE_ICONS[type]
  const typeLabel = NODE_LABELS[type]

  return (
    <div
      className={`
        relative w-[200px] min-h-[80px] rounded-lg border shadow-sm p-3
        ${colors.bg} ${colors.border}
        ${type === 'note' ? 'border-dashed' : ''}
        flex flex-col gap-1
      `}
      style={
        selected
          ? { boxShadow: '0 0 0 3px rgba(55,138,221,0.18)', borderColor: '#378ADD' }
          : undefined
      }
    >
      {/* Left accent bar */}
      <div
        className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full"
        style={{ background: colors.accent }}
      />

      {showTargetHandle && (
        <Handle type="target" position={Position.Left} />
      )}

      {/* Type label row */}
      <div className="flex items-center gap-1.5 pl-1">
        <span className="text-[11px] leading-none">{icon}</span>
        <span
          className="text-[9px] font-semibold uppercase tracking-[0.07em]"
          style={{ color: colors.accent }}
        >
          {typeLabel}
        </span>
      </div>

      {/* Node name */}
      <div className="font-medium text-[13px] text-gray-800 leading-tight pl-1">
        {nodeData.label || <span className="text-gray-400 italic font-normal">Untitled</span>}
      </div>

      {nodeData.description && (
        <div className="text-[11px] text-gray-500 leading-tight truncate pl-1">
          {nodeData.description}
        </div>
      )}

      {children}

      {extraHandles}

      {showSourceHandle && (
        <Handle type="source" position={Position.Right} />
      )}
    </div>
  )
}
