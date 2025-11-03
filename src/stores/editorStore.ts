import { create } from 'zustand'

interface SceneObject {
  id: string
  type: 'box' | 'sphere' | 'cylinder'
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
  texture?: string
  material?: {
    metalness: number
    roughness: number
    opacity: number
  }
}

interface HistoryState {
  objects: SceneObject[]
  timestamp: number
}

interface EditorStore {
  objects: SceneObject[]
  selectedObjectId: string | null
  history: HistoryState[]
  historyIndex: number
  
  // Actions
  addObject: (obj: SceneObject) => void
  updateObject: (id: string, updates: Partial<SceneObject>) => void
  deleteObject: (id: string) => void
  selectObject: (id: string | null) => void
  setObjects: (objects: SceneObject[]) => void
  
  // History actions
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  
  // Private method to save state
  saveState: () => void
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  objects: [],
  selectedObjectId: null,
  history: [],
  historyIndex: -1,

  addObject: (obj) => {
    set((state) => {
      const newObjects = [...state.objects, obj]
      const newState = {
        objects: newObjects,
        selectedObjectId: obj.id,
      }
      
      // Save to history
      const newHistory = state.history.slice(0, state.historyIndex + 1)
      newHistory.push({
        objects: newObjects,
        timestamp: Date.now(),
      })
      
      return {
        ...newState,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      }
    })
  },

  updateObject: (id, updates) => {
    set((state) => {
      const newObjects = state.objects.map((obj) =>
        obj.id === id ? { ...obj, ...updates } : obj
      )
      
      // Save to history
      const newHistory = state.history.slice(0, state.historyIndex + 1)
      newHistory.push({
        objects: newObjects,
        timestamp: Date.now(),
      })
      
      return {
        objects: newObjects,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      }
    })
  },

  deleteObject: (id) => {
    set((state) => {
      const newObjects = state.objects.filter((obj) => obj.id !== id)
      
      // Save to history
      const newHistory = state.history.slice(0, state.historyIndex + 1)
      newHistory.push({
        objects: newObjects,
        timestamp: Date.now(),
      })
      
      return {
        objects: newObjects,
        selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      }
    })
  },

  selectObject: (id) => set({ selectedObjectId: id }),

  setObjects: (objects) => {
    set({
      objects,
      history: [{ objects, timestamp: Date.now() }],
      historyIndex: 0,
    })
  },

  undo: () => {
    const state = get()
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1
      set({
        objects: state.history[newIndex].objects,
        historyIndex: newIndex,
      })
    }
  },

  redo: () => {
    const state = get()
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1
      set({
        objects: state.history[newIndex].objects,
        historyIndex: newIndex,
      })
    }
  },

  canUndo: () => {
    const state = get()
    return state.historyIndex > 0
  },

  canRedo: () => {
    const state = get()
    return state.historyIndex < state.history.length - 1
  },

  saveState: () => {
    const state = get()
    const newHistory = state.history.slice(0, state.historyIndex + 1)
    newHistory.push({
      objects: state.objects,
      timestamp: Date.now(),
    })
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    })
  },
}))

export type { SceneObject }
