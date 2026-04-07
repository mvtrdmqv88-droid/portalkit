import type { SavedPortal, PortalConfig } from './types'

const STORAGE_KEY = 'portalkit_portals'

/** 取得所有已儲存的入口 */
export function getPortals(): SavedPortal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as SavedPortal[]
  } catch {
    return []
  }
}

/** 儲存或更新一個入口 */
export function savePortal(config: PortalConfig): void {
  const portals = getPortals()
  const now = Date.now()
  const existing = portals.findIndex((p) => p.id === config.id)

  const portal: SavedPortal = {
    id: config.id,
    name: config.name,
    config,
    createdAt: existing >= 0 ? portals[existing].createdAt : now,
    updatedAt: now,
  }

  if (existing >= 0) {
    portals[existing] = portal
  } else {
    portals.unshift(portal)
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(portals))
}

/** 刪除一個入口 */
export function deletePortal(id: string): void {
  const portals = getPortals().filter((p) => p.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(portals))
}

/** 根據 id 取得單一入口 */
export function getPortalById(id: string): SavedPortal | null {
  return getPortals().find((p) => p.id === id) ?? null
}

/** 產生唯一 id */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}
