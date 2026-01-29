
import React from 'react';

interface SidebarProps {
  inventory: string[];
  quests: string[];
}

const Sidebar: React.FC<SidebarProps> = ({ inventory, quests }) => {
  return (
    <aside className="w-full md:w-64 bg-zinc-900/50 border-r border-zinc-800 p-6 flex flex-col gap-8 h-full backdrop-blur-md">
      <div>
        <h3 className="font-header text-amber-500 text-sm tracking-widest uppercase mb-4 flex items-center gap-2">
          <i className="fa-solid fa-scroll"></i> Current Quests
        </h3>
        {quests.length === 0 ? (
          <p className="text-zinc-500 text-sm italic">No active quests...</p>
        ) : (
          <ul className="space-y-3">
            {quests.map((quest, idx) => (
              <li key={idx} className="text-sm text-zinc-300 flex items-start gap-2 animate-fade-in">
                <span className="text-amber-500/50 mt-1">•</span>
                {quest}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="font-header text-amber-500 text-sm tracking-widest uppercase mb-4 flex items-center gap-2">
          <i className="fa-solid fa-sack-xmark"></i> Inventory
        </h3>
        {inventory.length === 0 ? (
          <p className="text-zinc-500 text-sm italic">Backpack is empty...</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {inventory.map((item, idx) => (
              <span 
                key={idx} 
                className="px-2 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs text-zinc-300 hover:border-amber-500/50 transition-colors"
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
