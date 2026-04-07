import { useState } from 'react'
import type { PortalField } from '../lib/types'
import { FIELD_TYPE_LABELS } from '../lib/types'

interface Props {
  field: PortalField
  onChange: (updated: PortalField) => void
  onDelete: () => void
}

export default function FieldEditor({ field, onChange, onDelete }: Props) {
  const [optionInput, setOptionInput] = useState('')

  const update = (partial: Partial<PortalField>) => {
    onChange({ ...field, ...partial })
  }

  const addOption = () => {
    const trimmed = optionInput.trim()
    if (!trimmed) return
    update({ options: [...(field.options ?? []), trimmed] })
    setOptionInput('')
  }

  const removeOption = (idx: number) => {
    update({ options: field.options?.filter((_, i) => i !== idx) })
  }

  return (
    <div className="p-4 space-y-3">
      {/* 欄位標籤 */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">欄位標籤</label>
        <input
          className="input-base"
          value={field.label}
          onChange={(e) => update({ label: e.target.value })}
          placeholder="請輸入欄位名稱"
        />
      </div>

      {/* Placeholder（不適用 checkbox / file） */}
      {field.type !== 'checkbox' && field.type !== 'file' && field.type !== 'select' && (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">提示文字（Placeholder）</label>
          <input
            className="input-base"
            value={field.placeholder ?? ''}
            onChange={(e) => update({ placeholder: e.target.value })}
            placeholder="留白則不顯示"
          />
        </div>
      )}

      {/* checkbox 標籤文字 */}
      {field.type === 'checkbox' && (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">核取方塊說明文字</label>
          <input
            className="input-base"
            value={field.checkboxLabel ?? ''}
            onChange={(e) => update({ checkboxLabel: e.target.value })}
            placeholder="例：我同意服務條款"
          />
        </div>
      )}

      {/* 檔案接受類型 */}
      {field.type === 'file' && (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">接受的檔案類型</label>
          <input
            className="input-base"
            value={field.acceptedTypes ?? ''}
            onChange={(e) => update({ acceptedTypes: e.target.value })}
            placeholder="例：.pdf,.jpg,.png 或留白"
          />
        </div>
      )}

      {/* select 選項 */}
      {field.type === 'select' && (
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">下拉選項</label>
          <div className="space-y-1 mb-2">
            {(field.options ?? []).map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="flex-1 text-sm bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  {opt}
                </span>
                <button
                  onClick={() => removeOption(idx)}
                  className="text-red-400 hover:text-red-600 text-xs"
                >
                  移除
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="input-base"
              value={optionInput}
              onChange={(e) => setOptionInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addOption()}
              placeholder="輸入選項後按 Enter 或點新增"
            />
            <button onClick={addOption} className="btn-secondary text-sm shrink-0">
              新增
            </button>
          </div>
        </div>
      )}

      {/* 必填 toggle */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
            {FIELD_TYPE_LABELS[field.type].label}
          </span>
          <label className="flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => update({ required: e.target.checked })}
              className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="text-sm text-gray-600">必填</span>
          </label>
        </div>
        <button
          onClick={onDelete}
          className="text-red-400 hover:text-red-600 text-sm transition-colors"
        >
          刪除欄位
        </button>
      </div>
    </div>
  )
}
