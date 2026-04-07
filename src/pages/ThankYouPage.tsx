import { useLocation, useNavigate } from 'react-router-dom'

interface Submission {
  portalName: string
  submittedAt: string
  data: Array<{
    fieldId: string
    label: string
    type: string
    value: string | boolean
  }>
}

interface LocationState {
  portalName?: string
  submission?: Submission
}

export default function ThankYouPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as LocationState | null

  const portalName = state?.portalName ?? '入口'
  const submission = state?.submission

  const handleDownloadAgain = () => {
    if (!submission) return
    const blob = new Blob([JSON.stringify(submission, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `submission-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        {/* 成功圖示 */}
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center shadow-lg">
            <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        {/* 標題 */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">感謝您！</h1>
          <p className="text-gray-600">
            您的資料已成功提交至「{portalName}」
          </p>
          <p className="text-sm text-gray-400 mt-1">
            資料備份（JSON）已自動下載至您的裝置
          </p>
        </div>

        {/* 提交摘要 */}
        {submission && (
          <div className="card p-5 text-left space-y-3">
            <h2 className="text-sm font-semibold text-gray-700">提交摘要</h2>
            <div className="space-y-2">
              {submission.data.map((item) => (
                <div key={item.fieldId} className="flex gap-3 text-sm">
                  <span className="text-gray-500 shrink-0 w-28 truncate">{item.label}</span>
                  <span className="text-gray-800 font-medium break-all">
                    {item.type === 'checkbox'
                      ? (item.value ? '已勾選' : '未勾選')
                      : (item.value?.toString() || <span className="text-gray-400 italic">（未填寫）</span>)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 pt-1 border-t border-gray-100">
              提交時間：{new Date(submission.submittedAt).toLocaleString('zh-TW')}
            </p>
          </div>
        )}

        {/* 操作按鈕 */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {submission && (
            <button onClick={handleDownloadAgain} className="btn-secondary">
              重新下載 JSON
            </button>
          )}
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            返回首頁
          </button>
        </div>

        {/* 頁尾 */}
        <p className="text-xs text-gray-400">Powered by PortalKit</p>
      </div>
    </div>
  )
}
