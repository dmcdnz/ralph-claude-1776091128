import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, TaskList, Filters, Priority, StatusFilter } from './types';

const DEFAULT_LIST_ID = 'personal';

const DEFAULT_LISTS: TaskList[] = [
  { id: 'personal', name: 'Personal', color: 'bg-violet-500', order: 0 },
  { id: 'work',     name: 'Work',     color: 'bg-blue-500',   order: 1 },
  { id: 'shopping', name: 'Shopping', color: 'bg-emerald-500', order: 2 },
];

const DEFAULT_TASKS: Task[] = [
  {
    id: 'demo-1',
    title: 'Welcome to Todos!',
    description: 'Click the checkbox to complete this task, or click the title to edit it.',
    completed: false,
    priority: 'medium',
    dueDate: null,
    listId: 'personal',
    order: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    title: 'Try creating a new task',
    description: 'Use the input at the top to add tasks. Press Enter or click +.',
    completed: false,
    priority: 'low',
    dueDate: null,
    listId: 'personal',
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-3',
    title: 'Drag tasks to reorder them',
    description: 'Grab the handle on the left to drag tasks into a new order.',
    completed: true,
    priority: 'high',
    dueDate: null,
    listId: 'work',
    order: 0,
    createdAt: new Date().toISOString(),
  },
];

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

interface AppState {
  tasks: Task[];
  lists: TaskList[];
  activeListId: string;
  filters: Filters;

  // Task actions
  addTask: (data: { title: string; description: string; priority: Priority; dueDate: string | null }) => void;
  updateTask: (id: string, patch: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate' | 'completed'>>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  reorderTasks: (listId: string, fromIndex: number, toIndex: number) => void;

  // List actions
  addList: (name: string, color: string) => void;
  updateList: (id: string, patch: Partial<Pick<TaskList, 'name' | 'color'>>) => void;
  deleteList: (id: string) => void;
  setActiveList: (id: string) => void;

  // Filter actions
  setFilter: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS: Filters = {
  status: 'all',
  priority: 'all',
  search: '',
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      tasks: DEFAULT_TASKS,
      lists: DEFAULT_LISTS,
      activeListId: DEFAULT_LIST_ID,
      filters: DEFAULT_FILTERS,

      addTask: ({ title, description, priority, dueDate }) =>
        set((state) => {
          const listTasks = state.tasks.filter((t) => t.listId === state.activeListId);
          const maxOrder = listTasks.length > 0 ? Math.max(...listTasks.map((t) => t.order)) : -1;
          return {
            tasks: [
              ...state.tasks,
              {
                id: generateId(),
                title: title.trim(),
                description: description.trim(),
                completed: false,
                priority,
                dueDate,
                listId: state.activeListId,
                order: maxOrder + 1,
                createdAt: new Date().toISOString(),
              },
            ],
          };
        }),

      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),

      reorderTasks: (listId, fromIndex, toIndex) =>
        set((state) => {
          const others = state.tasks.filter((t) => t.listId !== listId);
          const listTasks = state.tasks
            .filter((t) => t.listId === listId)
            .sort((a, b) => a.order - b.order);

          const reordered = [...listTasks];
          const [moved] = reordered.splice(fromIndex, 1);
          reordered.splice(toIndex, 0, moved);

          const updated = reordered.map((t, i) => ({ ...t, order: i }));
          return { tasks: [...others, ...updated] };
        }),

      addList: (name, color) =>
        set((state) => {
          const maxOrder = state.lists.length > 0 ? Math.max(...state.lists.map((l) => l.order)) : -1;
          const newList: TaskList = { id: generateId(), name: name.trim(), color, order: maxOrder + 1 };
          return { lists: [...state.lists, newList], activeListId: newList.id };
        }),

      updateList: (id, patch) =>
        set((state) => ({
          lists: state.lists.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        })),

      deleteList: (id) =>
        set((state) => {
          const remaining = state.lists.filter((l) => l.id !== id);
          const newActive = state.activeListId === id ? (remaining[0]?.id ?? '') : state.activeListId;
          return {
            lists: remaining,
            tasks: state.tasks.filter((t) => t.listId !== id),
            activeListId: newActive,
          };
        }),

      setActiveList: (id) => set({ activeListId: id, filters: DEFAULT_FILTERS }),

      setFilter: (patch) =>
        set((state) => ({ filters: { ...state.filters, ...patch } })),

      resetFilters: () => set({ filters: DEFAULT_FILTERS }),
    }),
    { name: 'todos-app-v1' }
  )
);

// Derived selectors
export function selectFilteredTasks(state: AppState): Task[] {
  const { tasks, activeListId, filters } = state;

  return tasks
    .filter((t) => t.listId === activeListId)
    .filter((t) => {
      if (filters.status === 'active') return !t.completed;
      if (filters.status === 'completed') return t.completed;
      return true;
    })
    .filter((t) => {
      if (filters.priority !== 'all') return t.priority === filters.priority;
      return true;
    })
    .filter((t) => {
      if (!filters.search) return true;
      const q = filters.search.toLowerCase();
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    })
    .sort((a, b) => a.order - b.order);
}

export function selectListTaskCount(state: AppState, listId: string): { total: number; active: number } {
  const listTasks = state.tasks.filter((t) => t.listId === listId);
  return {
    total: listTasks.length,
    active: listTasks.filter((t) => !t.completed).length,
  };
}

export function selectActiveList(state: AppState): TaskList | undefined {
  return state.lists.find((l) => l.id === state.activeListId);
}

// Typed filter helpers
export function getStatusFilter(state: AppState): StatusFilter {
  return state.filters.status;
}
