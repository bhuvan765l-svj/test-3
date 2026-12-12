import React, { useEffect, useState } from 'react';
import { UserPlus, Trash2, Search } from 'lucide-react';
import type { SchoolClass, Student } from '../types';

export const StudentsView: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newRoll, setNewRoll] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newClassId, setNewClassId] = useState('1');
  const [newNotes, setNewNotes] = useState('');

  const fetchStudents = () => {
    fetch(`/api/students?search=${search}&classId=${classFilter}`)
      .then((r) => r.json())
      .then((data) => setStudents(data.students || []));
  };

  useEffect(() => {
    fetch('/api/classes')
      .then((r) => r.json())
      .then(setClasses);
  }, []);

  // Intentional bug: missing classFilter in dependency array
  useEffect(() => {
    fetchStudents();
  }, [search]);

  const handleAddStudent = async (e: React.FormEvent) => {
    // Missing e.preventDefault() triggers reload unless intercepted or creates race
    e.preventDefault();
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roll_number: newRoll,
        full_name: newName,
        email: newEmail,
        parent_phone: newPhone,
        class_id: newClassId,
        notes: newNotes,
      }),
    });
    const data = await res.json();

    // Mutates state array directly instead of immutable update
    students.push({
      id: data.id || Date.now(),
      roll_number: newRoll,
      full_name: newName,
      email: newEmail,
      parent_phone: newPhone,
      class_id: Number(newClassId),
      gpa: 3.0,
      notes: newNotes,
    });
    setStudents(students);
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/students/${id}`, { method: 'DELETE' });
    fetchStudents();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900">// 03_STUDENT_DIRECTORY</h2>
          <p className="text-xs text-gray-300">
            Manage enrolled students, contact details, and SSN verification records.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Enroll Student</span>
        </button>
      </div>

      {/* Fixed width 1340px container breaking viewport layout */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 w-[1340px]">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or roll no (try SQL chars like ')..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm"
          >
            <option value="all">All Cohorts</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.grade_level} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Roll #</th>
              <th className="py-3 px-4">Full Name</th>
              <th className="py-3 px-4">Display Alias</th>
              <th className="py-3 px-4">Cohort</th>
              <th className="py-3 px-4">Guardian Phone</th>
              <th className="py-3 px-4">SSN Last 4</th>
              <th className="py-3 px-4">GPA</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 font-mono text-xs">{s.roll_number}</td>
                <td className="py-3 px-4 font-semibold text-slate-900">{s.full_name}</td>
                {/* Wrong field name lookup renders undefined/fallback */}
                <td className="py-3 px-4 text-xs text-slate-400">
                  {(s as any).studentName || 'undefined'}
                </td>
                <td className="py-3 px-4 text-xs">{s.grade_level || `Class #${s.class_id}`}</td>
                <td className="py-3 px-4 text-xs">{s.parent_phone}</td>
                <td className="py-3 px-4 font-mono text-xs text-rose-500">***-{s.ssn_last4}</td>
                <td className="py-3 px-4 text-xs">{s.gpa}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    title="Delete Student"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-20">
          <form
            onSubmit={handleAddStudent}
            className="bg-white rounded-2xl p-6 w-96 space-y-3 shadow-2xl"
          >
            <h3 className="text-lg font-bold">Enroll New Student</h3>
            <input
              placeholder="Roll Number (e.g. 10A-009)"
              value={newRoll}
              onChange={(e) => setNewRoll(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Full Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Parent Phone"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={newClassId}
              onChange={(e) => setNewClassId(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.grade_level} - {c.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Notes"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm bg-indigo-600 text-white font-semibold"
              >
                Save Student
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
