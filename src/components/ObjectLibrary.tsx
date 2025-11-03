import React, { useState } from 'react'
import { Box, Circle, Cylinder } from 'lucide-react'

interface DraggableObjectProps {
  type: 'box' | 'sphere' | 'cylinder'
  name: string
  icon: React.ReactNode
  onDragStart: (type: 'box' | 'sphere' | 'cylinder') => void
}

function DraggableObject({ type, name, icon, onDragStart }: DraggableObjectProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('objectType', type)
    onDragStart(type)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="flex items-center gap-3 px-4 py-3 bg-neutral-50 hover:bg-primary-50 hover:border-primary-500 border border-neutral-200 rounded-md transition-all cursor-move hover:shadow-md"
    >
      <div className="text-primary-500">{icon}</div>
      <span className="text-small font-medium">{name}</span>
    </div>
  )
}

interface ObjectLibraryProps {
  onAddObject: (type: 'box' | 'sphere' | 'cylinder') => void
}

export function ObjectLibrary({ onAddObject }: ObjectLibraryProps) {
  const [draggedType, setDraggedType] = useState<string | null>(null)

  const objects = [
    { type: 'box' as const, name: '立方体', icon: <Box size={20} /> },
    { type: 'sphere' as const, name: '球体', icon: <Circle size={20} /> },
    { type: 'cylinder' as const, name: '圆柱体', icon: <Cylinder size={20} /> },
  ]

  return (
    <div className="w-64 bg-neutral-0 border-r border-neutral-200 p-4 overflow-y-auto">
      <h3 className="text-h3 font-semibold text-neutral-900 mb-4">对象库</h3>
      <p className="text-caption text-neutral-600 mb-4">拖拽到画布添加对象</p>
      
      <div className="space-y-2">
        {objects.map((obj) => (
          <DraggableObject
            key={obj.type}
            type={obj.type}
            name={obj.name}
            icon={obj.icon}
            onDragStart={setDraggedType}
          />
        ))}
      </div>

      <div className="mt-6 p-4 bg-primary-50 rounded-md border border-primary-200">
        <p className="text-caption text-primary-900 font-medium mb-1">提示</p>
        <p className="text-caption text-primary-800">
          您也可以点击对象快速添加到场景中心
        </p>
      </div>
    </div>
  )
}
