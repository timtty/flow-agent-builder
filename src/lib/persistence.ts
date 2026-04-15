import type { SerializedFlow } from '../store/flowStore'

const STORAGE_KEY = 'flow-builder-v1'

export function saveFlow(flow: SerializedFlow): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flow))
  } catch (e) {
    console.error('Failed to save flow:', e)
  }
}

export function loadFlow(): SerializedFlow | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as SerializedFlow
  } catch (e) {
    console.error('Failed to load flow:', e)
    return null
  }
}
