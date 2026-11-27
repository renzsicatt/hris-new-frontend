import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  FolderCog,
  KeyRound,
  LogOut,
  Search,
  Settings2,
  Shield,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { MAIN_WINDOW_NAV } from '../../config/navigation';
import type { ModuleRouteKey, SystemDialogKey, SystemParameter } from '../../types/hris';

interface TopBarProps {
  params: SystemParameter;
  username: string;
  activeRoute: ModuleRouteKey;
  onSelectRoute: (route: ModuleRouteKey) => void;
  onOpenDialog: (dialog: SystemDialogKey) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  params,
  username,
  activeRoute,
  onSelectRoute,
  onOpenDialog,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const allRoutes = useMemo(() => {
    const list: { key: ModuleRouteKey; group: string; label: string }[] = [];
    MAIN_WINDOW_NAV.forEach((g) => {
      if (g.route) {
        list.push({ key: g.route, group: 'Workspace', label: g.label });
      }
      g.children?.forEach((c) => {
        list.push({ key: c.key, group: g.label, label: c.label });
      });
    });
    return list;
  }, []);

  const currentMeta = allRoutes.find((r) => r.key === activeRoute) ?? allRoutes[0];

  const matchingRoutes = useMemo(() => {
    if (!quickSearch.trim()) return [];
    const q = quickSearch.toLowerCase();
    return allRoutes.filter(
      (r) => r.label.toLowerCase().includes(q) || r.group.toLowerCase().includes(q),
    );
  }, [allRoutes, quickSearch]);

  const menuActions: { label: string; icon: React.FC<{ className?: string }>; key: SystemDialogKey }[] = [
    { label: 'Basic Files', icon: FolderCog, key: 'basic-files' },
    { label: 'Position Rights', icon: Shield, key: 'position-rights' },
    { label: 'User Accounts', icon: Users, key: 'users' },
    { label: 'User Rights', icon: ShieldCheck, key: 'user-rights' },
    { label: 'Change Password', icon: KeyRound, key: 'change-password' },
  ];

  return (
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-5 sm:px-8">
        {/* Left Breadcrumbs + Region Tag */}
        <div className="flex items-center gap-2 text-sm min-w-0">
            <img
              src="/bir-logo.png"
              alt="BIR"
              className="h-5 w-5 object-contain shrink-0 hidden sm:inline"
            />
            <span className="hidden md:inline font-semibold text-blue-900/70 truncate">
              {params.company_alias}
            </span>
              <ChevronRight className="hidden md:inline h-4 w-4 text-slate-300 shrink-0" />
              <span className="hidden sm:inline font-medium text-slate-500 truncate">
                {currentMeta?.group}
              </span>
              <ChevronRight className="hidden sm:inline h-4 w-4 text-slate-300 shrink-0" />
              <span className="font-bold text-slate-900 truncate">{currentMeta?.label}</span>
            </div>

            {/* Right Quick Module Jump + Basic Files Shortcut + System Menu */}
            <div className="flex items-center gap-2.5">
              {/* Quick Jump Input */}
              <div className="relative hidden md:block w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={quickSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 150)}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Jump to module..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/80 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
                {searchFocused && matchingRoutes.length > 0 && (
                    <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white py-1.5 shadow-float border border-slate-200 z-50 max-h-64 overflow-y-auto">
                      {matchingRoutes.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onMouseDown={() => {
                            onSelectRoute(item.key);
                            setQuickSearch('');
                          }}
                          className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-blue-50/60"
                        >
                          <span className="font-semibold text-slate-900">{item.label}</span>
                          <span className="text-[10px] text-blue-600 font-medium">{item.group}</span>
                        </button>
                      ))}
                    </div>
          )}
                  </div>

        {/* Direct Basic Files Pill */}
                <button
                  type="button"
                  onClick={() => onOpenDialog('basic-files')}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-blue-200/80 bg-blue-50/50 px-3 py-1.5 text-xs font-semibold text-[#0E4194] hover:bg-blue-100/60 transition-colors"
                >
                  <FolderCog className="h-3.5 w-3.5 text-blue-600" />
                  Basic Files
                </button>

                {/* System Settings Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0E4194] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B357A] transition-colors shadow-xs"
                  >
                    <Settings2 className="h-3.5 w-3.5 text-sky-300" />
                    <span>{username}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-blue-200" />
                  </button>

                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white py-1.5 text-zinc-800 shadow-float border border-zinc-200 z-40">
                        <div className="px-3.5 py-2 border-b border-zinc-100">
                          <p className="text-[11px] font-bold text-zinc-900">{params.company_name}</p>
                          <p className="text-[10px] text-zinc-400">System Administration</p>
                        </div>
                        {menuActions.map((item) => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => {
                                setMenuOpen(false);
                                onOpenDialog(item.key);
                              }}
                              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
                            >
                              <Icon className="h-4 w-4 text-zinc-400" />
                              {item.label}
                            </button>
                          );
                        })}
                        <div className="my-1 border-t border-zinc-100" />
                        <button
                          type="button"
                          onClick={() => setMenuOpen(false)}
                          className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          Log Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </header>
            );
};
