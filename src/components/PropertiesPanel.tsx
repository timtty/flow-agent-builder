import { useState } from 'react'
import { useFlowStore } from '../store/flowStore'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import type { NodeData, NodeType } from '../nodes/nodeTypes'
import { NODE_COLORS, NODE_ICONS, NODE_LABELS } from '../nodes/nodeTypes'

// Uppercase small label used throughout the panel
function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-gray-400">
      {children}
    </span>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      {children}
    </div>
  )
}

function Divider() {
  return <hr className="border-t border-gray-100 -mx-4" />
}

// Tag pill variants
type TagVariant = 'blue' | 'green' | 'amber'
const TAG_STYLES: Record<TagVariant, string> = {
  blue:  'bg-[#E6F1FB] border-[#B5D4F4] text-[#185FA5]',
  green: 'bg-[#EAF3DE] border-[#C0DD97] text-[#3B6D11]',
  amber: 'bg-[#FAEEDA] border-[#FAC775] text-[#633806]',
}

function TagsInput({
  label,
  value,
  variant,
  onChange,
}: {
  label: string
  value?: string[]
  variant: TagVariant
  onChange: (v: string[]) => void
}) {
  const [draft, setDraft] = useState('')
  const tags = value || []

  function commit() {
    const trimmed = draft.trim()
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed])
    }
    setDraft('')
  }

  function removeTag(t: string) {
    onChange(tags.filter(x => x !== t))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map(t => (
            <span
              key={t}
              className={`inline-flex items-center gap-1 border rounded px-1.5 py-0.5 text-[11px] font-mono ${TAG_STYLES[variant]}`}
            >
              {t}
              <button
                onClick={() => removeTag(t)}
                className="opacity-50 hover:opacity-100 leading-none"
                aria-label={`Remove ${t}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <Input
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit() }
          if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
            onChange(tags.slice(0, -1))
          }
        }}
        onBlur={commit}
        placeholder="type + Enter to add"
      />
    </div>
  )
}

export function PropertiesPanel() {
  const { nodes, selectedNodeId, updateNodeData, removeNode } = useFlowStore()
  const selectedNode = nodes.find(n => n.id === selectedNodeId)

  if (!selectedNode) {
    return (
      <div className="w-[280px] flex-shrink-0 bg-white border-l border-gray-200 flex items-center justify-center">
        <p className="text-xs text-gray-400 text-center px-4">
          Select a node to edit its properties
        </p>
      </div>
    )
  }

  const type = (selectedNode.type ?? 'note') as NodeType
  const data = selectedNode.data ?? { label: '' }
  const colors = NODE_COLORS[type]
  const icon = NODE_ICONS[type]
  const typeLabel = NODE_LABELS[type]

  function update(patch: Partial<NodeData>) {
    updateNodeData(selectedNode.id, patch)
  }

  return (
    <div className="w-[280px] flex-shrink-0 bg-white border-l border-gray-200 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2.5">
        <div
          className="w-6 h-6 rounded-md flex items-center justify-center text-sm flex-shrink-0"
          style={{ background: colors.accent + '22' }}
        >
          {icon}
        </div>
        <span
          className="text-[11px] font-semibold uppercase tracking-[0.05em]"
          style={{ color: colors.accent }}
        >
          {typeLabel}
        </span>
      </div>

      {/* Fields */}
      <div className="p-4 flex flex-col gap-4 overflow-y-auto flex-1">
        {/* Identity */}
        <Field label="Label">
          <Input
            value={data.label}
            onChange={e => update({ label: e.target.value })}
            placeholder="Step name"
          />
        </Field>
        <Field label="Description">
          <Textarea
            value={data.description || ''}
            onChange={e => update({ description: e.target.value })}
            placeholder="What does this step do?"
            rows={2}
          />
        </Field>

        {/* LLM Call fields */}
        {type === 'llm_call' && (
          <>
            <Divider />
            <Field label="Model">
              <Input
                value={data.model || ''}
                onChange={e => update({ model: e.target.value })}
                placeholder="claude-sonnet-4-6"
              />
            </Field>
            <Field label="System Prompt">
              <Textarea
                value={data.systemPrompt || ''}
                onChange={e => update({ systemPrompt: e.target.value })}
                placeholder="You are a helpful assistant..."
                rows={3}
              />
            </Field>
            <Field label="User Prompt Template">
              <Textarea
                value={data.userPromptTemplate || ''}
                onChange={e => update({ userPromptTemplate: e.target.value })}
                placeholder="Process: {{input}}"
                rows={3}
              />
            </Field>
          </>
        )}

        {/* Tool Use fields */}
        {type === 'tool_use' && (
          <>
            <Divider />
            <Field label="Tool Name">
              <Input
                value={data.toolName || ''}
                onChange={e => update({ toolName: e.target.value })}
                placeholder="search_web"
              />
            </Field>
            <Field label="Parameters">
              <Textarea
                value={data.toolParams || ''}
                onChange={e => update({ toolParams: e.target.value })}
                placeholder="query: string, max_results: number"
                rows={2}
              />
            </Field>
          </>
        )}

        {/* Conditional fields */}
        {type === 'conditional' && (
          <>
            <Divider />
            <Field label="Condition">
              <Input
                value={data.condition || ''}
                onChange={e => update({ condition: e.target.value })}
                placeholder="result.success == true"
              />
            </Field>
          </>
        )}

        {/* Loop fields */}
        {type === 'loop' && (
          <>
            <Divider />
            <Field label="Loop Over">
              <Input
                value={data.loopOver || ''}
                onChange={e => update({ loopOver: e.target.value })}
                placeholder="items"
              />
            </Field>
            <Field label="Loop Until">
              <Input
                value={data.loopUntil || ''}
                onChange={e => update({ loopUntil: e.target.value })}
                placeholder="counter > 10"
              />
            </Field>
          </>
        )}

        {/* Output fields */}
        {type === 'output_node' && (
          <>
            <Divider />
            <Field label="Output Format">
              <Input
                value={data.outputFormat || ''}
                onChange={e => update({ outputFormat: e.target.value })}
                placeholder="JSON, markdown, plain text..."
              />
            </Field>
          </>
        )}

        {/* Variables */}
        {type !== 'note' && (
          <>
            <Divider />
            <TagsInput
              label="Input Variables"
              value={data.inputVars}
              variant="amber"
              onChange={v => update({ inputVars: v })}
            />
            <TagsInput
              label="Output Variables"
              value={data.outputVars}
              variant="amber"
              onChange={v => update({ outputVars: v })}
            />
          </>
        )}

        {/* Notes */}
        <Divider />
        <Field label="Notes">
          <Textarea
            value={data.notes || ''}
            onChange={e => update({ notes: e.target.value })}
            placeholder="Internal notes (appear as comments in export)"
            rows={2}
          />
        </Field>
      </div>

      {/* Footer — delete action */}
      <div className="px-4 py-3 border-t border-gray-100">
        <button
          onClick={() => removeNode(selectedNode.id)}
          className="w-full text-[11px] text-[#A32D2D] border border-[#F7C1C1] rounded-md py-1.5 bg-transparent hover:bg-[#FCEBEB] transition-colors cursor-pointer"
        >
          Delete Node
        </button>
      </div>
    </div>
  )
}
