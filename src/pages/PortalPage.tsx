import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { decodePortalConfig } from '../lib/portal-url'
import type { PortalField } from '../lib/types'
import FieldPreview from '../components/FieldPreview'

type FieldValue = string | boolean

export default function PortalPage() {
  const { config: encodedConfig } = useParams<{ config: string }>()
  const navigate = useNavigate()

  // 解碼表單配置
  const portalConfig = useMemo(() => {
    if (!encodedConfig) return null
    return decodePortalConfig(encodedConfig)
  }, [encodedConfig])

  // 表單狀態：欄位 id -> 值
  const [values, setValues] = useState<Record<string, FieldValue>>(() => {
    if (!portalConfig) return {}
    const init: Record<string, FieldValue> = {}
    portalConfig.fields.forEach((f: PortalField) => {
      init[f.id] = f.type === 'checkbox' ? false : ''
    })
    return init
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!portalConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">連結無效或已過期</h1>
          <p className="text-gray-500 text-sm">請向您的服務提供者索取新的連結。</p>
        </div>
      </div>
    )
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    portalConfig.fields.forEach((field: PortalField) => {
      if (!field.required) return
      const val = values[field.id]
      if (field.type === 'checkbox' && !val) {
        newErrors[field.id] = '此欄位為必填'
      } else if (field.type !== 'checkbox' && (!val || (val as string).trim() === '')) {
        newErrors[field.id] = '此欄位為必填'
      }
    })
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setIsSubmitting(true)

    // 模擬送出：產生 JSON 並下載（示範功能）
    const submission = {
      portalName: portalConfig.name,
      submittedAt: new Date().toISOString(),
      data: portalConfig.fields.map((field: PortalField) => ({
        fieldId: field.id,
        label: field.label,
        type: field.type,
        value: values[field.id],
      })),
    }

    // 觸發 JSON 下載
    const blob = new Blob([JSON.stringify(submission, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `submission-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)

    // 跳轉到感謝頁
    setTimeout(() => {
      navigate('/thankyou', {
        state: {
          portalName: portalConfig.name,
          submission,
        },
      })
    }, 300)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white py-10 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        {/* 頂部標題區 */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-brand-100 rounded-full mb-2">
            <span className="text-2xl">📋</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{portalConfig.name}</h1>
          {portalConfig.welcomeMessage && (
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
              {portalConfig.welcomeMessage}
            </p>
          )}
        </div>

        {/* 表單 */}
        <div className="card p-6 shadow-md">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {portalConfig.fields.map((field: PortalField) => (
              <div key={field.id}>
                <FieldPreview
                  field={field}
                  value={values[field.id] ?? (field.type === 'checkbox' ? false : '')}
                  onChange={(val) => {
                    setValues((prev) => ({ ...prev, [field.id]: val as FieldValue }))
                    if (errors[field.id]) {
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next[field.id]
                        return next
                      })
                    }
                  }}
                />
                {errors[field.id] && (
                  <p className="mt-1 text-xs text-red-500">{errors[field.id]}</p>
                )}
              </div>
            ))}

            {portalConfig.fields.length === 0 && (
              <p className="text-center text-gray-400 py-8">此入口尚未設定任何欄位。</p>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full justify-center py-3"
              >
                {isSubmitting ? '送出中...' : '提交資料'}
              </button>
              <p className="text-center text-xs text-gray-400 mt-2">
                提交後將自動下載資料備份（JSON）
              </p>
            </div>
          </form>
        </div>

        {/* 頁尾 */}
        <p className="text-center text-xs text-gray-400">
          Powered by PortalKit
        </p>
      </div>
    </div>
  )
}
