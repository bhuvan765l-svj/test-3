import React from 'react';
import {
  LayoutDashboard,
  ClipboardCheck,
  Users,
  BarChart3,
  Sparkles,
  Settings,
  Cpu,
} from 'lucide-react';
import type { ActiveTab } from '../types';

interface Props {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export const SlopSidebar: React.FC<Props> = ({ activeTab, onSelectTab }) => {
  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }> = [
    { id: 'dashboard', label: '01 // COMMAND_CENTER', icon: <LayoutDashboard className="w-4 h-4" />, badge: 'LIVE' },
    { id: 'rollcall', label: '02 // DAILY_ROLL_CALL', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'students', label: '03 // STUDENT_MATRIX', icon: <Users className="w-4 h-4" />, badge: '18' },
    { id: 'reports', label: '04 // ANALYTICS_HUB', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'ai', label: '05 // NEURAL_PREDICTOR', icon: <Sparkles className="w-4 h-4" />, badge: 'AI v4.2' },
  ];

  return (
    <aside className="w-64 shrink-0 bg-gradient-to-b from-slate-950 via-indigo-950 to-purple-950 text-white min-h-screen flex flex-col justify-between p-4 border-r border-purple-500/30 z-10">
      <div>
        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-wide">EDUPULSE AI</div>
              <div className="text-[10px] text-purple-300 font-mono">SYNTHEX v4.8-CORE</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px] font-mono text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>ENGINE: ONLINE // 11ms</span>
          </div>
        </div>

        <div className="text-[10px] font-mono text-purple-300/60 px-2 mb-2">
          // NAVIGATION_MODULES
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={item.id === 'students' ? () => {} : () => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-purple-500/30 border border-white/20'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] rounded-full bg-pink-500/30 text-pink-200 border border-pink-400/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 p-3 rounded-2xl bg-purple-900/40 border border-purple-400/20">
          <div className="p-2 rounded-xl bg-black/30 border border-white/10">
            <div className="text-[10px] font-mono text-purple-200">// SYSTEM_HEALTH</div>
            <div className="text-lg font-bold text-white mt-1">99.98%</div>
            <div className="text-[10px] text-gray-300">Auto-Syncing SQLite Cluster</div>
          </div>
        </div>
      </div>

      {/* Unwired decorative settings button */}
      <div className="pt-4 border-t border-white/10">
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-400 hover:bg-white/5">
          <Settings className="w-4 h-4" />
          <span>System Preferences</span>
        </button>
      </div>
    </aside>
  );
};
