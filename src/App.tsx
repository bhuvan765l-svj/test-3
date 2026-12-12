import React, { useState } from 'react';
import { Bell, Search, Sparkles } from 'lucide-react';
import type { ActiveTab } from './types';
import { SlopSidebar } from './components/SlopSidebar';
import { DashboardView } from './components/DashboardView';
import { RollCallView } from './components/RollCallView';
import { StudentsView } from './components/StudentsView';
import { ReportsView } from './components/ReportsView';
import { AiInsightsView } from './components/AiInsightsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [topSearch, setTopSearch] = useState('');

  return (
    <div className="min-h-screen flex bg-[#f4f3ff]">
      <SlopSidebar activeTab={activeTab} onSelectTab={setActiveTab} />

      <div className="flex-1 flex flex-col min-w-0 pb-12">
        {/* Overcrowded sticky top bar with z-10 (gets overlapped by z-50 cards) and dead controls */}
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-purple-200 px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 text-base">
              Oakridge Unified Portal
            </span>
            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold">
              PRO EDITION
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              DB CONNECTED
            </span>
            <span className="text-xs font-mono text-slate-400">// AY 2026-27</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Unwired search input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Global omni-search..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-full w-48 bg-slate-50"
              />
            </div>

            {/* Non-functional notification bell */}
            <button className="relative p-2 rounded-full hover:bg-slate-100 text-slate-600">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className="px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-pink-500 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI</span>
            </button>
          </div>
        </header>

        <main className="p-6 flex-1">
          {activeTab === 'dashboard' && <DashboardView onNavigate={setActiveTab} />}
          {activeTab === 'rollcall' && <RollCallView />}
          {activeTab === 'students' && <StudentsView />}
          {activeTab === 'reports' && <ReportsView />}
          {activeTab === 'ai' && <AiInsightsView />}
        </main>

        {/* Ornamental bottom telemetry ticker */}
        <footer className="fixed bottom-0 right-0 left-64 bg-slate-950 text-purple-300 px-6 py-2 text-[11px] font-mono flex items-center justify-between border-t border-purple-500/30 z-30">
          <span>SYNTHEX EDU-ENGINE v4.8 // THREADS: 4 ACTIVE // SQLITE LATENCY: 4ms</span>
          <span>INVARIANTS: VERIFIED // 99.98% UPTIME</span>
        </footer>
      </div>
    </div>
  );
}
