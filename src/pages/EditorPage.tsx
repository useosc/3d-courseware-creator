import { useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, TransformControls, PerspectiveCamera, useTexture } from '@react-three/drei'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Save, Eye, Home, Undo, Redo, Share2, Trash2, Settings } from 'lucide-react'
import * as THREE from 'three'
import { useEditorStore, SceneObject } from '@/stores/editorStore'
import { ObjectLibrary } from '@/components/ObjectLibrary'
import { MaterialEditor } from '@/components/MaterialEditor'

function SceneObject3D({ obj, isSelected, onClick }: { obj: SceneObject; isSelected: boolean; onClick: () => void }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const texture = obj.texture ? useTexture(obj.texture) : null

  useFrame(() => {
    if (meshRef.current && isSelected) {
      const material = meshRef.current.material as THREE.MeshStandardMaterial
      material.emissive = new THREE.Color(0x3B82F6)
      material.emissiveIntensity = 0.2
    } else if (meshRef.current) {
      const material = meshRef.current.material as THREE.MeshStandardMaterial
      material.emissive = new THREE.Color(0x000000)
    }
  })

  return (
    <mesh
      ref={meshRef}
      position={obj.position}
      rotation={obj.rotation}
      scale={obj.scale}
      onClick={onClick}
    >
      {obj.type === 'box' && <boxGeometry args={[1, 1, 1]} />}
      {obj.type === 'sphere' && <sphereGeometry args={[0.5, 32, 32]} />}
      {obj.type === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
      <meshStandardMaterial
        color={obj.color}
        map={texture}
        metalness={obj.material?.metalness || 0}
        roughness={obj.material?.roughness || 0.5}
        transparent={obj.material?.opacity !== undefined && obj.material.opacity < 1}
        opacity={obj.material?.opacity || 1}
      />
    </mesh>
  )
}

export default function EditorPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const {
    objects,
    selectedObjectId,
    addObject,
    updateObject,
    deleteObject,
    selectObject,
    setObjects,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useEditorStore()

  const [projectTitle, setProjectTitle] = useState('未命名项目')
  const [saving, setSaving] = useState(false)
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [isPublic, setIsPublic] = useState(false)
  const [shareUrl, setShareUrl] = useState('')
  const [activeTab, setActiveTab] = useState<'transform' | 'material'>('transform')

  const canvasRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadProject()
  }, [projectId])

  // 快捷键支持
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Ctrl/Cmd + Z: 撤销
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        if (canUndo()) undo()
      }
      // Ctrl/Cmd + Shift + Z 或 Ctrl/Cmd + Y: 重做
      if ((e.ctrlKey || e.metaKey) && (e.shiftKey && e.key === 'z' || e.key === 'y')) {
        e.preventDefault()
        if (canRedo()) redo()
      }
      // Delete/Backspace: 删除选中对象
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjectId) {
        e.preventDefault()
        deleteObject(selectedObjectId)
      }
      // Ctrl/Cmd + S: 保存
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        saveScene()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedObjectId, canUndo, canRedo])

  async function loadProject() {
    if (!projectId || !user) return

    try {
      const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .eq('user_id', user.id)
        .maybeSingle()

      if (!project) {
        alert('项目不存在或无权访问')
        navigate('/')
        return
      }

      setProjectTitle(project.title)
      setIsPublic(project.is_public)

      const { data: scene } = await supabase
        .from('scenes')
        .select('*')
        .eq('project_id', projectId)
        .order('version', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (scene && scene.scene_data.objects) {
        setObjects(scene.scene_data.objects)
      }
    } catch (error) {
      console.error('Error loading project:', error)
    }
  }

  async function saveScene() {
    if (!projectId || !user) return

    setSaving(true)
    try {
      const sceneData = {
        objects,
        lights: [
          { type: 'ambient', intensity: 0.5 },
          { type: 'directional', position: [5, 5, 5], intensity: 1 }
        ],
        camera: { position: [0, 2, 5], target: [0, 0, 0] }
      }

      await supabase.functions.invoke('save-scene', {
        body: {
          projectId,
          sceneData,
          title: projectTitle
        }
      })

      alert('保存成功！')
    } catch (error) {
      console.error('Error saving scene:', error)
      alert('保存失败，请重试')
    } finally {
      setSaving(false)
    }
  }

  async function togglePublic() {
    if (!projectId) return

    try {
      const newIsPublic = !isPublic
      await supabase
        .from('projects')
        .update({ is_public: newIsPublic })
        .eq('id', projectId)

      setIsPublic(newIsPublic)
      
      if (newIsPublic) {
        const url = `${window.location.origin}/museum/${projectId}`
        setShareUrl(url)
        setShowShareDialog(true)
      }
    } catch (error) {
      console.error('Error updating project:', error)
      alert('操作失败，请重试')
    }
  }

  function handleAddObject(type: 'box' | 'sphere' | 'cylinder') {
    const newObject: SceneObject = {
      id: Date.now().toString(),
      type,
      position: [0, 0.5, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#3B82F6',
      material: {
        metalness: 0,
        roughness: 0.5,
        opacity: 1,
      }
    }
    addObject(newObject)
  }

  function handleCanvasDrop(e: React.DragEvent) {
    e.preventDefault()
    const objectType = e.dataTransfer.getData('objectType') as 'box' | 'sphere' | 'cylinder'
    if (objectType) {
      handleAddObject(objectType)
    }
  }

  function handleCanvasDragOver(e: React.DragEvent) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const selectedObject = objects.find(obj => obj.id === selectedObjectId)

  return (
    <div className="h-screen flex flex-col bg-neutral-50">
      {/* 顶部导航栏 */}
      <nav className="bg-neutral-0 border-b border-neutral-200 h-16 flex items-center px-6 justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 text-small text-neutral-600 hover:bg-neutral-50 rounded-md transition-colors"
          >
            <Home size={18} />
            返回首页
          </button>
          <div className="w-px h-8 bg-neutral-200"></div>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="text-h3 font-semibold text-neutral-900 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-primary-500 rounded px-2"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={undo}
            disabled={!canUndo()}
            className="p-2 text-neutral-600 hover:bg-neutral-50 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="撤销 (Ctrl+Z)"
          >
            <Undo size={20} />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo()}
            className="p-2 text-neutral-600 hover:bg-neutral-50 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="重做 (Ctrl+Shift+Z)"
          >
            <Redo size={20} />
          </button>
          <div className="w-px h-8 bg-neutral-200"></div>
          <button
            onClick={togglePublic}
            className="flex items-center gap-2 px-4 py-2 border border-neutral-200 rounded-md hover:bg-neutral-50 transition-colors text-small font-medium"
          >
            <Share2 size={18} />
            {isPublic ? '已公开' : '设为公开'}
          </button>
          <button
            onClick={() => navigate(`/museum/${projectId}`)}
            className="flex items-center gap-2 px-4 py-2 border border-neutral-200 rounded-md hover:bg-neutral-50 transition-colors text-small font-medium"
          >
            <Eye size={18} />
            预览
          </button>
          <button
            onClick={saveScene}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors text-small font-medium disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save size={18} />
            )}
            保存
          </button>
        </div>
      </nav>

      {/* 主编辑区域 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧对象库 */}
        <ObjectLibrary onAddObject={handleAddObject} />

        {/* 中央3D画布 */}
        <div
          ref={canvasRef}
          className="flex-1 bg-neutral-100 relative"
          onDrop={handleCanvasDrop}
          onDragOver={handleCanvasDragOver}
        >
          <Canvas shadows camera={{ position: [5, 5, 5], fov: 50 }}>
            <PerspectiveCamera makeDefault position={[5, 5, 5]} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 5, 5]} intensity={1} castShadow />

            {/* 简化的网格地面 */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
              <planeGeometry args={[100, 100, 10, 10]} />
              <meshBasicMaterial color="#9CA3AF" wireframe={true} transparent opacity={0.3} />
            </mesh>

            {objects.map((obj) => (
              <SceneObject3D
                key={obj.id}
                obj={obj}
                isSelected={obj.id === selectedObjectId}
                onClick={() => selectObject(obj.id)}
              />
            ))}

            {selectedObjectId && selectedObject && (
              <TransformControls
                object={objects.find(obj => obj.id === selectedObjectId) as any}
                mode="translate"
                onObjectChange={(e: any) => {
                  if (e?.target?.object) {
                    const obj = e.target.object
                    updateObject(selectedObjectId, {
                      position: [obj.position.x, obj.position.y, obj.position.z],
                      rotation: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
                      scale: [obj.scale.x, obj.scale.y, obj.scale.z],
                    })
                  }
                }}
              />
            )}

            <OrbitControls makeDefault />
          </Canvas>

          {objects.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center bg-neutral-0/90 backdrop-blur-sm px-8 py-6 rounded-xl shadow-lg">
                <Settings size={48} className="text-neutral-400 mx-auto mb-4" />
                <p className="text-body text-neutral-900 font-medium mb-2">开始创作3D课件</p>
                <p className="text-small text-neutral-600">从左侧拖拽对象到画布中</p>
              </div>
            </div>
          )}
        </div>

        {/* 右侧属性面板 */}
        <div className="w-80 bg-neutral-0 border-l border-neutral-200 overflow-y-auto">
          {selectedObject ? (
            <div className="p-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-h3 font-semibold text-neutral-900">属性编辑</h3>
                <button
                  onClick={() => deleteObject(selectedObjectId!)}
                  className="p-2 text-error hover:bg-error/10 rounded-md transition-colors"
                  title="删除 (Delete)"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* 标签页 */}
              <div className="flex gap-2 mb-6 border-b border-neutral-200">
                <button
                  onClick={() => setActiveTab('transform')}
                  className={`px-4 py-2 text-small font-medium transition-colors ${
                    activeTab === 'transform'
                      ? 'text-primary-500 border-b-2 border-primary-500'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  变换
                </button>
                <button
                  onClick={() => setActiveTab('material')}
                  className={`px-4 py-2 text-small font-medium transition-colors ${
                    activeTab === 'material'
                      ? 'text-primary-500 border-b-2 border-primary-500'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  材质
                </button>
              </div>

              {activeTab === 'transform' ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-small font-medium text-neutral-800 mb-2">
                      位置 (X, Y, Z)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['x', 'y', 'z'].map((axis, idx) => (
                        <input
                          key={axis}
                          type="number"
                          value={selectedObject.position[idx].toFixed(2)}
                          onChange={(e) => {
                            const newPos = [...selectedObject.position] as [number, number, number]
                            newPos[idx] = parseFloat(e.target.value) || 0
                            updateObject(selectedObjectId!, { position: newPos })
                          }}
                          step="0.1"
                          className="w-full h-10 px-2 bg-neutral-50 border border-neutral-200 rounded-md text-small text-center"
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-small font-medium text-neutral-800 mb-2">
                      缩放 (X, Y, Z)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['x', 'y', 'z'].map((axis, idx) => (
                        <input
                          key={axis}
                          type="number"
                          value={selectedObject.scale[idx].toFixed(2)}
                          onChange={(e) => {
                            const newScale = [...selectedObject.scale] as [number, number, number]
                            newScale[idx] = parseFloat(e.target.value) || 1
                            updateObject(selectedObjectId!, { scale: newScale })
                          }}
                          step="0.1"
                          min="0.1"
                          className="w-full h-10 px-2 bg-neutral-50 border border-neutral-200 rounded-md text-small text-center"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <MaterialEditor
                  selectedObjectId={selectedObjectId}
                  material={{
                    color: selectedObject.color,
                    texture: selectedObject.texture,
                    metalness: selectedObject.material?.metalness || 0,
                    roughness: selectedObject.material?.roughness || 0.5,
                    opacity: selectedObject.material?.opacity || 1,
                  }}
                  onUpdateMaterial={(updates) => updateObject(selectedObjectId!, updates)}
                />
              )}
            </div>
          ) : (
            <div className="p-4 text-center py-12">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Settings size={32} className="text-neutral-400" />
              </div>
              <p className="text-body text-neutral-600">选择一个对象查看属性</p>
            </div>
          )}
        </div>
      </div>

      {/* 分享对话框 */}
      {showShareDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowShareDialog(false)}>
          <div className="bg-neutral-0 rounded-xl p-8 max-w-md w-full mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-h2 font-semibold text-neutral-900 mb-4">分享项目</h3>
            <p className="text-body text-neutral-600 mb-4">项目已设为公开，任何人都可以通过以下链接浏览：</p>
            
            <div className="bg-neutral-50 border border-neutral-200 rounded-md p-4 mb-6">
              <p className="text-small text-neutral-800 break-all">{shareUrl}</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl)
                  alert('链接已复制到剪贴板')
                }}
                className="flex-1 h-12 border border-neutral-200 rounded-md hover:bg-neutral-50 transition-colors font-medium"
              >
                复制链接
              </button>
              <button
                onClick={() => setShowShareDialog(false)}
                className="flex-1 h-12 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors font-medium"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
