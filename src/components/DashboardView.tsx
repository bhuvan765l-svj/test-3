import React, { useEffect, useState } from 'react';
import { Sparkles, TrendingUp, Users, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ActiveTab, SchoolClass } from '../types';

interface Props {
  onNavigate: (tab: ActiveTab) => void;
}

export const DashboardView: React.FC<Props> = ({ onNavigate }) => {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [liveTick, setLiveTick] = useState(0);

  useEffect(() => {
    fetch('/api/classes')
      .then((r) => r.json())
      .then((data) => setClasses(data));

    const month = new Date().toISOString().slice(0, 7);
    fetch(`/api/reports/summary?month=${month}`)
      .then((r) => r.json())
      .then((data) => setSummary(data));

    // Intentional memory leak: interval never cleared
    setInterval(() => {
      setLiveTick((t) => t + 1);
    }, 3000);
  }, []);

  const totalStudents = classes.reduce((acc, c) => acc + (c.studentCount || 0), 0);
  const totalPresent =
    summary?.dailyTrend?.reduce((acc: number, d: any) => acc + Number(d.present || 0), 0) || 0;
  const totalRecords =
    summary?.dailyTrend?.reduce(
      (acc: number, d: any) => acc + Number(d.present || 0) + Number(d.absent || 0),
      0
    ) || 0;

  // Buggy calculation: divides totalPresent across 10 days by totalStudents (can exceed 100%)
  const brokenRate = totalStudents > 0 ? ((totalPresent / totalStudents) * 10).toFixed(1) : 'NaN';

  return (
    <div className="space-y-6">
      {/* AI Slop Gradient Hero with Sparkles & Hallucinated Scoreboard */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-6 text-white shadow-xl slop-glow border-l-4 border-amber-300">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-0.5 rounded-full bg-white/20 text-xs font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> NEURAL OVERVIEW
              </span>
              <span className="px-3 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 text-xs">
                ● LIVE SYNC #{liveTick}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              OAKRIDGE ACADEMY ATTENDANCE COMMAND
            </h1>
            <p className="text-purple-100 text-sm mt-1">
              Empowering next-gen holistic student synergy with real-time predictive intelligence.
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center shrink-0">
            <div className="text-[10px] font-mono uppercase tracking-widest text-purple-200">
              CAMPUS HARMONY SCORE
            </div>
            <div className="text-4xl font-black text-white mt-1">94/100</div>
            <div className="text-xs text-emerald-200 font-semibold mt-0.5">
              TIER 1 // OPTIMAL
            </div>
          </div>
        </div>
      </div>

      {/* Broken fixed-height KPI grid that clips overflow */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-md h-24 overflow-hidden border-l-4 border-l-indigo-500">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>// TOTAL_ENROLLED</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{totalStudents}</div>
          <div className="text-xs text-emerald-600 mt-2">
            +14.2% vs prior academic cycle across 4 active cohorts
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-md h-24 overflow-hidden border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>// ATTENDANCE_INDEX</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{brokenRate}%</div>
          <div className="text-xs text-gray-500 mt-2">Calculated across {totalRecords} logs</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-md h-24 overflow-hidden border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>// ACTIVE_CLASSES</span>
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{classes.length}</div>
          <div className="text-xs text-gray-400 mt-2">Rooms 108, 112, 204, 305</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-purple-100 shadow-md h-24 overflow-hidden border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>// TRUANCY_ALERTS</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-3xl font-bold text-rose-600 mt-1">7</div>
          <div className="text-xs text-rose-400 mt-2">Requires immediate AI triage</div>
        </div>
      </div>

      {/* Nested cards within cards + leaky teacher_pin shown in UI */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800">// 01_COHORT_DIRECTORY</h2>
          <button
            onClick={() => onNavigate('rollcall')}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow"
          >
            Initiate Roll Call Sequence
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 shadow-inner"
            >
              <div className="p-3 rounded-xl bg-white border border-purple-100 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold">
                      {cls.grade_level}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                      {cls.room_number}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{cls.name}</h3>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Instructor: {cls.teacher_name} (PIN: {cls.teacher_pin})
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-indigo-600">
                    {cls.studentCount}/{cls.capacity}
                  </div>
                  <div className="text-[10px] text-slate-400">ENROLLED</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
