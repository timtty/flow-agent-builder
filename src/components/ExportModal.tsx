import { useEffect, useRef } from 'react'
import { Button } from './ui/button'

interface ExportModalProps {
  content: string
  onClose: () => void
}

export function ExportModal({ content, onClose }: ExportModalProps) {
  const preRef = useRef<HTMLPreElement>(null)

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  function copyToClipboard() {
    navigator.clipboard.writeText(content).catch(console.error)
  }

  function downloadMd() {
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'AGENT.md'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl flex flex-col w-[90vw] max-w-4xl h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">AGENT.md Preview</h2>
          <div className="flex items-center gap-2">
            <Button variant="default" size="sm" onClick={copyToClipboard}>
              Copy to Clipboard
            </Button>
            <Button variant="default" size="sm" onClick={downloadMd}>
              Download .md
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <pre
            ref={preRef}
            className="font-mono text-sm text-gray-800 whitespace-pre-wrap bg-gray-50 rounded-lg p-4 border border-gray-200 leading-relaxed"
          >
            {content}
          </pre>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-gray-200">
          <Button variant="default" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}
