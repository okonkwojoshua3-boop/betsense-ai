'use client'

import { useCallback, useState } from 'react'
import { Upload, Image as ImageIcon, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface DropZoneProps {
  onFile: (file: File) => void
  disabled?: boolean
}

export function DropZone({ onFile, disabled }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    setFileName(file.name)
    const url = URL.createObjectURL(file)
    setPreview(url)
    onFile(file)
  }, [onFile])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const onInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  const clearFile = useCallback(() => {
    setPreview(null)
    setFileName(null)
  }, [])

  return (
    <div className="relative">
      {preview ? (
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#111118]">
          <img src={preview} alt="Betting slip preview" className="w-full max-h-64 object-contain" />
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between">
            <span className="text-xs text-white/60 truncate">{fileName}</span>
            <button
              onClick={clearFile}
              className="p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              aria-label="Remove image"
            >
              <X size={14} className="text-white" />
            </button>
          </div>
        </div>
      ) : (
        <label
          className={cn(
            'flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200',
            isDragging
              ? 'border-[#7c3aed] bg-[#7c3aed]/5'
              : 'border-white/10 bg-[#111118] hover:border-white/20 hover:bg-[#1a1a24]',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
        >
          <div className="w-12 h-12 rounded-full bg-[#7c3aed]/15 flex items-center justify-center">
            <Upload size={20} className="text-[#a78bfa]" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-white/80">Drop your betting slip here</p>
            <p className="text-xs text-white/40 mt-1">or click to browse · JPEG, PNG, WebP · max 6MB</p>
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={onInputChange}
            disabled={disabled}
          />
        </label>
      )}
    </div>
  )
}
