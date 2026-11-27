import React, { useEffect, useState } from 'react';
import { Database, Server } from 'lucide-react';
import type { SystemParameter } from '../../types/hris';

interface BottomStatusBarProps {
  params: SystemParameter;
}

export const BottomStatusBar: React.FC<BottomStatusBarProps> = ({ params }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
      <footer className="z-20 flex h-8 shrink-0 items-center justify-between bg-white border-t border-slate-200/80 px-5 sm:px-8 text-[11px] text-slate-500">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            <Server className="h-3 w-3 text-blue-600/70" />
            <span>Data Source:</span>
            <strong className="font-mono font-medium text-slate-800">{params.data_source}</strong>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5">
            <Database className="h-3 w-3 text-blue-600/70" />
            <span>Database:</span>
            <strong className="font-mono font-medium text-slate-800">{params.database_name}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3 font-medium text-zinc-500 tabular-nums">
          <span className="hidden md:inline">{params.company_name}</span>
          <span className="text-zinc-300 hidden md:inline">•</span>
          <span>
            {now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </footer>
      );
};
