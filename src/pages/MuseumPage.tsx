import { useState, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PointerLockControls, PerspectiveCamera } from '@react-three/drei'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { Home, Info, Settings } from 'lucide-react'
import * as THREE from 'three'

interface SceneObject {
  id: string
  type: 'box' | 'sphere' | 'cylinder'
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
}

function SceneObject3D({ obj }: { obj: SceneObject }) {
  const meshRef = useRef<THREE.Mesh>(null)

  return (
    <mesh
      ref={meshRef}
      position={obj.position}
      rotation={obj.rotation}
      scale={obj.scale}
      castShadow
      receiveShadow
    >
      {obj.type === 'box' && <boxGeometry args={[1, 1, 1]} />}
      {obj.type === 'sphere' && <sphereGeometry args={[0.5, 32, 32]} />}
      {obj.type === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
      <meshStandardMaterial color={obj.color} />
    </mesh>
  )
}

function FirstPersonCamera() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null)
  const velocity = useRef(new THREE.Vector3())
  const direction = useRef(new THREE.Vector3())

  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false
  })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.current.forward = true
          break
        case 'KeyS':
        case 'ArrowDown':
          keys.current.backward = true
          break
        case 'KeyA':
        case 'ArrowLeft':
          keys.current.left = true
          break
        case 'KeyD':
        case 'ArrowRight':
          keys.current.right = true
          break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keys.current.forward = false
          break
        case 'KeyS':
        case 'ArrowDown':
          keys.current.backward = false
          break
        case 'KeyA':
        case 'ArrowLeft':
          keys.current.left = false
          break
        case 'KeyD':
        case 'ArrowRight':
          keys.current.right = false
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useFrame((state, delta) => {
    if (!cameraRef.current) return

    const camera = cameraRef.current
    const moveSpeed = 5

    direction.current.set(0, 0, 0)

    if (keys.current.forward) direction.current.z -= 1
    if (keys.current.backward) direction.current.z += 1
    if (keys.current.left) direction.current.x -= 1
    if (keys.current.right) direction.current.x += 1

    if (direction.current.length() > 0) {
      direction.current.normalize()
      camera.getWorldDirection(velocity.current)

      const forward = new THREE.Vector3(velocity.current.x, 0, velocity.current.z).normalize()
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize()

      const movement = new THREE.Vector3()
      movement.addScaledVector(forward, -direction.current.z * moveSpeed * delta)
      movement.addScaledVector(right, direction.current.x * moveSpeed * delta)

      camera.position.add(movement)
    }
  })

  return <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 1.6, 5]} fov={75} />
}

export default function MuseumPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [objects, setObjects] = useState<SceneObject[]>([])
  const [projectTitle, setProjectTitle] = useState('加载中...')
  const [loading, setLoading] = useState(true)
  const [showInstructions, setShowInstructions] = useState(true)
  const [isLocked, setIsLocked] = useState(false)

  useEffect(() => {
    loadProject()
  }, [projectId])

  useEffect(() => {
    if (showInstructions) {
      const timer = setTimeout(() => setShowInstructions(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [showInstructions])

  async function loadProject() {
    if (!projectId) return

    try {
      // Load project info
      const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .maybeSingle()

      if (!project) {
        alert('项目不存在')
        navigate('/')
        return
      }

      setProjectTitle(project.title)

      // Increment view count
      await supabase
        .from('projects')
        .update({ view_count: (project.view_count || 0) + 1 })
        .eq('id', projectId)

      // Load latest scene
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
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-white">加载场景中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen relative bg-neutral-900">
      {/* 顶部半透明导航栏 */}
      <nav className="absolute top-0 left-0 right-0 z-10 bg-neutral-900/80 backdrop-blur-md border-b border-white/10 h-16 flex items-center px-6 justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          >
            <Home size={18} />
            返回首页
          </button>
          <div className="w-px h-8 bg-white/20"></div>
          <h1 className="text-h3 font-semibold text-white">{projectTitle}</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowInstructions(!showInstructions)}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          >
            <Info size={20} />
          </button>
          <button className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </nav>

      {/* 操作提示 */}
      {showInstructions && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-10 bg-neutral-900/90 backdrop-blur-md text-white px-6 py-4 rounded-xl border border-white/10 animate-fadeIn">
          <p className="text-body font-medium mb-2">操作说明</p>
          <ul className="text-small space-y-1 text-white/80">
            <li>点击屏幕锁定鼠标，开始漫游</li>
            <li>W/A/S/D 或 方向键 - 移动</li>
            <li>鼠标移动 - 环顾四周</li>
            <li>ESC - 退出漫游模式</li>
          </ul>
        </div>
      )}

      {/* 3D场景 */}
      <div className="w-full h-full">
        <Canvas shadows>
          <FirstPersonCamera />

          <ambientLight intensity={0.4} />
          <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
          <hemisphereLight args={['#87CEEB', '#654321', 0.6]} />

          {/* 地面网格 */}
          {/* 简化的网格地面 */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[100, 100, 10, 10]} />
            <meshBasicMaterial color="#666666" wireframe={true} transparent opacity={0.3} />
          </mesh>

          {/* 场景对象 */}
          {objects.map((obj) => (
            <SceneObject3D key={obj.id} obj={obj} />
          ))}

          {/* 添加地面平面用于阴影 */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[100, 100]} />
            <shadowMaterial opacity={0.3} />
          </mesh>

          <PointerLockControls
            onLock={() => setIsLocked(true)}
            onUnlock={() => setIsLocked(false)}
          />
        </Canvas>
      </div>

      {/* 锁定状态提示 */}
      {!isLocked && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-5">
          <div className="text-center bg-neutral-900/80 backdrop-blur-md px-8 py-6 rounded-xl border border-white/10">
            <div className="w-16 h-16 border-4 border-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 cursor-pointer pointer-events-auto">
              <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
            </div>
            <p className="text-white text-body font-medium">点击开始漫游</p>
            <p className="text-white/60 text-small mt-2">使用WASD或方向键移动</p>
          </div>
        </div>
      )}

      {/* 底部状态栏（自动隐藏） */}
      {isLocked && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10 bg-neutral-900/80 backdrop-blur-md text-white px-4 py-2 rounded-full border border-white/10 text-small">
          按 ESC 退出漫游模式
        </div>
      )}
    </div>
  )
}
