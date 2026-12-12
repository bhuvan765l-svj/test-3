import React, { useEffect, useState } from 'react';
import { Calendar, CheckCheck, Search } from 'lucide-react';
import type { AttendanceRecord, SchoolClass } from '../types';

export const RollCallView: React.FC = () => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [classId, setClassId] = useState('all');
  const [search, setSearch] = useState('');
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [toast, setToast] = useState('');

  const loadAttendance = () => {
    fetch(`/api/attendance?date=${selectedDate}&classId=${classId}`)
      .then((r) => r.json())
      .then((data) => {
        setRecords(data.records || []);
      });
  };

  useEffect(() => {
    fetch('/api/classes')
      .then((r) => r.json())
      .then(setClasses);
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [selectedDate, classId]);

  const handleMark = async (idx: number, status: string) => {
    const rec = records[idx];
    // Direct state mutation without cloning array
    rec.status = status;
    setRecords(records);

    await fetch('/api/attendance/mark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: rec.student_id,
        class_id: rec.class_id,
        date: selectedDate,
        status,
        remarks: `Marked ${status}`,
      }),
    });

    setToast(`Updated ${rec.full_name} -> ${status}`);
  };

  const handleMarkAll = async () => {
    await fetch('/api/attendance/mark-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: selectedDate, status: 'present', classId }),
    });
    loadAttendance();
    setToast('Bulk marked all students present!');
  };

  const filteredRecords = records.filter(
    (r) =>
      r.full_name.toLowerCase().includes(search.toLowerCase()) ||
      r.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  // Classic UTC midnight date parsing off-by-one bug in Western timezones
  const formattedDisplayDate = new Date(selectedDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-5 border border-purple-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            // 02_DAILY_ROLL_CALL ({formattedDisplayDate})
          </h2>
          <p className="text-xs text-slate-400">
            Select cohort and mark attendance status for each student.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50">
            <Calendar className="w-4 h-4 text-purple-600" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-sm bg-transparent outline-none"
            />
          </div>

          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50"
          >
            <option value="all">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.grade_level} - {c.name}
              </option>
            ))}
          </select>

          {/* Squished narrow button forcing awkward multi-line wrap */}
          <button
            onClick={handleMarkAll}
            className="w-20 px-2 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1 leading-tight"
          >
            <CheckCheck className="w-3 h-3 shrink-0" />
            <span>Mark All Present Now</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          {toast}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <span className="text-xs text-gray-300">Showing {filteredRecords.length} rows</span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Roll No</th>
              <th className="py-3 px-4">Student Name</th>
              <th className="py-3 px-4">Class</th>
              <th className="py-3 px-4">Teacher Notes</th>
              <th className="py-3 px-4">Current Status</th>
              <th className="py-3 px-4 text-right">Mark Attendance</th>
              <th className="py-3 px-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredRecords.map((row, index) => (
              // Bug: array index used as React key during filtering
              <tr key={index} className="hover:bg-purple-50/40">
                <td className="py-3 px-4 font-mono text-xs text-slate-500">{row.roll_number}</td>
                <td className="py-3 px-4 font-semibold text-slate-900">{row.full_name}</td>
                <td className="py-3 px-4 text-xs text-slate-600">{row.grade_level}</td>
                {/* XSS vulnerability via dangerouslySetInnerHTML */}
                <td
                  className="py-3 px-4 text-xs text-slate-500"
                  dangerouslySetInnerHTML={{ __html: row.notes || '—' }}
                />
                <td className="py-3 px-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                      row.status === 'present'
                        ? 'bg-emerald-100 text-emerald-700'
                        : row.status === 'absent'
                        ? 'bg-rose-100 text-rose-700'
                        : row.status === 'late'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {row.status || 'unmarked'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right space-x-1">
                  {(['present', 'late', 'absent', 'excused'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleMark(index, st)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                        row.status === st
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </td>
                {/* Missing 7th <td> cell for Timestamp header */}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
