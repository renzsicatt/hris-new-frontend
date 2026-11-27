import React, { useState } from 'react';
import type { ModuleRouteKey, SystemDialogKey, SystemParameter } from '../../types/hris';
import { BottomStatusBar } from './BottomStatusBar';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface MainWindowProps {
  params: SystemParameter;
  userFullName: string;
  userPosition: string;
  username: string;
  activeRoute: ModuleRouteKey;
  onSelectRoute: (route: ModuleRouteKey) => void;
  onOpenDialog: (dialog: SystemDialogKey) => void;
  children: React.ReactNode;
}

export const MainWindow: React.FC<MainWindowProps> = ({
  params,
  userFullName,
  userPosition,
  username,
  activeRoute,
  onSelectRoute,
  onOpenDialog,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
      <div className="flex h-screen w-screen overflow-hidden bg-[#F4F7FB] text-slate-900">
        <Sidebar
          fullName={userFullName}
          position={userPosition}
          activeRoute={activeRoute}
          onSelectRoute={onSelectRoute}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />

        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          <TopBar
            params={params}
            username={username}
            activeRoute={activeRoute}
            onSelectRoute={onSelectRoute}
            onOpenDialog={onOpenDialog}
          />

          <main className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
            <div className="mx-auto max-w-[1400px]">{children}</div>
          </main>

          <BottomStatusBar params={params} />
        </div>
      </div>
      );
};
