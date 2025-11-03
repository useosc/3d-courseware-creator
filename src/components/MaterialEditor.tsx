import React, { useState } from 'react'
import { Upload, Image as ImageIcon, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

interface MaterialEditorProps {
  selectedObjectId: string | null
  material?: {
    color: string
    texture?: string
    metalness: number
    roughness: number
    opacity: number
  }
  onUpdateMaterial: (updates: any) => void
}

export function MaterialEditor({ selectedObjectId, material, onUpdateMaterial }: MaterialEditorProps) {
  const { user } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [texturePreview, setTexturePreview] = useState<string | null>(material?.texture || null)

  const defaultMaterial = {
    color: material?.color || '#3B82F6',
    metalness: material?.metalness || 0,
    roughness: material?.roughness || 0.5,
    opacity: material?.opacity || 1,
  }

  async function handleTextureUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setUploading(true)
    try {
      // Convert file to base64
      const reader = new FileReader()
      reader.onloadend = async () => {
        const base64Data = reader.result as string

        // Upload via Edge Function
        const { data, error } = await supabase.functions.invoke('upload-asset', {
          body: {
            fileData: base64Data,
            fileName: file.name,
            assetType: 'texture',
            name: file.name,
            isPublic: false,
          },
        })

        if (error) throw error

        const textureUrl = data.data.publicUrl
        setTexturePreview(textureUrl)
        onUpdateMaterial({ texture: textureUrl })
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error uploading texture:', error)
      alert('贴图上传失败，请重试')
    } finally {
      setUploading(false)
    }
  }

  function removeTexture() {
    setTexturePreview(null)
    onUpdateMaterial({ texture: null })
  }

  if (!selectedObjectId) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ImageIcon size={32} className="text-neutral-400" />
        </div>
        <p className="text-body text-neutral-600">选择对象以编辑材质</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 颜色 */}
      <div>
        <label className="block text-small font-medium text-neutral-800 mb-2">
          基础颜色
        </label>
        <input
          type="color"
          value={defaultMaterial.color}
          onChange={(e) => onUpdateMaterial({ color: e.target.value })}
          className="w-full h-12 rounded-md cursor-pointer border border-neutral-200"
        />
      </div>

      {/* 贴图 */}
      <div>
        <label className="block text-small font-medium text-neutral-800 mb-2">
          贴图纹理
        </label>
        
        {texturePreview ? (
          <div className="relative">
            <img
              src={texturePreview}
              alt="Texture preview"
              className="w-full h-32 object-cover rounded-md border border-neutral-200"
            />
            <button
              onClick={removeTexture}
              className="absolute top-2 right-2 p-1 bg-neutral-900/80 text-white rounded-full hover:bg-neutral-900 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <label className="block w-full h-32 border-2 border-dashed border-neutral-300 rounded-md hover:border-primary-500 transition-colors cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleTextureUpload}
              className="hidden"
              disabled={uploading}
            />
            <div className="h-full flex flex-col items-center justify-center gap-2">
              {uploading ? (
                <>
                  <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-small text-neutral-600">上传中...</p>
                </>
              ) : (
                <>
                  <Upload size={32} className="text-neutral-400" />
                  <p className="text-small text-neutral-600">点击上传贴图</p>
                  <p className="text-caption text-neutral-400">支持 JPG, PNG</p>
                </>
              )}
            </div>
          </label>
        )}
      </div>

      {/* 金属度 */}
      <div>
        <label className="block text-small font-medium text-neutral-800 mb-2">
          金属度 ({defaultMaterial.metalness.toFixed(2)})
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={defaultMaterial.metalness}
          onChange={(e) => onUpdateMaterial({ metalness: parseFloat(e.target.value) })}
          className="w-full"
        />
      </div>

      {/* 粗糙度 */}
      <div>
        <label className="block text-small font-medium text-neutral-800 mb-2">
          粗糙度 ({defaultMaterial.roughness.toFixed(2)})
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={defaultMaterial.roughness}
          onChange={(e) => onUpdateMaterial({ roughness: parseFloat(e.target.value) })}
          className="w-full"
        />
      </div>

      {/* 不透明度 */}
      <div>
        <label className="block text-small font-medium text-neutral-800 mb-2">
          不透明度 ({defaultMaterial.opacity.toFixed(2)})
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={defaultMaterial.opacity}
          onChange={(e) => onUpdateMaterial({ opacity: parseFloat(e.target.value) })}
          className="w-full"
        />
      </div>
    </div>
  )
}
