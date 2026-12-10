'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import PrintCertificate from '@/components/PrintCertificate';
import { 
  BookOpen, 
  Calendar, 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Award, 
  Play, 
  FileText, 
  ArrowRight,
  Bell
} from 'lucide-react';

export default function StudentPortalPage() {
  const [student, setStudent] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState<any>(null);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      const meRes = await fetch('/api/auth/me').then(r => r.json());
      if (meRes.user?.student?.id) {
        const studentRes = await fetch(`/api/students/${meRes.user.student.id}`).then(r => r.json());
        setStudent(studentRes.student);
      }
      const annRes = await fetch('/api/announcements').then(r => r.json());
      if (annRes.announcements) setAnnouncements(annRes.announcements);
    } catch (err) {
      console.error(err);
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

  // Calculate student fee status
  let totalDue = 0;
  let nextInstallment = null;

  for (const enr of student?.enrollments || []) {
    for (const inst of enr.feePlan?.installments || []) {
      const rem = inst.amount - inst.paidAmount;
      if (rem > 0) {
        totalDue += rem;
        if (!nextInstallment) nextInstallment = inst;
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header user={student ? {
        id: student.userId,
        name: student.name,
        email: student.user?.email,
        role: 'STUDENT',
        admissionNo: student.admissionNo
      } : null} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Student Welcome Banner */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full font-mono">
                  {student?.admissionNo}
                </span>
                <span className="text-xs text-emerald-200">
                  • {student?.session || 'Session 2026 Morning'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Welcome back, {student?.name}!
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-xl">
                Keep up your learning progress. First 3 classes of every course are free demo classes. Pay your monthly fee to unlock subsequent class modules.
              </p>
            </div>

            {student?.certificates && student.certificates.length > 0 && (
              <button
                onClick={() => setSelectedCertificate(student.certificates[0])}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all"
              >
                <Award className="w-4 h-4" />
                <span>View Certificate</span>
              </button>
            )}
          </div>
        </div>

        {/* Dashboard Widgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Fee Status Card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Fee & Access Status
              </span>
              <CreditCard className="w-4 h-4 text-emerald-600" />
            </div>

            {totalDue === 0 ? (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-900 flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                <span>All due fees are paid! Uninterrupted access enabled.</span>
              </div>
            ) : (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Upcoming Due:</span>
                  <span className="font-mono text-sm text-rose-600">Rs. {totalDue.toLocaleString()} PKR</span>
                </div>
                {nextInstallment && (
                  <div className="text-[11px] text-slate-500">
                    Due Date: {new Date(nextInstallment.dueDate).toLocaleDateString('en-GB')}
                  </div>
                )}
                <p className="text-[10px] text-amber-700 dark:text-amber-400 pt-1">
                  Pay at the institute counter or via JazzCash/Easypaisa to unlock next month classes.
                </p>
              </div>
            )}

            <Link
              href="/portal/fees"
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>View Fee Ledger & Receipts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Schedule Card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Class Schedule
              </span>
              <Calendar className="w-4 h-4 text-teal-600" />
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border text-xs space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">
                {student?.batchStudents?.[0]?.batch?.name || 'Morning Python Batch'}
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                <Clock className="w-3.5 h-3.5" />
                <span className="font-mono">{student?.batchStudents?.[0]?.batch?.timeSlot || '09:00 AM - 09:30 AM'}</span>
              </div>
              <div className="text-[11px] text-slate-500">
                Instructor: {student?.assignedTeacher || 'Sir Tariq Khan'}
              </div>
            </div>

            <Link
              href="/portal/schedule"
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
            >
              <span>View Complete Timetable</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Attendance Card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Attendance Percentage
              </span>
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
            </div>

            <div className="flex items-center gap-4">
              <div className="text-3xl font-black text-slate-900 dark:text-white">
                92%
              </div>
              <div className="text-xs text-slate-500">
                Regular attendance maintained. Eligible for final certification exam.
              </div>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-[92%] rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Enrolled Courses Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              <span>My Enrolled Courses</span>
            </h2>
            <span className="text-xs text-slate-500">
              {student?.enrollments?.length || 0} active enrollment(s)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {student?.enrollments?.map((enr: any) => (
              <div
                key={enr.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:border-emerald-500/50 transition-all space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                      Course #{enr.course.courseNo}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                      {enr.course.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Duration: {enr.course.duration} • Enrolled: {new Date(enr.enrolledAt).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {enr.course.description}
                </p>

                {/* Free Demo & Locked indicator */}
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <Play className="w-3.5 h-3.5" />
                    <span>Classes 1–3 Free Demo</span>
                  </span>
                  <Link
                    href={`/portal/course/${enr.course.id}`}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow"
                  >
                    <span>Open Class & Notes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Institute Announcements */}
        {announcements.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-600" />
              <span>Institute Notices & Announcements</span>
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {announcements.map((a: any) => (
                <div key={a.id} className="py-2.5 text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">{a.title}</div>
                  <div className="text-slate-600 dark:text-slate-400">{a.content}</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Printable Certificate Modal */}
      {selectedCertificate && (
        <PrintCertificate
          certificate={{
            ...selectedCertificate,
            studentName: student.name,
            courseName: selectedCertificate.course?.name || 'Programming Python 3'
          }}
          onClose={() => setSelectedCertificate(null)}
        />
      )}
    </div>
  );
}
