import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { supabase, Project } from '@/lib/supabase'
import { Plus, LogOut, Eye, Edit, Trash2 } from 'lucide-react'

export default function HomePage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectTitle, setNewProjectTitle] = useState('')

  useEffect(() => {
    loadProjects()
  }, [user])

  async function loadProjects() {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error loading projects:', error)
    } finally {
      setLoading(false)
    }
  }

  async function createProject() {
    if (!user || !newProjectTitle.trim()) return

    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          user_id: user.id,
          title: newProjectTitle,
          description: '新建的3D课件项目',
          is_public: false,
        })
        .select()
        .maybeSingle()

      if (error) throw error

      if (data) {
        // Create initial scene
        await supabase.from('scenes').insert({
          project_id: data.id,
          scene_data: {
            objects: [],
            lights: [
              { type: 'ambient', intensity: 0.5 },
              { type: 'directional', position: [5, 5, 5], intensity: 1 }
            ],
            camera: { position: [0, 2, 5], target: [0, 0, 0] }
          },
          version: 1
        })

        navigate(`/editor/${data.id}`)
      }
    } catch (error) {
      console.error('Error creating project:', error)
      alert('创建项目失败，请重试')
    }
  }

  async function deleteProject(id: string) {
    if (!confirm('确定要删除这个项目吗？此操作不可恢复。')) return

    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id)

      if (error) throw error
      setProjects(projects.filter(p => p.id !== id))
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('删除失败，请重试')
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* 顶部导航栏 */}
      <nav className="bg-neutral-0 border-b border-neutral-200 h-16">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg"></div>
            <h1 className="text-h3 font-bold text-neutral-900">3D课件创作平台</h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-small text-neutral-600">
              {user?.email}
            </span>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 px-4 py-2 text-small text-neutral-600 hover:text-error hover:bg-neutral-50 rounded-md transition-colors"
            >
              <LogOut size={18} />
              退出登录
            </button>
          </div>
        </div>
      </nav>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-h1 font-bold text-neutral-900 mb-2">我的项目</h2>
            <p className="text-body text-neutral-600">创建和管理你的3D课件</p>
          </div>

          <button
            onClick={() => setShowNewProject(true)}
            className="flex items-center gap-2 px-6 py-3 bg-primary-500 text-white font-medium rounded-md hover:bg-primary-600 transition-all duration-fast hover:-translate-y-0.5 shadow-md hover:shadow-lg"
          >
            <Plus size={20} />
            新建项目
          </button>
        </div>

        {/* 新建项目弹窗 */}
        {showNewProject && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowNewProject(false)}>
            <div className="bg-neutral-0 rounded-xl p-8 max-w-md w-full mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-h2 font-semibold text-neutral-900 mb-4">新建项目</h3>
              <input
                type="text"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                placeholder="输入项目名称"
                className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 mb-6"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && createProject()}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowNewProject(false)}
                  className="flex-1 h-12 border border-neutral-200 rounded-md hover:bg-neutral-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={createProject}
                  disabled={!newProjectTitle.trim()}
                  className="flex-1 h-12 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  创建
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 项目列表 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-neutral-600">加载中...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 bg-neutral-0 rounded-xl border-2 border-dashed border-neutral-200">
            <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={32} className="text-primary-500" />
            </div>
            <h3 className="text-h3 font-semibold text-neutral-900 mb-2">还没有项目</h3>
            <p className="text-body text-neutral-600 mb-6">创建你的第一个3D课件项目吧</p>
            <button
              onClick={() => setShowNewProject(true)}
              className="px-6 py-3 bg-primary-500 text-white font-medium rounded-md hover:bg-primary-600 transition-colors"
            >
              新建项目
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-neutral-0 rounded-xl overflow-hidden border border-neutral-200 hover:shadow-lg transition-all duration-normal group"
              >
                {/* 缩略图 */}
                <div className="aspect-video bg-gradient-to-br from-primary-100 to-secondary-100 relative overflow-hidden">
                  {project.thumbnail_url ? (
                    <img src={project.thumbnail_url} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-6xl text-primary-500 opacity-20">3D</div>
                    </div>
                  )}
                </div>

                {/* 项目信息 */}
                <div className="p-6">
                  <h3 className="text-h3 font-semibold text-neutral-900 mb-2 truncate">
                    {project.title}
                  </h3>
                  <p className="text-small text-neutral-600 mb-4 line-clamp-2">
                    {project.description || '暂无描述'}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/editor/${project.id}`)}
                      className="flex-1 flex items-center justify-center gap-2 h-10 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors text-small font-medium"
                    >
                      <Edit size={16} />
                      编辑
                    </button>
                    <button
                      onClick={() => navigate(`/museum/${project.id}`)}
                      className="flex-1 flex items-center justify-center gap-2 h-10 border border-neutral-200 rounded-md hover:bg-neutral-50 transition-colors text-small font-medium"
                    >
                      <Eye size={16} />
                      浏览
                    </button>
                    <button
                      onClick={() => deleteProject(project.id)}
                      className="h-10 w-10 flex items-center justify-center border border-neutral-200 rounded-md hover:bg-error/10 hover:border-error hover:text-error transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
