import { useCallback, useEffect, useRef, useState } from 'react'
import { useFlowStore } from '../store/flowStore'
import { validateGraph } from '../lib/validators'
import { serializeToAgentMd } from '../lib/serializer'
import { saveFlow, loadFlow } from '../lib/persistence'
import { autoLayout } from '../lib/layoutEngine'
import { Button } from './ui/button'
import { ExportModal } from './ExportModal'
import { FlowMetaForm } from './FlowMetaForm'

interface Toast {
  id: number
  message: string
  type: 'error' | 'warning' | 'success'
}

export function Toolbar() {
  const store = useFlowStore()
  const {
    nodes,
    edges,
    agentName,
    agentDescription,
    agentVersion,
    snapToGrid,
    toggleSnapToGrid,
    clearFlow,
    loadFlow: loadFlowToStore,
    exportFlow,
    setNodes,
  } = store

  const [exportContent, setExportContent] = useState<string | null>(null)
  const [layouting, setLayouting] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [savedIndicator, setSavedIndicator] = useState(false)
  const toastCounter = useRef(0)
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function addToast(message: string, type: Toast['type']) {
    const id = ++toastCounter.current
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }

  // Auto-save with debounce
  useEffect(() => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(() => {
      if (nodes.length > 0 || edges.length > 0) {
        saveFlow(exportFlow())
        setSavedIndicator(true)
        setTimeout(() => setSavedIndicator(false), 2000)
      }
    }, 1000)
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    }
  }, [nodes, edges, agentName, agentDescription, agentVersion])

  const handleNew = useCallback(() => {
    if (nodes.length === 0 || window.confirm('Clear the canvas? This cannot be undone.')) {
      clearFlow()
    }
  }, [nodes, clearFlow])

  const handleSave = useCallback(() => {
    saveFlow(exportFlow())
    setSavedIndicator(true)
    setTimeout(() => setSavedIndicator(false), 2000)
  }, [exportFlow])

  const handleLoad = useCallback(() => {
    const flow = loadFlow()
    if (!flow) {
      addToast('No saved flow found in localStorage.', 'warning')
      return
    }
    if (nodes.length > 0 && !window.confirm('Load saved flow? Current canvas will be replaced.')) {
      return
    }
    loadFlowToStore(flow)
  }, [nodes, loadFlowToStore])

  const handleImportJSON = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const flow = JSON.parse(text)
        loadFlowToStore(flow)
      } catch {
        addToast('Failed to parse JSON file.', 'error')
      }
    }
    input.click()
  }, [loadFlowToStore])

  const handleExportJSON = useCallback(() => {
    const flow = exportFlow()
    const blob = new Blob([JSON.stringify(flow, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'flow.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [exportFlow])

  const handleAutoLayout = useCallback(async () => {
    if (nodes.length === 0) return
    setLayouting(true)
    try {
      const laid = await autoLayout(nodes, edges)
      setNodes(laid)
    } catch (e) {
      addToast('Auto-layout failed: ' + String(e), 'error')
    } finally {
      setLayouting(false)
    }
  }, [nodes, edges, setNodes])

  const handleGenerateAgentMd = useCallback(() => {
    const { errors, warnings } = validateGraph(nodes, edges)

    if (errors.length > 0) {
      errors.forEach(e => addToast(e, 'error'))
      return
    }

    if (warnings.length > 0) {
      warnings.forEach(w => addToast(w, 'warning'))
    }

    const md = serializeToAgentMd(nodes, edges, { agentName, agentDescription, agentVersion })
    setExportContent(md)
  }, [nodes, edges, agentName, agentDescription, agentVersion])

  return (
    <>
      {/* Toolbar */}
      <div className="h-12 flex-shrink-0 bg-white border-b border-gray-200 overflow-x-auto z-10">
      <div className="flex items-center h-full px-3 gap-2 min-w-max">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-2">
          <span className="text-lg">🔗</span>
          <span className="font-semibold text-sm text-gray-800 whitespace-nowrap">Flow Agent Builder</span>
        </div>

        <div className="h-5 w-px bg-gray-200" />

        <FlowMetaForm />

        <div className="h-5 w-px bg-gray-200" />

        <Button variant="default" size="sm" onClick={handleNew}>New</Button>
        <Button variant="default" size="sm" onClick={handleSave}>Save</Button>
        <Button variant="default" size="sm" onClick={handleLoad}>Load</Button>
        <Button variant="default" size="sm" onClick={handleImportJSON}>Import JSON</Button>
        <Button variant="default" size="sm" onClick={handleExportJSON}>Export JSON</Button>

        <div className="h-5 w-px bg-gray-200" />

        <Button
          variant="default"
          size="sm"
          onClick={handleAutoLayout}
          disabled={layouting}
        >
          {layouting ? 'Layouting...' : 'Auto Layout'}
        </Button>

        <Button
          variant="default"
          size="sm"
          onClick={toggleSnapToGrid}
          className={snapToGrid ? '!bg-[#E6F1FB] !border-[#B5D4F4] !text-[#185FA5]' : ''}
        >
          Snap {snapToGrid ? 'ON' : 'OFF'}
        </Button>

        <div className="h-5 w-px bg-gray-200" />

        <Button variant="primary" size="sm" onClick={handleGenerateAgentMd}>
          Generate AGENT.md
        </Button>

        {savedIndicator && (
          <span className="text-xs text-green-600 font-medium ml-1">Saved</span>
        )}
      </div>
      </div>

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50 max-w-sm">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-lg shadow-lg text-sm font-medium border ${
              toast.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : toast.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-green-50 border-green-200 text-green-800'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Export Modal */}
      {exportContent !== null && (
        <ExportModal content={exportContent} onClose={() => setExportContent(null)} />
      )}
    </>
  )
}
