export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type StatusFilter = 'all' | 'active' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null; // ISO date string YYYY-MM-DD
  listId: string;
  order: number;
  createdAt: string; // ISO timestamp
}

export interface TaskList {
  id: string;
  name: string;
  color: string; // tailwind color class e.g. "bg-blue-500"
  order: number;
}

export interface Filters {
  status: StatusFilter;
  priority: Priority | 'all';
  search: string;
}

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; dot: string; badge: string }> = {
  low:    { label: 'Low',    color: 'text-slate-500',  dot: 'bg-slate-400',  badge: 'bg-slate-100 text-slate-600' },
  medium: { label: 'Medium', color: 'text-blue-600',   dot: 'bg-blue-500',   badge: 'bg-blue-100 text-blue-700' },
  high:   { label: 'High',   color: 'text-orange-600', dot: 'bg-orange-500', badge: 'bg-orange-100 text-orange-700' },
  urgent: { label: 'Urgent', color: 'text-red-600',    dot: 'bg-red-500',    badge: 'bg-red-100 text-red-700' },
};

export const LIST_COLORS = [
  { label: 'Blue',   value: 'bg-blue-500' },
  { label: 'Violet', value: 'bg-violet-500' },
  { label: 'Green',  value: 'bg-emerald-500' },
  { label: 'Orange', value: 'bg-orange-500' },
  { label: 'Pink',   value: 'bg-pink-500' },
  { label: 'Red',    value: 'bg-red-500' },
  { label: 'Teal',   value: 'bg-teal-500' },
  { label: 'Yellow', value: 'bg-yellow-500' },
];
