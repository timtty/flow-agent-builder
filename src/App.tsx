import { Toolbar } from './components/Toolbar'
import { NodePalette } from './components/NodePalette'
import { Canvas } from './components/Canvas'
import { PropertiesPanel } from './components/PropertiesPanel'
import { ReactFlowProvider } from '@xyflow/react'

export default function App() {
  return (
    <ReactFlowProvider>
      <div className="h-screen flex flex-col overflow-hidden bg-gray-50">
        <Toolbar />
        <div className="flex flex-1 overflow-hidden">
          <NodePalette />
          <Canvas />
          <PropertiesPanel />
        </div>
      </div>
    </ReactFlowProvider>
  )
}
