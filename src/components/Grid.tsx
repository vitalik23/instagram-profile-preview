import {
  closestCenter,
  DndContext,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { rectSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Clapperboard, Eye, ImagePlus, Layers, Pin } from 'lucide-react'
import { useRef } from 'react'
import { useActiveProfile, useStore } from '../store'
import type { Post } from '../types'
import { Img } from './Img'

function Tile({ post, onOpen }: { post: Post; onOpen: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: post.id })
  return (
    <div
      ref={setNodeRef}
      className={`tile ${isDragging ? 'dragging' : ''}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(post.id)}
    >
      <Img
        id={post.imageId}
        className="tile-img"
        style={{
          objectPosition: `${post.posX}% ${post.posY}%`,
          transform: post.zoom !== 1 ? `scale(${post.zoom})` : undefined,
          transformOrigin: `${post.posX}% ${post.posY}%`,
        }}
      />
      {(post.pinned || post.reel || !!post.extraIds?.length) && (
        <span className="tile-badge">
          {post.pinned ? (
            <Pin size={16} fill="currentColor" />
          ) : post.extraIds?.length ? (
            <Layers size={16} />
          ) : (
            <Clapperboard size={16} />
          )}
        </span>
      )}
      {post.views && (
        <span className="tile-views">
          <Eye size={14} /> {post.views}
        </span>
      )}
    </div>
  )
}

export function Grid({ onOpen, onAdd }: { onOpen: (id: string) => void; onAdd: () => void }) {
  const p = useActiveProfile()
  const aspect = useStore((s) => s.data.aspect)
  const movePost = useStore((s) => s.movePost)
  const lastDrag = useRef(0)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }),
  )

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    lastDrag.current = Date.now()
    if (over && active.id !== over.id) movePost(String(active.id), String(over.id))
  }

  if (!p.posts.length)
    return (
      <div className="grid-empty">
        <button className="btn" onClick={onAdd}>
          <ImagePlus size={18} /> Додати фото в сітку
        </button>
        <p className="hint">Можна вибрати одразу кілька фото з галереї.</p>
      </div>
    )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={() => navigator.vibrate?.(10)}
      onDragEnd={onDragEnd}
      onDragCancel={() => (lastDrag.current = Date.now())}
    >
      <SortableContext items={p.posts.map((x) => x.id)} strategy={rectSortingStrategy}>
        <div className={`grid ${aspect === '4:5' ? 'r45' : 'r11'}`}>
          {p.posts.map((post) => (
            <Tile
              key={post.id}
              post={post}
              onOpen={(id) => {
                if (Date.now() - lastDrag.current > 250) onOpen(id)
              }}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
