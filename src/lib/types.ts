// 欄位類型
export type FieldType =
  | 'text'
  | 'textarea'
  | 'file'
  | 'select'
  | 'checkbox'
  | 'date'

// 單一欄位定義
export interface PortalField {
  id: string
  type: FieldType
  label: string
  placeholder?: string
  required: boolean
  // select 用
  options?: string[]
  // checkbox 用
  checkboxLabel?: string
  // file 用
  acceptedTypes?: string
}

// 整個入口配置
export interface PortalConfig {
  id: string
  name: string
  welcomeMessage: string
  fields: PortalField[]
  createdAt: number
  updatedAt: number
}

// LocalStorage 儲存格式
export interface SavedPortal {
  id: string
  name: string
  config: PortalConfig
  createdAt: number
  updatedAt: number
}

// 欄位類型的顯示名稱與圖示
export const FIELD_TYPE_LABELS: Record<FieldType, { label: string; icon: string }> = {
  text: { label: '文字輸入', icon: 'T' },
  textarea: { label: '多行文字', icon: '¶' },
  file: { label: '檔案上傳', icon: '↑' },
  select: { label: '下拉選擇', icon: '▾' },
  checkbox: { label: '核取方塊', icon: '✓' },
  date: { label: '日期', icon: '📅' },
}
