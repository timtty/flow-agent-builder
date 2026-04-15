import { useFlowStore } from '../store/flowStore'
import { Input } from './ui/input'

export function FlowMetaForm() {
  const { agentName, agentDescription, agentVersion, setAgentMeta } = useFlowStore()

  return (
    <div className="flex items-center gap-2">
      <Input
        value={agentName}
        onChange={e => setAgentMeta({ agentName: e.target.value })}
        placeholder="Agent name"
        className="w-40"
      />
      <Input
        value={agentDescription}
        onChange={e => setAgentMeta({ agentDescription: e.target.value })}
        placeholder="Description"
        className="w-56"
      />
      <Input
        value={agentVersion}
        onChange={e => setAgentMeta({ agentVersion: e.target.value })}
        placeholder="Version"
        className="w-20"
      />
    </div>
  )
}
