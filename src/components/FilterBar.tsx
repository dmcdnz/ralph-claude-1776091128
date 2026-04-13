import { Search, X, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../store';
import type { Priority, StatusFilter } from '../types';
import { PRIORITY_CONFIG } from '../types';

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: 'all',       label: 'All' },
  { value: 'active',    label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITIES: { value: Priority | 'all'; label: string }[] = [
  { value: 'all',    label: 'Any priority' },
  { value: 'urgent', label: PRIORITY_CONFIG.urgent.label },
  { value: 'high',   label: PRIORITY_CONFIG.high.label },
  { value: 'medium', label: PRIORITY_CONFIG.medium.label },
  { value: 'low',    label: PRIORITY_CONFIG.low.label },
];

export function FilterBar() {
  const filters = useStore((s) => s.filters);
  const setFilter = useStore((s) => s.setFilter);
  const resetFilters = useStore((s) => s.resetFilters);

  const hasActiveFilters =
    filters.status !== 'all' || filters.priority !== 'all' || filters.search !== '';

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      {/* Search */}
      <div className="relative flex-1 min-w-0">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          value={filters.search}
          onChange={(e) => setFilter({ search: e.target.value })}
          placeholder="Search tasks…"
          className="w-full pl-8 pr-8 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder-gray-400 text-gray-700"
        />
        {filters.search && (
          <button
            onClick={() => setFilter({ search: '' })}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Status tabs */}
      <div className="flex items-center bg-gray-100 rounded-lg p-0.5 gap-0.5 flex-shrink-0">
        {STATUSES.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter({ status: value })}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all
              ${filters.status === value
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Priority filter */}
      <div className="relative flex-shrink-0">
        <SlidersHorizontal size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <select
          value={filters.priority}
          onChange={(e) => setFilter({ priority: e.target.value as Priority | 'all' })}
          className={`appearance-none text-xs font-medium pl-7 pr-7 py-2 rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-400
            ${filters.priority !== 'all'
              ? 'bg-violet-50 border-violet-200 text-violet-700'
              : 'bg-white border-gray-200 text-gray-600'
            }`}
        >
          {PRIORITIES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <svg viewBox="0 0 10 6" width="10" height="6" className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 fill-current">
          <path d="M0 0l5 6 5-6z" />
        </svg>
      </div>

      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 flex-shrink-0 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X size={12} />
          Clear
        </button>
      )}
    </div>
  );
}
