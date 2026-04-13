import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TaskForm } from './components/TaskForm';
import { FilterBar } from './components/FilterBar';
import { TaskList } from './components/TaskList';
import { useStore, selectActiveList } from './store';

function MobileHeader({ onMenuToggle }: { onMenuToggle: () => void }) {
  const activeList = useStore(selectActiveList);
  return (
    <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white sm:hidden">
      <button
        onClick={onMenuToggle}
        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
        aria-label="Toggle menu"
      >
        <Menu size={20} />
      </button>
      <div className="flex items-center gap-2">
        {activeList && <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${activeList.color}`} />}
        <span className="font-semibold text-gray-800 text-sm">{activeList?.name ?? 'Tasks'}</span>
      </div>
    </header>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const activeList = useStore(selectActiveList);
  const taskCount = useStore((s) => s.tasks.filter((t) => t.listId === s.activeListId && !t.completed).length);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 sm:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop: static, mobile: overlay */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 transition-transform duration-200 sm:relative sm:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full relative">
          <Sidebar />
          {/* Mobile close button */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-gray-200 text-gray-400 sm:hidden"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <MobileHeader onMenuToggle={() => setSidebarOpen((v) => !v)} />

        {/* Content area */}
        <main className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-hidden flex flex-col max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 gap-4">
            {/* Page header */}
            <div className="hidden sm:flex items-center gap-3">
              {activeList && <span className={`w-3 h-3 rounded-full ${activeList.color}`} />}
              <h1 className="text-xl font-bold text-gray-900">{activeList?.name ?? 'Tasks'}</h1>
              {taskCount > 0 && (
                <span className="text-sm font-medium text-gray-400">
                  {taskCount} remaining
                </span>
              )}
            </div>

            {/* Add task */}
            <TaskForm />

            {/* Filters */}
            <FilterBar />

            {/* Task list */}
            <TaskList />
          </div>
        </main>
      </div>
    </div>
  );
}
