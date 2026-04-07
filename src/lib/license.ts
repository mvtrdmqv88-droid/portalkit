const LICENSE_KEY = 'portalkit_license'

/** 免費版最多允許的入口數量 */
export const FREE_PORTAL_LIMIT = 1

/** 取得已儲存的 license（PayPal orderId） */
export function getLicense(): string | null {
  try {
    return localStorage.getItem(LICENSE_KEY)
  } catch {
    return null
  }
}

/** 判斷是否為 Pro 用戶 */
export function isPro(): boolean {
  return !!getLicense()
}

/** 儲存 Pro license（PayPal orderId） */
export function saveLicense(orderId: string): void {
  try {
    localStorage.setItem(LICENSE_KEY, orderId)
  } catch {
    console.error('無法儲存 license')
  }
}

/** 清除 license（測試用） */
export function clearLicense(): void {
  try {
    localStorage.removeItem(LICENSE_KEY)
  } catch {
    // 忽略
  }
}
