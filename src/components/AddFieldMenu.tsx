import { FIELD_TYPE_LABELS, type FieldType } from '../lib/types'

interface Props {
  onAdd: (type: FieldType) => void
  onClose: () => void
}

const FIELD_TYPES: FieldType[] = ['text', 'textarea', 'file', 'select', 'checkbox', 'date']

export default function AddFieldMenu({ onAdd, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="card w-80 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">新增欄位</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
            aria-label="關閉"
          >
            ×
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {FIELD_TYPES.map((type) => {
            const { label, icon } = FIELD_TYPE_LABELS[type]
            return (
              <button
                key={type}
                onClick={() => {
                  onAdd(type)
                  onClose()
                }}
                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-200 hover:border-brand-400 hover:bg-brand-50 transition-colors group"
              >
                <span className="text-2xl w-8 h-8 flex items-center justify-center text-gray-500 group-hover:text-brand-600">
                  {icon}
                </span>
                <span className="text-xs font-medium text-gray-700 group-hover:text-brand-700">
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
