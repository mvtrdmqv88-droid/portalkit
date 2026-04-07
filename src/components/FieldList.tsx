import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { PortalField } from '../lib/types'
import { FIELD_TYPE_LABELS } from '../lib/types'
import FieldEditor from './FieldEditor'

interface Props {
  fields: PortalField[]
  onChange: (fields: PortalField[]) => void
}

// 單一可排序欄位卡片
function SortableFieldCard({
  field,
  onUpdate,
  onDelete,
}: {
  field: PortalField
  onUpdate: (f: PortalField) => void
  onDelete: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="card overflow-hidden"
    >
      {/* 標頭列 */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        {/* 拖曳把手 */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 touch-none select-none px-1"
          aria-label="拖曳排序"
        >
          ⠿
        </button>

        {/* 類型圖示 */}
        <span className="text-xs font-bold text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
          {FIELD_TYPE_LABELS[field.type].icon}
        </span>

        {/* 標籤 */}
        <span className="flex-1 text-sm font-medium text-gray-800 truncate">
          {field.label || <span className="text-gray-400 italic">（未命名欄位）</span>}
        </span>

        {/* 必填標記 */}
        {field.required && (
          <span className="text-xs text-red-500 font-medium">必填</span>
        )}

        {/* 展開/收合 */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-gray-400 hover:text-gray-600 text-sm px-1"
        >
          {expanded ? '▲' : '▼'}
        </button>
      </div>

      {/* 展開的編輯區域 */}
      {expanded && (
        <div className="border-t border-gray-100">
          <FieldEditor field={field} onChange={onUpdate} onDelete={onDelete} />
        </div>
      )}
    </div>
  )
}

export default function FieldList({ fields, onChange }: Props) {
  const sensors = useSensors(useSensor(PointerSensor))

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = fields.findIndex((f) => f.id === active.id)
    const newIndex = fields.findIndex((f) => f.id === over.id)
    onChange(arrayMove(fields, oldIndex, newIndex))
  }

  if (fields.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <div className="text-4xl mb-2">📋</div>
        <p className="text-sm">尚未新增任何欄位</p>
        <p className="text-xs mt-1">點擊下方「新增欄位」開始建立</p>
      </div>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {fields.map((field) => (
            <SortableFieldCard
              key={field.id}
              field={field}
              onUpdate={(updated) =>
                onChange(fields.map((f) => (f.id === updated.id ? updated : f)))
              }
              onDelete={() => onChange(fields.filter((f) => f.id !== field.id))}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
