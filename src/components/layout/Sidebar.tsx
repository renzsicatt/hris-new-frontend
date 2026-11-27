import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Landmark, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { MAIN_WINDOW_NAV } from '../../config/navigation';
import type { ModuleRouteKey } from '../../types/hris';

interface SidebarProps {
  fullName: string;
  position: string;
  activeRoute: ModuleRouteKey;
  onSelectRoute: (route: ModuleRouteKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  fullName,
  position,
  activeRoute,
  onSelectRoute,
  collapsed,
  onToggleCollapse,
}) => {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    organization: true,
    recruitment: true,
    learning: false,
    performance: false,
  });

  const toggleGroup = (groupKey: string) => {
    if (collapsed) {
      onToggleCollapse();
      setExpandedGroups((prev) => ({ ...prev, [groupKey]: true }));
      return;
    }
    setExpandedGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const initials = fullName
    .split(' ')
    .filter((p) => p.length > 1)
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

  return (
    <aside
      className={`flex h-full shrink-0 flex-col bg-white border-r border-zinc-200/80 select-none transition-all duration-200 ${
        collapsed ? 'w-[68px]' : 'w-[264px]'
      }`}
    >
      {/* Clean Modern Workspace Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-zinc-100">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <Landmark className="h-4 w-4 text-teal-400" />
          </div>
          {!collapsed && (
            <div className="leading-tight truncate">
              <p className="text-sm font-extrabold tracking-tight text-zinc-900">BIR HRIS</p>
              <p className="text-[11px] font-medium text-zinc-400">Region 7B • East NCR</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation Tree */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {!collapsed && (
          <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
            Modules
          </p>
        )}

        {MAIN_WINDOW_NAV.map((group) => {
          const Icon = group.icon;
          const hasChildren = Boolean(group.children?.length);
          const isChildActive = group.children?.some((c) => c.key === activeRoute) ?? false;
          const isDirectActive = group.route === activeRoute;
          const isOpen = expandedGroups[group.key] ?? isChildActive;

          return (
            <div key={group.id}>
              <button
                type="button"
                title={collapsed ? group.label : undefined}
                onClick={() => {
                  if (group.route) {
                    onSelectRoute(group.route);
                  } else if (hasChildren) {
                    toggleGroup(group.key);
                  }
                }}
                className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-all ${
                  isDirectActive || (collapsed && isChildActive)
                    ? 'bg-zinc-900 text-white font-semibold shadow-sm'
                    : isChildActive
                      ? 'bg-zinc-100/80 text-zinc-900 font-semibold'
                      : 'text-zinc-600 font-medium hover:bg-zinc-100/70 hover:text-zinc-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isDirectActive || (collapsed && isChildActive)
                      ? 'text-teal-400'
                      : isChildActive
                        ? 'text-teal-600'
                        : 'text-zinc-400 group-hover:text-zinc-700'
                  }`}
                />
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate">{group.label}</span>
                    {hasChildren &&
                      (isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      ))}
                  </>
                )}
              </button>

              {!collapsed && hasChildren && isOpen && (
                <ul className="mt-1 ml-4 space-y-0.5 border-l border-zinc-200 pl-3 py-0.5">
                  {group.children!.map((sub) => {
                    const active = sub.key === activeRoute;
                    return (
                      <li key={sub.id}>
                        <button
                          type="button"
                          onClick={() => onSelectRoute(sub.key)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-all ${
                            active
                              ? 'bg-teal-50 text-teal-800 font-semibold ring-1 ring-inset ring-teal-200/80'
                              : 'text-zinc-500 font-medium hover:bg-zinc-100/70 hover:text-zinc-900'
                          }`}
                        >
                          <span className="truncate">{sub.label}</span>
                          {active && <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Signed-in Operator Card */}
      <div className="border-t border-zinc-100 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-zinc-50 p-2 border border-zinc-200/60">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-xs font-bold text-white">
            {initials || 'RS'}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-zinc-900 truncate">{fullName}</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-700 truncate">
                {position}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
