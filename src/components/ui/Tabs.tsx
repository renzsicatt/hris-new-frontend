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
      <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/70">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChange(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${isActive
                    ? 'bg-white text-[#0B357A] shadow-sm ring-1 ring-blue-200/70'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  isActive ? 'bg-blue-50 text-blue-700' : 'bg-slate-200/80 text-slate-600'
                }`}
              >
              {tab.count}
            </span>
          )
        }
          </button>
      );
      })}
    </div>
  );
}
