import React, { useState } from 'react';
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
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
      className={`flex h-full shrink-0 flex-col bg-gradient-to-b from-[#0B357A] via-[#0E4194] to-[#08285E] text-white border-r border-blue-950/60 select-none transition-all duration-200 shadow-lg ${collapsed ? 'w-[72px]' : 'w-[268px]'
        }`}
    >
        {/* Official BIR Brand Header */}
        <div className="flex h-16 items-center justify-between px-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-white/30">
                <img
                  src="/bir-logo.png"
                  alt="Bureau of Internal Revenue"
                  className="h-full w-full object-contain"
                />
              </div>
              {!collapsed && (
                <div className="leading-tight truncate">
                  <p className="text-sm font-extrabold tracking-tight text-white">BIR HRIS</p>
                  <p className="text-[11px] font-medium text-blue-200/85">Region 7B • East NCR</p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="rounded-lg p-1.5 text-blue-200/80 hover:bg-white/10 hover:text-white transition-colors"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          {/* Navigation Tree */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {!collapsed && (
                <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-200/65">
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
                        className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-all ${isDirectActive || (collapsed && isChildActive)
                              ? 'bg-white text-[#0B357A] font-bold shadow-sm'
                              : isChildActive
                                  ? 'bg-white/12 text-white font-semibold'
                                  : 'text-blue-100/85 font-medium hover:bg-white/10 hover:text-white'
                }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${isDirectActive || (collapsed && isChildActive)
                                ? 'text-[#0E4194]'
                                : isChildActive
                                    ? 'text-sky-300'
                                    : 'text-blue-200/80 group-hover:text-white'
                  }`}
                        />
                        {!collapsed && (
                          <>
                            <span className="flex-1 truncate">{group.label}</span>
                            {hasChildren &&
                              (isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-blue-200/70" />
                              ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-blue-200/70" />
                              ))}
                          </>
                        )}
                      </button>

                      {!collapsed && hasChildren && isOpen && (
                          <ul className="mt-1 ml-4 space-y-0.5 border-l border-white/15 pl-3 py-0.5">
                            {group.children!.map((sub) => {
                              const active = sub.key === activeRoute;
                              return (
                                <li key={sub.id}>
                                  <button
                                    type="button"
                                    onClick={() => onSelectRoute(sub.key)}
                                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-all ${active
                                          ? 'bg-sky-400/20 text-white font-semibold ring-1 ring-inset ring-sky-300/40'
                                          : 'text-blue-100/75 font-medium hover:bg-white/10 hover:text-white'
                                      }`}
                                  >
                                    <span className="truncate">{sub.label}</span>
                                    {active && <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />}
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

      {/* Bottom Signed-in Operator Card */ }
                        <div className="border-t border-white/10 p-3">
                          <div className="flex items-center gap-2.5 rounded-xl bg-blue-950/45 p-2 border border-white/10">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500 text-xs font-bold text-white shadow-xs">
                              {initials || 'RS'}
                            </div>
                            {!collapsed && (
                              <div className="min-w-0 flex-1">
                                  <p className="text-xs font-bold text-white truncate">{fullName}</p>
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-300 truncate">
                                    {position}
                                  </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </aside>
                      );
};
