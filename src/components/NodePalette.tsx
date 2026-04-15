import { NODE_COLORS, NODE_ICONS, NODE_LABELS } from '../nodes/nodeTypes'
import type { NodeType } from '../nodes/nodeTypes'

const NODE_TYPES: NodeType[] = [
  'trigger',
  'llm_call',
  'tool_use',
  'conditional',
  'loop',
  'output_node',
  'note',
]

export function NodePalette() {
  function onDragStart(event: React.DragEvent, nodeType: NodeType) {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="w-[200px] flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">
      <div className="px-3 py-3 border-b border-gray-200">
        <h2 className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Nodes</h2>
        <p className="text-[10px] text-gray-400 mt-0.5">Drag onto canvas</p>
      </div>
      <div className="p-2 flex flex-col gap-1 overflow-y-auto flex-1">
        {NODE_TYPES.map(type => {
          const colors = NODE_COLORS[type]
          const icon = NODE_ICONS[type]
          const label = NODE_LABELS[type]
          return (
            <div
              key={type}
              draggable
              onDragStart={e => onDragStart(e, type)}
              className="group flex items-center gap-2 px-3 py-2 rounded-md border cursor-grab active:cursor-grabbing select-none transition-colors bg-white border-gray-200 hover:bg-gray-50"
            >
              {/* Color dot */}
              <span
                className="w-2 h-2 rounded-sm flex-shrink-0"
                style={{ background: colors.accent }}
              />
              <span className="text-[11px] leading-none">{icon}</span>
              <span className="text-[12px] font-medium text-gray-700 flex-1">{label}</span>
              {/* Drag hint — visible on hover */}
              <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                ⠿
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
