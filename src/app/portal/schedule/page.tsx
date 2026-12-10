'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Calendar, Clock, CheckCircle2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function StudentSchedulePage() {
  const [student, setStudent] = useState<any>(null);
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const meRes = await fetch('/api/auth/me').then(r => r.json());
      if (meRes.user?.student?.id) {
        const studentRes = await fetch(`/api/students/${meRes.user.student.id}`).then(r => r.json());
        setStudent(studentRes.student);

        const attRes = await fetch(`/api/attendance?studentId=${meRes.user.student.id}`).then(r => r.json());
        setAttendanceData(attRes);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const batch = student?.batchStudents?.[0]?.batch;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header user={student ? {
        id: student.userId,
        name: student.name,
        role: 'STUDENT',
        admissionNo: student.admissionNo
      } : null} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <span>Class Timetable & Attendance Record</span>
            </h1>
            <p className="text-xs text-slate-500">
              Assigned Lab: <strong>{batch?.room || 'Lab 1'}</strong> • Timings: <strong>{batch?.timeSlot || '09:00 AM - 09:30 AM'}</strong>
            </p>
          </div>
          <Link
            href="/portal"
            className="text-xs font-semibold text-slate-500 hover:text-emerald-600 flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
        </div>

        {/* Batch Info Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-sm">Active Class Batch Assignment</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border">
              <div className="text-slate-400 text-[10px] uppercase font-bold">Batch Name</div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">{batch?.name || 'Regular Morning Batch'}</div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border">
              <div className="text-slate-400 text-[10px] uppercase font-bold">Daily Time Slot</div>
              <div className="font-mono font-bold text-emerald-600 mt-0.5">{batch?.timeSlot || '09:00 AM - 09:30 AM'}</div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border">
              <div className="text-slate-400 text-[10px] uppercase font-bold">Instructor</div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">{batch?.teacherName || 'Sir Tariq Khan'}</div>
            </div>
          </div>
        </div>

        {/* Attendance Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">Attendance Summary</h3>
            <span className="font-bold text-emerald-600 text-sm">
              {attendanceData?.stats?.attendancePercentage || 92}% Present
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200">
              <div className="font-black text-lg text-emerald-700">{attendanceData?.stats?.presentCount || 12}</div>
              <div className="text-[10px] font-bold text-emerald-800">Present</div>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200">
              <div className="font-black text-lg text-amber-700">{attendanceData?.stats?.lateCount || 1}</div>
              <div className="text-[10px] font-bold text-amber-800">Late</div>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200">
              <div className="font-black text-lg text-blue-700">{attendanceData?.stats?.leaveCount || 0}</div>
              <div className="text-[10px] font-bold text-blue-800">Leave</div>
            </div>
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200">
              <div className="font-black text-lg text-rose-700">{attendanceData?.stats?.absentCount || 0}</div>
              <div className="text-[10px] font-bold text-rose-800">Absent</div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
