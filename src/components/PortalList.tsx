import { useState } from 'react'
import type { SavedPortal } from '../lib/types'
import { buildPortalUrl } from '../lib/portal-url'
import { deletePortal } from '../lib/storage'
import { isPro, FREE_PORTAL_LIMIT } from '../lib/license'

interface Props {
  portals: SavedPortal[]
  onEdit: (portal: SavedPortal) => void
  onRefresh: () => void
}

export default function PortalList({ portals, onEdit, onRefresh }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const proUser = isPro()

  const handleCopyLink = async (portal: SavedPortal) => {
    const url = buildPortalUrl(portal.config)
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(portal.id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      // clipboard API 不可用時，提示用戶手動複製
      window.prompt('請手動複製以下連結：', url)
    }
  }

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`確定要刪除「${name}」入口嗎？此操作無法復原。`)) return
    deletePortal(id)
    onRefresh()
  }

  if (portals.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <div className="text-3xl mb-2">🗂️</div>
        <p className="text-sm">尚未建立任何入口</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* 版本狀態列 */}
      <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs ${
        proUser ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
      }`}>
        {proUser ? (
          <>
            <span className="font-medium">Pro 版</span>
            <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-semibold">
              無限入口
            </span>
          </>
        ) : (
          <>
            <span>免費版：{portals.length} / {FREE_PORTAL_LIMIT} 個入口</span>
            <span className="font-medium">升級 Pro 以建立更多</span>
          </>
        )}
      </div>
      {portals.map((portal) => {
        const date = new Date(portal.updatedAt).toLocaleDateString('zh-TW', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        })
        return (
          <div key={portal.id} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">{portal.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {portal.config.fields.length} 個欄位 · 更新於 {date}
                </p>
                {portal.config.welcomeMessage && (
                  <p className="text-xs text-gray-500 mt-1 truncate">
                    {portal.config.welcomeMessage}
                  </p>
                )}
              </div>
            </div>

            {/* 操作按鈕 */}
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
              <button onClick={() => onEdit(portal)} className="btn-secondary text-xs py-1.5">
                編輯
              </button>
              <button
                onClick={() => handleCopyLink(portal)}
                className={`text-xs py-1.5 px-3 rounded-lg font-medium transition-colors ${
                  copiedId === portal.id
                    ? 'bg-green-100 text-green-700 border border-green-300'
                    : 'btn-secondary'
                }`}
              >
                {copiedId === portal.id ? '已複製！' : '複製連結'}
              </button>
              <a
                href={buildPortalUrl(portal.config)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs py-1.5"
              >
                預覽
              </a>
              <button
                onClick={() => handleDelete(portal.id, portal.name)}
                className="ml-auto text-xs py-1.5 px-3 rounded-lg font-medium text-red-500 hover:bg-red-50 transition-colors"
              >
                刪除
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
