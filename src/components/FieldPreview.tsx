import type { PortalField } from '../lib/types'

interface Props {
  field: PortalField
  value: string | boolean | string[]
  onChange: (val: string | boolean | string[]) => void
}

export default function FieldPreview({ field, value, onChange }: Props) {
  const labelEl = (
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {field.label}
      {field.required && <span className="text-red-500 ml-1">*</span>}
    </label>
  )

  switch (field.type) {
    case 'text':
      return (
        <div>
          {labelEl}
          <input
            type="text"
            className="input-base"
            placeholder={field.placeholder}
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )

    case 'textarea':
      return (
        <div>
          {labelEl}
          <textarea
            className="input-base min-h-[100px] resize-y"
            placeholder={field.placeholder}
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )

    case 'date':
      return (
        <div>
          {labelEl}
          <input
            type="date"
            className="input-base"
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )

    case 'select':
      return (
        <div>
          {labelEl}
          <select
            className="input-base"
            value={value as string}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">-- 請選擇 --</option>
            {(field.options ?? []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )

    case 'checkbox':
      return (
        <div className="flex items-start gap-2">
          <input
            type="checkbox"
            id={`field-${field.id}`}
            checked={value as boolean}
            onChange={(e) => onChange(e.target.checked)}
            className="mt-0.5 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
          />
          <label htmlFor={`field-${field.id}`} className="text-sm text-gray-700 cursor-pointer">
            <span className="font-medium">{field.label}</span>
            {field.checkboxLabel && (
              <span className="ml-1 text-gray-500">{field.checkboxLabel}</span>
            )}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        </div>
      )

    case 'file':
      return (
        <div>
          {labelEl}
          <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-brand-400 hover:bg-brand-50 transition-colors">
            <span className="text-3xl text-gray-300">↑</span>
            <span className="text-sm text-gray-500 mt-1">點擊選擇檔案</span>
            {field.acceptedTypes && (
              <span className="text-xs text-gray-400 mt-0.5">{field.acceptedTypes}</span>
            )}
            <input
              type="file"
              className="hidden"
              accept={field.acceptedTypes}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onChange(file.name)
              }}
            />
          </label>
          {value && (
            <p className="text-xs text-brand-600 mt-1">已選擇：{value as string}</p>
          )}
        </div>
      )

    default:
      return null
  }
}
