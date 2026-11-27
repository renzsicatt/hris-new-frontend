import type { LucideIcon } from 'lucide-react';

export interface TabOption<K extends string = string> {
  key: K;
  label: string;
  icon?: LucideIcon;
  count?: number;
}

interface TabsProps<K extends string = string> {
  tabs: TabOption<K>[];
  activeTab: K;
  onChange: (key: K) => void;
}

export function Tabs<K extends string = string>({ tabs, activeTab, onChange }: TabsProps<K>) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-zinc-100/90 p-1 border border-zinc-200/60">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.key === activeTab;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              isActive
                ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200/80'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  isActive ? 'bg-teal-50 text-teal-700' : 'bg-zinc-200/80 text-zinc-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
