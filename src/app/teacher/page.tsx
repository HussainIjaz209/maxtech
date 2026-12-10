'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { 
  Users, 
  Calendar, 
  Clock, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Eye, 
  Play, 
  X, 
  Lock, 
  Unlock, 
  UserCheck, 
  FileText,
  DollarSign,
  GraduationCap
} from 'lucide-react';

export default function TeacherPortalPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'students' | 'teach'>('dashboard');

  // Search & filter
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  // Teach modal video & materials
  const [activeTeachVideo, setActiveTeachVideo] = useState<{
    title: string;
    url?: string | null;
    description?: string | null;
    pdfUrl?: string | null;
    codeUrl?: string | null;
    assignmentUrl?: string | null;
  } | null>(null);

  // Attendance marking modal
  const [attendanceModalBatch, setAttendanceModalBatch] = useState<any | null>(null);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceTopic, setAttendanceTopic] = useState('');
  const [attendanceList, setAttendanceList] = useState<{ studentId: string; status: string; name: string }[]>([]);
  const [savingAttendance, setSavingAttendance] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/teacher/dashboard');
      if (res.status === 401 || res.status === 403) {
        window.location.href = '/login';
        return;
      }
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAttendanceModal = (batch: any) => {
    setAttendanceModalBatch(batch);
    setAttendanceList(
      (batch.students || []).map((s: any) => ({
        studentId: s.id,
        name: s.name,
        status: 'PRESENT'
      }))
    );
  };

  const submitAttendance = async () => {
    if (!attendanceModalBatch) return;
    try {
      setSavingAttendance(true);
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchId: attendanceModalBatch.batchId,
          date: attendanceDate,
          topic: attendanceTopic || 'Regular Class',
          attendanceList: attendanceList.map(a => ({
            studentId: a.studentId,
            status: a.status
          }))
        })
      });

      if (!res.ok) throw new Error('Failed to record attendance');
      alert('Attendance saved successfully!');
      setAttendanceModalBatch(null);
      fetchDashboard();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingAttendance(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const filteredStudents = (data?.myStudents || []).filter((s: any) => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.admissionNo.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.cellNo.includes(studentSearch)
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Teacher Welcome Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl mb-6 relative overflow-hidden">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-700/60 text-emerald-200 px-3 py-1 rounded-full">
                Instructor & Teacher Portal
              </span>
              <h1 className="text-2xl sm:text-3xl font-black mt-2">
                Welcome, {data?.teacher?.name || 'Instructor'}
              </h1>
              <p className="text-xs text-emerald-100/80 mt-1">
                Max Tech Computer Institute, Mingora Swat • Timetable, Students & Teaching Curriculum
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-4">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center min-w-[100px] border border-white/10">
                <div className="text-2xl font-black">{data?.stats?.totalStudents || 0}</div>
                <div className="text-[10px] uppercase font-bold text-emerald-200">My Students</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 text-center min-w-[100px] border border-white/10">
                <div className="text-2xl font-black">{data?.stats?.todayClassesCount || 0}</div>
                <div className="text-[10px] uppercase font-bold text-emerald-200">Today's Classes</div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Today's Classes & Timetable</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'students'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>My Students ({data?.myStudents?.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('teach')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'teach'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Teach from Materials</span>
          </button>
        </div>

        {/* 1. Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                <span>Today's Schedule & Classes</span>
              </h2>

              {(!data?.todayClasses || data.todayClasses.length === 0) ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  No classes scheduled for today on your timetable.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.todayClasses.map((cls: any, i: number) => (
                    <div 
                      key={i} 
                      className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-emerald-500 transition-all space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {cls.timeSlot}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {cls.studentCount} Students
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">{cls.name}</h3>
                        <p className="text-xs text-slate-500">{cls.courseName}</p>
                      </div>

                      <div className="pt-2 border-t flex items-center justify-between">
                        <button
                          onClick={() => openAttendanceModal(cls)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 flex items-center gap-1.5"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Mark Attendance</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. My Students Tab */}
        {activeTab === 'students' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Assigned Students
                </h2>
                <p className="text-xs text-slate-500">
                  Students enrolled in your courses and time slots. Click a student to see complete fee and curriculum access.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search student, roll #, phone..."
                  value={studentSearch}
                  onChange={e => setStudentSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                  <tr>
                    <th className="p-3">Roll #</th>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Enrolled Course(s)</th>
                    <th className="p-3">Fee Status</th>
                    <th className="p-3">Attendance</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No students found matching your search.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s: any) => {
                      const hasPendingFee = s.courses.some((c: any) => !c.feeStatus.isFullyPaid);
                      return (
                        <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="p-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {s.admissionNo}
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900 dark:text-white">{s.name}</div>
                            <div className="text-[11px] text-slate-400">S/O {s.fatherName} • {s.cellNo}</div>
                          </td>
                          <td className="p-3">
                            {s.courses.map((c: any, ci: number) => (
                              <div key={ci} className="mb-1">
                                <span className="font-semibold text-slate-800 dark:text-slate-200">{c.courseName}</span>
                                <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                  {c.timeSlot || 'Slot'}
                                </span>
                              </div>
                            ))}
                          </td>
                          <td className="p-3">
                            {hasPendingFee ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-amber-600 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full">
                                <AlertCircle className="w-3 h-3" />
                                <span>Fee Due</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Up to Date</span>
                              </span>
                            )}
                          </td>
                          <td className="p-3 font-semibold">
                            {s.attendance?.percentage || 100}%
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => setSelectedStudent(s)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold hover:bg-emerald-100 flex items-center gap-1 ml-auto"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Details</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. Teach From Materials Tab */}
        {activeTab === 'teach' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                Teach From Materials (Full Course Library)
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                As an instructor, you have full access to every module, lesson, and video in your courses to present and teach in the lab.
              </p>

              <div className="space-y-6">
                {(!data?.teachCourses || data.teachCourses.length === 0) ? (
                  <div className="text-center py-10 text-slate-400 text-xs">
                    No courses assigned yet.
                  </div>
                ) : (
                  data.teachCourses.map((c: any) => (
                    <div key={c.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 bg-slate-50 dark:bg-slate-800/40 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{c.name}</h3>
                          <span className="text-xs text-slate-500">Duration: {c.duration}</span>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {c.modules.length} Modules
                        </span>
                      </div>

                      <div className="space-y-3">
                        {c.modules.map((m: any) => (
                          <div key={m.id} className="bg-white dark:bg-slate-900 rounded-xl p-4 border text-xs space-y-2">
                            <div className="font-bold text-slate-800 dark:text-slate-200">
                              Month {m.monthNumber}: {m.title}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                              {m.lessons.map((l: any) => (
                                <div 
                                  key={l.id}
                                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-2"
                                >
                                  <div className="truncate">
                                    <div className="font-semibold truncate">{l.title}</div>
                                    <span className="text-[10px] text-slate-400">Class #{l.orderIndex}</span>
                                  </div>
                                  {(l.videoUrl || l.pdfUrl || l.codeUrl || l.assignmentUrl) ? (
                                    <button
                                      onClick={() => setActiveTeachVideo({
                                        title: l.title,
                                        url: l.videoUrl,
                                        description: l.description,
                                        pdfUrl: l.pdfUrl,
                                        codeUrl: l.codeUrl,
                                        assignmentUrl: l.assignmentUrl
                                      })}
                                      className="p-1.5 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 shrink-0"
                                      title="Open lesson & materials"
                                    >
                                      <Play className="w-3.5 h-3.5" />
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-slate-400">Empty</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Video & Materials Modal for Teach Mode */}
        {activeTeachVideo && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-slate-900 rounded-2xl overflow-hidden max-w-4xl w-full border border-slate-800 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
                <h3 className="font-bold text-sm truncate">{activeTeachVideo.title}</h3>
                <button 
                  onClick={() => setActiveTeachVideo(null)}
                  className="p-1 rounded-lg hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {activeTeachVideo.url && (
                <div className="aspect-video bg-black flex items-center justify-center">
                  <video 
                    src={activeTeachVideo.url.startsWith('/') ? activeTeachVideo.url : '/videos/python-class-01.mp4'} 
                    controls 
                    autoPlay 
                    className="w-full h-full"
                  />
                </div>
              )}
              {(activeTeachVideo.description || activeTeachVideo.pdfUrl || activeTeachVideo.codeUrl || activeTeachVideo.assignmentUrl) && (
                <div className="p-5 bg-slate-950 text-slate-200 space-y-3 text-xs">
                  {activeTeachVideo.description && (
                    <p className="text-slate-300 leading-relaxed">{activeTeachVideo.description}</p>
                  )}
                  {activeTeachVideo.pdfUrl && (
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <div className="font-bold text-emerald-400">Lecture Notes &amp; Study Material</div>
                      <div className="whitespace-pre-wrap text-slate-300 leading-relaxed">{activeTeachVideo.pdfUrl}</div>
                    </div>
                  )}
                  {activeTeachVideo.codeUrl && (
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <div className="font-bold text-purple-400">Practice Code / Examples</div>
                      <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-200 overflow-x-auto">{activeTeachVideo.codeUrl}</pre>
                    </div>
                  )}
                  {activeTeachVideo.assignmentUrl && (
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                      <div className="font-bold text-amber-400">Assignment / Lab Task</div>
                      <div className="whitespace-pre-wrap text-slate-300 leading-relaxed">{activeTeachVideo.assignmentUrl}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Student Detail Modal */}
        {selectedStudent && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
              
              <div className="flex items-start justify-between border-b pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {selectedStudent.name}
                    </h2>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {selectedStudent.admissionNo}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Father's Name: {selectedStudent.fatherName} • Phone: {selectedStudent.cellNo}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Course & Curriculum Access Breakdown */}
              <div className="space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  Course Progress & Materials Access
                </h3>

                {selectedStudent.courses.map((c: any, i: number) => (
                  <div key={i} className="p-4 rounded-2xl border bg-slate-50 dark:bg-slate-800/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{c.courseName}</h4>
                        <span className="text-xs text-slate-500">Time Slot: {c.timeSlot || 'Assigned'}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-bold text-emerald-600 block">
                          {c.unlockedCount} Lessons Unlocked
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {c.lockedCount} Lessons Locked
                        </span>
                      </div>
                    </div>

                    {/* Fee Status for this course */}
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border text-xs space-y-1">
                      <div className="flex justify-between font-semibold">
                        <span>Paid Months:</span>
                        <span className="text-emerald-600">{c.feeStatus.paidMonths} Months Paid</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Next Due Date:</span>
                        <span>
                          {c.feeStatus.nextDueDate 
                            ? new Date(c.feeStatus.nextDueDate).toLocaleDateString('en-GB') 
                            : 'Fully Paid'}
                        </span>
                      </div>
                      {c.feeStatus.nextDueAmount > 0 && (
                        <div className="flex justify-between text-rose-600 font-bold">
                          <span>Pending Fee:</span>
                          <span>Rs. {c.feeStatus.nextDueAmount.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Modules and Locked/Unlocked Badges */}
                    <div className="space-y-2">
                      {c.modules.map((m: any) => (
                        <div key={m.id} className="text-xs border rounded-lg p-2.5 bg-white dark:bg-slate-900">
                          <div className="font-bold mb-1 text-slate-700 dark:text-slate-300">
                            Month {m.monthNumber}: {m.title}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {m.lessons.map((l: any) => (
                              <span
                                key={l.id}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                                  l.isUnlocked
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                                }`}
                              >
                                {l.isUnlocked ? <Unlock className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                                <span>{l.title}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Attendance Record */}
              <div className="pt-2 border-t">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">
                  Attendance Record (Overall: {selectedStudent.attendance?.percentage || 100}%)
                </h3>
                <div className="max-h-40 overflow-y-auto space-y-1 text-xs">
                  {selectedStudent.attendance?.history.length === 0 ? (
                    <div className="text-slate-400">No attendance records logged yet.</div>
                  ) : (
                    selectedStudent.attendance.history.map((att: any, idx: number) => (
                      <div key={idx} className="flex justify-between p-2 rounded bg-slate-50 dark:bg-slate-800">
                        <span>{att.date ? new Date(att.date).toLocaleDateString('en-GB') : 'Date'} - {att.topic || 'Class'}</span>
                        <span className={`font-bold ${att.status === 'PRESENT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {att.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Mark Attendance Modal */}
        {attendanceModalBatch && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Mark Attendance: {attendanceModalBatch.name}
                </h3>
                <button
                  onClick={() => setAttendanceModalBatch(null)}
                  className="p-1 rounded text-slate-400 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-500 mb-1 block">Date</label>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={e => setAttendanceDate(e.target.value)}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 mb-1 block">Class Topic</label>
                  <input
                    type="text"
                    placeholder="e.g. Loops & Functions"
                    value={attendanceTopic}
                    onChange={e => setAttendanceTopic(e.target.value)}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 border-t pt-2">
                {attendanceList.map((st, i) => (
                  <div key={st.studentId} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
                    <span className="font-bold">{st.name}</span>
                    <div className="flex gap-1">
                      {['PRESENT', 'ABSENT', 'LATE', 'LEAVE'].map(stStatus => (
                        <button
                          key={stStatus}
                          type="button"
                          onClick={() => {
                            const updated = [...attendanceList];
                            updated[i].status = stStatus;
                            setAttendanceList(updated);
                          }}
                          className={`px-2 py-1 rounded text-[10px] font-bold ${
                            st.status === stStatus
                              ? stStatus === 'PRESENT'
                                ? 'bg-emerald-600 text-white'
                                : stStatus === 'ABSENT'
                                ? 'bg-rose-600 text-white'
                                : 'bg-amber-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {stStatus}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setAttendanceModalBatch(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitAttendance}
                  disabled={savingAttendance}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  {savingAttendance ? 'Saving...' : 'Save Attendance'}
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
