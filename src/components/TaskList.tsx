import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis, restrictToWindowEdges } from '@dnd-kit/modifiers';
import { ClipboardList, CheckCircle2 } from 'lucide-react';
import { useStore, selectFilteredTasks, selectActiveList } from '../store';
import { TaskItem } from './TaskItem';
import type { Task } from '../types';

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  if (hasFilters) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
          <ClipboardList size={28} className="text-gray-400" />
        </div>
        <p className="text-gray-600 font-medium mb-1">No matching tasks</p>
        <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center mb-4">
        <CheckCircle2 size={28} className="text-violet-400" />
      </div>
      <p className="text-gray-600 font-medium mb-1">No tasks yet</p>
      <p className="text-gray-400 text-sm">Add your first task above to get started</p>
    </div>
  );
}

export function TaskList() {
  const [activeId, setActiveId] = useState<string | null>(null);

  const tasks = useStore(selectFilteredTasks);
  const allListTasks = useStore((s) => s.tasks.filter((t) => t.listId === s.activeListId));
  const reorderTasks = useStore((s) => s.reorderTasks);
  const activeList = useStore(selectActiveList);
  const filters = useStore((s) => s.filters);

  const hasActiveFilters =
    filters.status !== 'all' || filters.priority !== 'all' || filters.search !== '';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const listId = activeList?.id;
    if (!listId) return;

    // Sort by current order to get real indices
    const sorted = allListTasks.slice().sort((a, b) => a.order - b.order);
    const fromIndex = sorted.findIndex((t) => t.id === active.id);
    const toIndex = sorted.findIndex((t) => t.id === over.id);
    if (fromIndex !== -1 && toIndex !== -1) {
      reorderTasks(listId, fromIndex, toIndex);
    }
  }

  const activeTask: Task | undefined = activeId ? tasks.find((t) => t.id === activeId) : undefined;

  const completedTasks = tasks.filter((t) => t.completed);
  const activeTasks = tasks.filter((t) => !t.completed);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin px-1 py-1">
      {tasks.length === 0 ? (
        <EmptyState hasFilters={hasActiveFilters} />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {/* Active tasks */}
              {activeTasks.map((task) => (
                <div key={task.id} className="animate-slide-in">
                  <TaskItem task={task} />
                </div>
              ))}

              {/* Completed section */}
              {completedTasks.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1 pb-2">
                    Completed · {completedTasks.length}
                  </p>
                  <div className="space-y-2">
                    {completedTasks.map((task) => (
                      <TaskItem key={task.id} task={task} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeTask && <TaskItem task={activeTask} isDragOverlay />}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
