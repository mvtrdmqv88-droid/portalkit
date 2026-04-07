import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import BuilderPage from './pages/BuilderPage'
import PortalPage from './pages/PortalPage'
import ThankYouPage from './pages/ThankYouPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* 主頁：表單建構器 + 入口管理 */}
        <Route path="/" element={<BuilderPage />} />
        {/* 客戶提交頁面，:config 為 Base64 encoded 表單配置 */}
        <Route path="/portal/:config" element={<PortalPage />} />
        {/* 感謝頁 */}
        <Route path="/thankyou" element={<ThankYouPage />} />
        {/* 其他路徑導回首頁 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
