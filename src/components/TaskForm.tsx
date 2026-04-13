import { useState, useRef } from 'react';
import { Plus, ChevronDown } from 'lucide-react';
import { useStore } from '../store';
import type { Priority } from '../types';
import { PRIORITY_CONFIG } from '../types';

const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];

export function TaskForm() {
  const [title, setTitle] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  const addTask = useStore((s) => s.addTask);

  function submit() {
    if (!title.trim()) return;
    addTask({ title, description, priority, dueDate: dueDate || null });
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setExpanded(false);
    titleRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
    if (e.key === 'Escape') {
      setExpanded(false);
    }
  }

  const cfg = PRIORITY_CONFIG[priority];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Main input row */}
      <div className="flex items-center gap-2 px-4 py-3">
        <button
          onClick={submit}
          disabled={!title.trim()}
          className="w-7 h-7 rounded-full border-2 border-gray-300 flex items-center justify-center flex-shrink-0
            hover:border-violet-400 hover:bg-violet-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          title="Add task (Enter)"
        >
          <Plus size={14} className="text-gray-400" />
        </button>

        <input
          ref={titleRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setExpanded(true)}
          placeholder="Add a task… (Enter to save)"
          className="flex-1 text-sm text-gray-800 placeholder-gray-400 bg-transparent focus:outline-none"
        />

        {/* Priority quick-pick */}
        <div className="relative flex-shrink-0">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className={`appearance-none text-xs font-medium px-2 py-1 rounded-full pr-5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-400 ${cfg.badge}`}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
            ))}
          </select>
          <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-60" />
        </div>

        <button
          onClick={() => setExpanded((v) => !v)}
          className={`p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all ${expanded ? 'rotate-180' : ''}`}
          title="Expand"
        >
          <ChevronDown size={14} />
        </button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-100 pt-3 animate-slide-in">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
            className="w-full text-sm text-gray-700 placeholder-gray-400 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-violet-400 mb-3"
          />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-gray-500">
              <span>Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="text-xs bg-gray-50 border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-violet-400 text-gray-700"
              />
            </label>
            <div className="flex-1" />
            <button
              onClick={() => setExpanded(false)}
              className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1 rounded hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              onClick={submit}
              disabled={!title.trim()}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Add task
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
