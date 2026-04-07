import { useEffect } from 'react'
import { saveLicense } from '../lib/license'

// 讓 TypeScript 知道 window.paypal 存在
declare global {
  interface Window {
    paypal: any
  }
}

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function UpgradeModal({ isOpen, onClose, onSuccess }: Props) {
  useEffect(() => {
    if (window.paypal && isOpen) {
      // 每次開啟 modal 時清空容器，避免重複渲染按鈕
      const container = document.getElementById('paypal-button-container')
      if (container) container.innerHTML = ''

      window.paypal.Buttons({
        createOrder: (_data: any, actions: any) =>
          actions.order.create({
            purchase_units: [
              {
                amount: { value: '19.00' },
                custom_id: 'portalkit-pro',
                description: 'PortalKit Pro - 無限客戶入口',
              },
            ],
          }),
        onApprove: (_data: any, actions: any) =>
          actions.order.capture().then((details: any) => {
            // 付款成功：將 PayPal orderId 存入 localStorage
            saveLicense(details.id)
            onSuccess()
          }),
        onError: (err: any) => {
          console.error('PayPal 付款發生錯誤', err)
          alert('付款時發生錯誤，請稍後再試。')
        },
      }).render('#paypal-button-container')
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    // 半透明遮罩
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => {
        // 點擊遮罩關閉
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* 標題區 */}
        <div className="bg-gradient-to-r from-brand-600 to-brand-500 p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">🚀</span>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white text-xl leading-none"
              aria-label="關閉"
            >
              &times;
            </button>
          </div>
          <h2 className="text-xl font-bold">升級至 PortalKit Pro</h2>
          <p className="text-sm text-white/80 mt-1">
            免費版僅限 1 個客戶入口，升級後無限建立
          </p>
        </div>

        {/* 方案說明 */}
        <div className="p-6 space-y-4">
          {/* Pro 功能列表 */}
          <ul className="space-y-2 text-sm text-gray-700">
            {[
              '無限客戶入口（portal）',
              '所有表單欄位類型',
              '自訂歡迎訊息',
              '永久授權，一次付款',
            ].map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <span className="text-green-500 font-bold">✓</span>
                {feature}
              </li>
            ))}
          </ul>

          {/* 價格區塊 */}
          <div className="flex gap-3">
            <div className="flex-1 border-2 border-brand-500 rounded-xl p-3 text-center bg-brand-50">
              <div className="text-xs text-brand-600 font-medium mb-1">月訂閱</div>
              <div className="text-2xl font-bold text-brand-700">$19</div>
              <div className="text-xs text-gray-500">/ 月</div>
            </div>
            <div className="flex-1 border-2 border-gray-200 rounded-xl p-3 text-center">
              <div className="text-xs text-gray-500 font-medium mb-1">一次性買斷</div>
              <div className="text-2xl font-bold text-gray-700">$49</div>
              <div className="text-xs text-gray-500">永久授權</div>
            </div>
          </div>

          {/* PayPal 按鈕容器 */}
          <div>
            <p className="text-xs text-gray-400 text-center mb-2">
              目前以 $19/月 進行付款（可透過 PayPal 帳戶或信用卡）
            </p>
            <div id="paypal-button-container" className="min-h-[50px]" />
          </div>

          {/* 安全說明 */}
          <p className="text-xs text-gray-400 text-center">
            由 PayPal 安全處理 · 付款完成後立即升級
          </p>
        </div>
      </div>
    </div>
  )
}
