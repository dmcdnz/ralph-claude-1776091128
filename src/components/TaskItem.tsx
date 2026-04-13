import { useState, useRef, useEffect } from 'react';
import { Trash2, GripVertical, Calendar, ChevronDown, X } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useStore } from '../store';
import type { Task, Priority } from '../types';
import { PRIORITY_CONFIG } from '../types';

const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = date.getTime() - today.getTime();
  const days = Math.round(diff / 86400000);

  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  if (days < 0) return `${Math.abs(days)}d ago`;
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(dateStr: string): boolean {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

interface TaskItemProps {
  task: Task;
  isDragOverlay?: boolean;
}

export function TaskItem({ task, isDragOverlay = false }: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description);
  const [editPriority, setEditPriority] = useState<Priority>(task.priority);
  const [editDueDate, setEditDueDate] = useState(task.dueDate ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  const toggleTask = useStore((s) => s.toggleTask);
  const updateTask = useStore((s) => s.updateTask);
  const deleteTask = useStore((s) => s.deleteTask);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled: editing });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (editing && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [editing]);

  function openEdit() {
    setEditTitle(task.title);
    setEditDesc(task.description);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate ?? '');
    setEditing(true);
  }

  function saveEdit() {
    if (editTitle.trim()) {
      updateTask(task.id, {
        title: editTitle.trim(),
        description: editDesc.trim(),
        priority: editPriority,
        dueDate: editDueDate || null,
      });
    }
    setEditing(false);
  }

  function cancelEdit() {
    setEditTitle(task.title);
    setEditing(false);
  }

  function handleTitleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(); }
    if (e.key === 'Escape') cancelEdit();
  }

  function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    if (confirmDelete) {
      deleteTask(task.id);
    } else {
      setConfirmDelete(true);
    }
  }

  function handleToggle(e: React.MouseEvent) {
    e.stopPropagation();
    toggleTask(task.id);
  }

  const cfg = PRIORITY_CONFIG[task.priority];
  const overdue = task.dueDate && !task.completed && isOverdue(task.dueDate);

  const baseClasses = `group relative bg-white rounded-xl border transition-all duration-200
    ${isDragging ? 'opacity-40 shadow-lg scale-[1.02]' : ''}
    ${isDragOverlay ? 'shadow-xl rotate-1 opacity-95' : 'hover:shadow-md'}
    ${task.completed ? 'border-gray-100' : 'border-gray-200 hover:border-gray-300'}
    ${confirmDelete ? 'border-red-200 bg-red-50' : ''}
  `;

  return (
    <div ref={setNodeRef} style={style} className={baseClasses} onMouseLeave={() => setConfirmDelete(false)}>
      <div className="flex items-start gap-2 px-3 py-3">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 p-0.5 rounded text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 touch-none"
          tabIndex={-1}
          aria-label="Drag to reorder"
        >
          <GripVertical size={14} />
        </button>

        {/* Checkbox */}
        <button
          onClick={handleToggle}
          aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
          className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all
            ${task.completed
              ? 'bg-violet-500 border-violet-500 text-white'
              : `border-gray-300 hover:border-violet-400 hover:bg-violet-50 ${cfg.dot.replace('bg-', 'hover:border-')}`
            }`}
        >
          {task.completed && (
            <svg viewBox="0 0 12 10" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1,5 4,8 11,1" />
            </svg>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="space-y-2">
              <input
                ref={titleInputRef}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={handleTitleKeyDown}
                className="w-full text-sm font-medium text-gray-800 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Description"
                rows={2}
                className="w-full text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 resize-none focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as Priority)}
                    className={`appearance-none text-xs font-medium pl-2 pr-6 py-1 rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-400 ${PRIORITY_CONFIG[editPriority].badge}`}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
                    ))}
                  </select>
                  <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                </div>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="text-xs bg-gray-50 border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-violet-400 text-gray-700"
                />
              </div>
              <div className="flex gap-1 justify-end">
                <button onClick={cancelEdit} className="text-xs px-2 py-1 rounded text-gray-400 hover:bg-gray-100">Cancel</button>
                <button
                  onClick={saveEdit}
                  disabled={!editTitle.trim()}
                  className="text-xs px-3 py-1 rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <>
              <p
                role="button"
                tabIndex={0}
                onClick={openEdit}
                onKeyDown={(e) => e.key === 'Enter' && openEdit()}
                className={`text-sm font-medium leading-snug cursor-text select-text
                  ${task.completed ? 'line-through text-gray-400' : 'text-gray-800 hover:text-violet-700'}`}
              >
                {task.title}
              </p>
              {task.description && (
                <p className={`text-xs mt-0.5 leading-relaxed ${task.completed ? 'text-gray-300' : 'text-gray-500'}`}>
                  {task.description}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                {/* Priority badge */}
                <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${cfg.badge}`}>
                  {cfg.label}
                </span>
                {/* Due date */}
                {task.dueDate && (
                  <span className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                    <Calendar size={10} />
                    {formatDate(task.dueDate)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        {!editing && (
          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            {confirmDelete ? (
              <div className="flex items-center gap-1">
                <span className="text-xs text-red-500 font-medium">Delete?</span>
                <button onClick={handleDelete} className="p-1 rounded hover:bg-red-100 text-red-600" title="Confirm">
                  <svg viewBox="0 0 12 10" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="1,5 4,8 11,1" />
                  </svg>
                </button>
                <button onClick={(e) => { e.stopPropagation(); setConfirmDelete(false); }} className="p-1 rounded hover:bg-gray-100 text-gray-400">
                  <X size={12} />
                </button>
              </div>
            ) : (
              <button
                onClick={handleDelete}
                className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300 transition-colors"
                title="Delete task"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
