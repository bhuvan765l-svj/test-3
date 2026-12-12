export interface SchoolClass {
  id: number;
  name: string;
  grade_level: string;
  teacher_name: string;
  teacher_pin?: string;
  room_number: string;
  capacity: number;
  studentCount?: number;
}

export interface Student {
  id: number;
  roll_number: string;
  full_name: string;
  email: string;
  parent_phone: string;
  ssn_last4?: string;
  class_id: number;
  class_name?: string;
  grade_level?: string;
  gpa: number;
  notes: string;
}

export interface AttendanceRecord {
  student_id: number;
  roll_number: string;
  full_name: string;
  notes: string;
  class_id: number;
  class_name: string;
  grade_level: string;
  attendance_id: number | null;
  status: string;
  remarks: string;
  date: string;
}

export type ActiveTab = 'dashboard' | 'rollcall' | 'students' | 'reports' | 'ai';
