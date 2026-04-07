import { useState, useCallback } from 'react'
import type { PortalConfig, PortalField, FieldType, SavedPortal } from '../lib/types'
import { generateId } from '../lib/storage'
import { getPortals, savePortal } from '../lib/storage'
import { buildPortalUrl } from '../lib/portal-url'
import { isPro, FREE_PORTAL_LIMIT } from '../lib/license'
import FieldList from '../components/FieldList'
import AddFieldMenu from '../components/AddFieldMenu'
import PortalList from '../components/PortalList'
import UpgradeModal from '../components/UpgradeModal'

const DEFAULT_CONFIG: PortalConfig = {
  id: generateId(),
  name: '',
  welcomeMessage: '',
  fields: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
}

function createField(type: FieldType): PortalField {
  const base: PortalField = {
    id: generateId(),
    type,
    label: '',
    required: false,
  }
  if (type === 'select') base.options = []
  if (type === 'checkbox') base.checkboxLabel = ''
  return base
}

type Tab = 'builder' | 'portals'

export default function BuilderPage() {
  const [tab, setTab] = useState<Tab>('builder')
  const [config, setConfig] = useState<PortalConfig>(DEFAULT_CONFIG)
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [portals, setPortals] = useState<SavedPortal[]>(() => getPortals())
  const [savedNotice, setSavedNotice] = useState(false)
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  const refreshPortals = useCallback(() => {
    setPortals(getPortals())
  }, [])

  const handleAddField = (type: FieldType) => {
    setConfig((prev) => ({
      ...prev,
      fields: [...prev.fields, createField(type)],
    }))
  }

  /** 檢查是否超過免費版限制（編輯已存在的入口不受限） */
  const checkFreeLimit = useCallback((): boolean => {
    if (isPro()) return true
    const existing = getPortals()
    // 若目前編輯的 config 已存在於 portals 中，不算新增
    const isExisting = existing.some((p) => p.id === config.id)
    if (isExisting) return true
    if (existing.length >= FREE_PORTAL_LIMIT) {
      setShowUpgradeModal(true)
      return false
    }
    return true
  }, [config.id])

  const handleSave = () => {
    if (!config.name.trim()) {
      alert('請輸入入口名稱')
      return
    }
    if (!checkFreeLimit()) return
    const updated: PortalConfig = { ...config, updatedAt: Date.now() }
    setConfig(updated)
    savePortal(updated)
    refreshPortals()
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2500)
  }

  const handleGenerate = () => {
    if (!config.name.trim()) {
      alert('請先輸入入口名稱再產生連結')
      return
    }
    if (!checkFreeLimit()) return
    const updated = { ...config, updatedAt: Date.now() }
    setConfig(updated)
    savePortal(updated)
    refreshPortals()
    const url = buildPortalUrl(updated)
    setGeneratedUrl(url)
  }

  const handleEditPortal = (portal: SavedPortal) => {
    setConfig(portal.config)
    setTab('builder')
    setGeneratedUrl(null)
  }

  const handleNewPortal = () => {
    // 檢查免費版限制：若非 Pro 且已達上限，顯示升級提示
    if (!isPro() && getPortals().length >= FREE_PORTAL_LIMIT) {
      setShowUpgradeModal(true)
      return
    }
    setConfig({ ...DEFAULT_CONFIG, id: generateId(), createdAt: Date.now(), updatedAt: Date.now() })
    setGeneratedUrl(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white">
      {/* 頂部 Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📋</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">PortalKit</h1>
              <p className="text-xs text-gray-500">Freelancer Client Onboarding Portal</p>
            </div>
          </div>
          <button onClick={handleNewPortal} className="btn-secondary text-sm">
            + 新增入口
          </button>
        </div>
      </header>

      {/* Tab 切換 */}
      <div className="max-w-3xl mx-auto px-4 mt-6">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
          <button
            onClick={() => setTab('builder')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              tab === 'builder' ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            建構器
          </button>
          <button
            onClick={() => { setTab('portals'); refreshPortals() }}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              tab === 'portals' ? 'bg-white text-brand-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            我的入口 {portals.length > 0 && <span className="ml-1 text-xs bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded-full">{portals.length}</span>}
          </button>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {tab === 'builder' ? (
          <>
            {/* 基本設定 */}
            <div className="card p-6 space-y-4">
              <h2 className="text-base font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-5 h-5 bg-brand-100 text-brand-700 rounded text-xs flex items-center justify-center font-bold">1</span>
                入口基本設定
              </h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  入口名稱 <span className="text-red-500">*</span>
                </label>
                <input
                  className="input-base"
                  placeholder="例：新客戶資料收集表"
                  value={config.name}
                  onChange={(e) => setConfig((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">歡迎訊息</label>
                <textarea
                  className="input-base min-h-[80px] resize-none"
                  placeholder="歡迎訊息，顯示在表單頂部（可選填）"
                  value={config.welcomeMessage}
                  onChange={(e) => setConfig((p) => ({ ...p, welcomeMessage: e.target.value }))}
                />
              </div>
            </div>

            {/* 欄位管理 */}
            <div className="card p-6 space-y-4">
              <h2 className="text-base font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-5 h-5 bg-brand-100 text-brand-700 rounded text-xs flex items-center justify-center font-bold">2</span>
                表單欄位
                <span className="text-xs font-normal text-gray-400 ml-1">
                  {config.fields.length > 0 && `（${config.fields.length} 個欄位，可拖曳排序）`}
                </span>
              </h2>

              <FieldList
                fields={config.fields}
                onChange={(fields) => setConfig((p) => ({ ...p, fields }))}
              />

              <button
                onClick={() => setShowAddMenu(true)}
                className="w-full py-2.5 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-brand-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
              >
                + 新增欄位
              </button>
            </div>

            {/* 操作按鈕 */}
            <div className="card p-6 space-y-4">
              <h2 className="text-base font-semibold text-gray-800 flex items-center gap-2">
                <span className="w-5 h-5 bg-brand-100 text-brand-700 rounded text-xs flex items-center justify-center font-bold">3</span>
                產生分享連結
              </h2>

              <div className="flex flex-wrap gap-3">
                <button onClick={handleSave} className="btn-secondary">
                  {savedNotice ? '已儲存！' : '儲存入口'}
                </button>
                <button onClick={handleGenerate} className="btn-primary">
                  產生分享連結
                </button>
              </div>

              {generatedUrl && (
                <div className="mt-2 space-y-2">
                  <p className="text-sm font-medium text-gray-700">分享連結：</p>
                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={generatedUrl}
                      className="input-base text-xs font-mono flex-1"
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                    />
                    <button
                      onClick={() => navigator.clipboard.writeText(generatedUrl)}
                      className="btn-secondary text-xs shrink-0"
                    >
                      複製
                    </button>
                  </div>
                  <a
                    href={generatedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-brand-600 hover:underline"
                  >
                    在新分頁開啟預覽 →
                  </a>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="card p-6">
            <h2 className="text-base font-semibold text-gray-800 mb-4">已建立的入口</h2>
            <PortalList portals={portals} onEdit={handleEditPortal} onRefresh={refreshPortals} />
          </div>
        )}
      </main>

      {showAddMenu && (
        <AddFieldMenu onAdd={handleAddField} onClose={() => setShowAddMenu(false)} />
      )}

      {/* 升級提示 Modal */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        onSuccess={() => {
          // 付款成功後關閉 modal，並繼續原本的操作流程（用戶可再次點擊）
          setShowUpgradeModal(false)
          refreshPortals()
          alert('升級成功！您現在可以建立無限客戶入口。')
        }}
      />
    </div>
  )
}
