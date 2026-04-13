import { useState } from 'react';
import { Plus, Trash2, CheckSquare, X, Edit2, Check } from 'lucide-react';
import { useStore, selectListTaskCount } from '../store';
import type { TaskList } from '../types';
import { LIST_COLORS } from '../types';

function ListItem({ list, isActive, onSelect }: { list: TaskList; isActive: boolean; onSelect: () => void }) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(list.name);
  const [editColor, setEditColor] = useState(list.color);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const updateList = useStore((s) => s.updateList);
  const deleteList = useStore((s) => s.deleteList);
  const counts = useStore((s) => selectListTaskCount(s, list.id));

  function saveEdit() {
    if (editName.trim()) {
      updateList(list.id, { name: editName.trim(), color: editColor });
    }
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') {
      setEditName(list.name);
      setEditColor(list.color);
      setEditing(false);
    }
  }

  if (editing) {
    return (
      <div className="mx-2 mb-1 rounded-lg bg-white border border-gray-200 p-3 shadow-sm">
        <input
          autoFocus
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full text-sm font-medium text-gray-800 bg-gray-50 border border-gray-200 rounded-md px-2 py-1 mb-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
        <div className="flex gap-1 flex-wrap mb-2">
          {LIST_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setEditColor(c.value)}
              className={`w-5 h-5 rounded-full ${c.value} transition-transform ${editColor === c.value ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : 'hover:scale-110'}`}
              title={c.label}
            />
          ))}
        </div>
        <div className="flex gap-1 justify-end">
          <button
            onClick={() => { setEditName(list.name); setEditColor(list.color); setEditing(false); }}
            className="text-xs px-2 py-1 rounded text-gray-500 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={saveEdit}
            className="text-xs px-2 py-1 rounded bg-violet-600 text-white hover:bg-violet-700"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      className={`group mx-2 mb-1 flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all select-none
        ${isActive ? 'bg-violet-50 text-violet-800' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'}`}
    >
      <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${list.color}`} />
      <span className="flex-1 text-sm font-medium truncate">{list.name}</span>

      {counts.active > 0 && (
        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center
          ${isActive ? 'bg-violet-200 text-violet-700' : 'bg-gray-200 text-gray-600'}`}>
          {counts.active}
        </span>
      )}

      <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setEditing(true)}
          className="p-1 rounded hover:bg-violet-100 hover:text-violet-700 text-gray-400"
          title="Rename list"
        >
          <Edit2 size={12} />
        </button>
        {confirmDelete ? (
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => deleteList(list.id)}
              className="p-1 rounded hover:bg-red-100 text-red-600"
              title="Confirm delete"
            >
              <Check size={12} />
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="p-1 rounded hover:bg-gray-100 text-gray-400"
              title="Cancel"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="p-1 rounded hover:bg-red-50 hover:text-red-500 text-gray-400"
            title="Delete list"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

function AddListForm({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(LIST_COLORS[0].value);
  const addList = useStore((s) => s.addList);

  function submit() {
    if (name.trim()) {
      addList(name.trim(), color);
      onClose();
    }
  }

  return (
    <div className="mx-2 mb-2 rounded-lg bg-white border border-violet-200 p-3 shadow-sm animate-scale-in">
      <input
        autoFocus
        placeholder="List name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') onClose();
        }}
        className="w-full text-sm bg-gray-50 border border-gray-200 rounded-md px-2 py-1.5 mb-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
      />
      <div className="flex gap-1 flex-wrap mb-2">
        {LIST_COLORS.map((c) => (
          <button
            key={c.value}
            onClick={() => setColor(c.value)}
            className={`w-5 h-5 rounded-full ${c.value} transition-transform ${color === c.value ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : 'hover:scale-110'}`}
            title={c.label}
          />
        ))}
      </div>
      <div className="flex gap-1 justify-end">
        <button onClick={onClose} className="text-xs px-2 py-1 rounded text-gray-500 hover:bg-gray-100">
          Cancel
        </button>
        <button
          onClick={submit}
          disabled={!name.trim()}
          className="text-xs px-2 py-1 rounded bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [addingList, setAddingList] = useState(false);
  const lists = useStore((s) => s.lists).slice().sort((a, b) => a.order - b.order);
  const activeListId = useStore((s) => s.activeListId);
  const setActiveList = useStore((s) => s.setActiveList);
  const totalActive = useStore((s) => s.tasks.filter((t) => !t.completed).length);

  return (
    <aside className="flex flex-col h-full bg-gray-50 border-r border-gray-200 w-64 flex-shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-gray-200">
        <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <CheckSquare size={15} className="text-white" strokeWidth={2.5} />
        </div>
        <span className="font-semibold text-gray-900 text-base">Todos</span>
        {totalActive > 0 && (
          <span className="ml-auto text-xs font-bold text-violet-600 bg-violet-100 rounded-full px-2 py-0.5">
            {totalActive}
          </span>
        )}
      </div>

      {/* Lists */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pt-3 pb-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 mb-2">My Lists</p>
        {lists.map((list) => (
          <ListItem
            key={list.id}
            list={list}
            isActive={list.id === activeListId}
            onSelect={() => setActiveList(list.id)}
          />
        ))}

        {addingList ? (
          <AddListForm onClose={() => setAddingList(false)} />
        ) : (
          <button
            onClick={() => setAddingList(true)}
            className="mx-2 flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors w-[calc(100%-16px)]"
          >
            <Plus size={14} />
            New list
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 px-5 py-3">
        <p className="text-xs text-gray-400">
          {totalActive === 0 ? 'All done! 🎉' : `${totalActive} task${totalActive !== 1 ? 's' : ''} remaining`}
        </p>
      </div>
    </aside>
  );
}
