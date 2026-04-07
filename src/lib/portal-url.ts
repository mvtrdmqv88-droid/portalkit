import type { PortalConfig } from './types'

/**
 * 將 PortalConfig 編碼為 URL 安全的 Base64 字串
 * 使用 encodeURIComponent 確保 Unicode（中文等）正確處理
 */
export function encodePortalConfig(config: PortalConfig): string {
  try {
    const json = JSON.stringify(config)
    const encoded = btoa(encodeURIComponent(json))
    return encoded
  } catch (err) {
    throw new Error(`Failed to encode portal config: ${err}`)
  }
}

/**
 * 從 Base64 字串解碼 PortalConfig
 */
export function decodePortalConfig(encoded: string): PortalConfig | null {
  try {
    const json = decodeURIComponent(atob(encoded))
    const config = JSON.parse(json) as PortalConfig
    if (!config || !Array.isArray(config.fields) || typeof config.name !== 'string') {
      return null
    }
    return config
  } catch {
    return null
  }
}

/**
 * 產生完整的分享 URL（hash-based）
 */
export function buildPortalUrl(config: PortalConfig): string {
  const encoded = encodePortalConfig(config)
  const base = window.location.origin + window.location.pathname
  return `${base}#/portal/${encoded}`
}
