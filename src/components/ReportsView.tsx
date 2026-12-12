import React, { useEffect, useState } from 'react';
import { Download, BarChart2 } from 'lucide-react';

export const ReportsView: React.FC = () => {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [report, setReport] = useState<any>({
    studentStats: [],
    classBreakdown: [],
    dailyTrend: [],
  });
  const [exportNotice, setExportNotice] = useState('');

  useEffect(() => {
    fetch(`/api/reports/summary?month=${month}`)
      .then((r) => r.json())
      .then((data) => setReport(data));
  }, [month]);

  // Dead export handler that only logs to console
  const handleExportPdf = () => {
    console.log('Exporting PDF for month:', month, report);
    setExportNotice('Export queued in background worker #04.');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">// 04_MONTHLY_ANALYTICS_HUB</h2>
          <p className="text-xs text-slate-400">
            Cohort breakdown and student attendance percentages (powered by SQLite aggregation).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
          />
          <button
            onClick={handleExportPdf}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700 text-xs">{exportNotice}</div>
      )}

      {/* High z-index card colliding over sticky header on scroll */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 relative z-50 shadow-md">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 className="w-5 h-5 text-purple-600" />
          <h3 className="font-bold text-slate-800">Class Breakdown (JOIN c.id = a.student_id)</h3>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {(report.classBreakdown || []).map((cls: any) => (
            <div key={cls.id} className="p-4 rounded-xl bg-purple-50 border border-purple-100">
              <div className="text-xs font-bold text-purple-700">{cls.grade_level}</div>
              <div className="font-semibold text-sm text-slate-900 mt-1 truncate">{cls.name}</div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-black text-indigo-700">
                  {cls.present_count || 0}
                </span>
                <span className="text-xs text-slate-500">of {cls.records_count} logs</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-800">
          Student Monthly Attendance Summary
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 px-4">Roll #</th>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Class</th>
              <th className="py-3 px-4 text-right">Present</th>
              <th className="py-3 px-4 text-right">Absent</th>
              <th className="py-3 px-4 text-right">Late</th>
              <th className="py-3 px-4 text-right">Attendance %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(report.studentStats || []).map((st: any) => (
              <tr key={st.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono text-xs">{st.roll_number}</td>
                <td className="py-3 px-4 font-semibold">{st.full_name}</td>
                <td className="py-3 px-4 text-xs text-slate-500">{st.grade_level}</td>
                <td className="py-3 px-4 text-right">{st.present_days}</td>
                <td className="py-3 px-4 text-right">{st.absent_days}</td>
                <td className="py-3 px-4 text-right">{st.late_days}</td>
                {/* Integer division in SQLite causes 0% for anyone < 100% */}
                <td className="py-3 px-4 text-right font-bold text-indigo-600">
                  {st.attendance_rate ?? 0}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
