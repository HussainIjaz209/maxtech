'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import PrintAdmissionForm from '@/components/PrintAdmissionForm';
import PrintReceipt from '@/components/PrintReceipt';
import { 
  Users, 
  GraduationCap, 
  CreditCard, 
  Calendar, 
  TrendingUp, 
  PlusCircle, 
  Search, 
  CheckCircle2, 
  Clock, 
  Lock, 
  Unlock, 
  Printer, 
  BookOpen, 
  FileText, 
  Settings as SettingsIcon,
  Download,
  Upload,
  AlertCircle,
  Edit,
  Trash2,
  Award,
  Database,
  X,
  ExternalLink,
  Video,
  Code,
  FileSpreadsheet,
  Share2
} from 'lucide-react';

interface SlotOption {
  label: string;
  start: string;
  end: string;
  isFree: boolean;
  occupiedBy?: string | null;
}

export default function AdminDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'admission' | 'students' | 'courses' | 'fees' | 'timetable' | 'reports' | 'certificates' | 'teachers' | 'backup' | 'settings'
  >('overview');
  
  // Data states
  const [stats, setStats] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [teacherFreeSlots, setTeacherFreeSlots] = useState<SlotOption[]>([]);
  const [reportsData, setReportsData] = useState<any>(null);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Month selector for reports
  const [selectedReportMonth, setSelectedReportMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  // Selected Teacher for Timetable view
  const [selectedTimetableTeacher, setSelectedTimetableTeacher] = useState<string>('Engr. Tariq Khan');

  // Print modals
  const [printStudent, setPrintStudent] = useState<any>(null);
  const [printReceiptData, setPrintReceiptData] = useState<any>(null);

  // Admission success modal
  const [admissionResult, setAdmissionResult] = useState<any>(null);

  // 1. Admission Form State
  const [admissionForm, setAdmissionForm] = useState({
    name: '',
    fatherName: '',
    qualification: 'Intermediate / FSc',
    domicile: 'Swat',
    nicNo: '',
    gender: 'Male',
    cellNo: '',
    guardianCellNo: '',
    address: 'Mingora Swat, Khyber Pakhtunkhwa',
    photoUrl: '',
    durationType: 'Normal',
    session: '09:00 AM - 09:30 AM',
    assignedTeacher: 'Engr. Tariq Khan',
    paymentMethod: 'CASH',
    referenceNo: '',
    notes: '',
    receivedAmount: 0,
    selectedCourses: [2]
  });

  // 2. Student Edit Modal State
  const [editStudentModal, setEditStudentModal] = useState<any | null>(null);

  // 3. Enroll in New Course Modal State
  const [enrollModal, setEnrollModal] = useState<{
    isOpen: boolean;
    student: any | null;
    courseId: string;
    teacherName: string;
    timeSlot: string;
    freeSlots: SlotOption[];
    initialAmount: number;
    paymentMethod: string;
    referenceNo: string;
  }>({
    isOpen: false,
    student: null,
    courseId: '',
    teacherName: '',
    timeSlot: '',
    freeSlots: [],
    initialAmount: 0,
    paymentMethod: 'CASH',
    referenceNo: ''
  });

  // 4. Student Full Profile / Course History Drawer
  const [studentProfileModal, setStudentProfileModal] = useState<any | null>(null);

  // 5. Course Add/Edit Modal State
  const [courseModal, setCourseModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    courseNo?: number;
    name: string;
    duration: string;
    feeModel: string;
    feeAmount: number;
    status: string;
    description: string;
  }>({
    isOpen: false,
    isEdit: false,
    name: '',
    duration: '3 Months',
    feeModel: 'monthly',
    feeAmount: 6000,
    status: 'active',
    description: ''
  });

  // 5b. Course Syllabus, Modules & Lessons/Materials State
  const [selectedCourseForLessons, setSelectedCourseForLessons] = useState<any>(null);
  const [moduleForm, setModuleForm] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    title: string;
    monthNumber: number;
    description: string;
  }>({
    isOpen: false,
    isEdit: false,
    title: '',
    monthNumber: 1,
    description: ''
  });

  const [lessonForm, setLessonForm] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    moduleId: string;
    title: string;
    description: string;
    monthNumber: number;
    orderIndex: number;
    isDemo: boolean;
    videoUrl: string;
    durationMins: number;
    pdfUrl: string;
    codeUrl: string;
    assignmentUrl: string;
  }>({
    isOpen: false,
    isEdit: false,
    moduleId: '',
    title: '',
    description: '',
    monthNumber: 1,
    orderIndex: 1,
    isDemo: false,
    videoUrl: '',
    durationMins: 30,
    pdfUrl: '',
    codeUrl: '',
    assignmentUrl: ''
  });

  // 6. Fee Filter & Modals
  const [feeSearch, setFeeSearch] = useState('');
  const [feeFilterStatus, setFeeFilterStatus] = useState<'ALL' | 'PENDING' | 'PARTIAL' | 'PAID'>('ALL');

  const [paymentModal, setPaymentModal] = useState<{
    isOpen: boolean;
    studentId?: string;
    studentName?: string;
    admissionNo?: string;
    courseName?: string;
    installmentTitle?: string;
    installmentId?: string;
    maxDue?: number;
    amount: number;
    paymentMethod: string;
    referenceNo: string;
    notes: string;
  }>({
    isOpen: false,
    amount: 0,
    paymentMethod: 'CASH',
    referenceNo: '',
    notes: ''
  });
  const [savingPayment, setSavingPayment] = useState(false);

  const [overrideModal, setOverrideModal] = useState<{
    isOpen: boolean;
    enrollmentId?: string;
    studentName?: string;
    courseName?: string;
    monthNumber: number;
    reason: string;
  }>({
    isOpen: false,
    monthNumber: 2,
    reason: 'Financial hardship concession approved by Principal'
  });

  // 7. Certificate Add/Edit Modal State
  const [certModal, setCertModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    studentId: string;
    courseId: string;
    certificateNo: string;
    issueDate: string;
    grade: string;
    remarks: string;
  }>({
    isOpen: false,
    isEdit: false,
    studentId: '',
    courseId: '',
    certificateNo: '',
    issueDate: new Date().toISOString().split('T')[0],
    grade: 'A',
    remarks: 'Issued by Technical Board'
  });
  const [certSearch, setCertSearch] = useState('');

  // 8. Teacher Add/Edit Modal State
  const [teacherModal, setTeacherModal] = useState<{
    isOpen: boolean;
    isEdit: boolean;
    id?: string;
    name: string;
    email: string;
    phone: string;
    password?: string;
  }>({
    isOpen: false,
    isEdit: false,
    name: '',
    email: '',
    phone: '',
    password: ''
  });

  // 9. Backup & Restore State
  const [backupFile, setBackupFile] = useState<File | null>(null);
  const [restorePreview, setRestorePreview] = useState<any | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [restoreConfirmWord, setRestoreConfirmWord] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  // Batch / Timetable Slot Modal (supports create and reschedule/edit)
  const [batchModal, setBatchModal] = useState<{
    isOpen: boolean;
    isEdit?: boolean;
    batchId?: string;
    name: string;
    courseId: string;
    teacherName: string;
    startTime: string;
    endTime: string;
    daysOfWeek: string;
    maxStudents: number;
    error?: string;
  }>({
    isOpen: false,
    isEdit: false,
    name: '',
    courseId: '',
    teacherName: 'Engr. Tariq Khan',
    startTime: '10:00',
    endTime: '10:30',
    daysOfWeek: 'Mon,Tue,Wed,Thu,Fri,Sat',
    maxStudents: 15
  });

  // Search filter
  const [studentSearch, setStudentSearch] = useState('');

  // Settings state
  const [systemSettings, setSystemSettings] = useState<any>({});

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (activeTab === 'reports') {
      fetchReports(selectedReportMonth);
    }
  }, [selectedReportMonth, activeTab]);

  useEffect(() => {
    if (admissionForm.assignedTeacher) {
      loadTeacherSlots(admissionForm.assignedTeacher);
    }
  }, [admissionForm.assignedTeacher]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [userRes, studentsRes, coursesRes, batchesRes, reportsRes, settingsRes, teachersRes, certsRes] = await Promise.all([
        fetch('/api/auth/me').then(r => r.json()),
        fetch('/api/students').then(r => r.json()),
        fetch('/api/courses').then(r => r.json()),
        fetch('/api/batches').then(r => r.json()),
        fetch('/api/reports').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
        fetch('/api/teachers').then(r => r.json()),
        fetch('/api/certificates').then(r => r.json())
      ]);

      if (userRes.user) setCurrentUser(userRes.user);
      if (studentsRes.students) setStudents(studentsRes.students);
      if (coursesRes.courses) setCourses(coursesRes.courses);
      if (batchesRes.batches) setBatches(batchesRes.batches);
      if (reportsRes.summary) {
        setReportsData(reportsRes);
        setStats(reportsRes.summary);
      }
      if (settingsRes.settings) setSystemSettings(settingsRes.settings);
      if (teachersRes.teachers) {
        setTeachers(teachersRes.teachers);
        if (teachersRes.teachers.length > 0 && !teachersRes.teachers.some((t: any) => t.name === admissionForm.assignedTeacher)) {
          const firstTeacher = teachersRes.teachers[0].name;
          setAdmissionForm(prev => ({ ...prev, assignedTeacher: firstTeacher }));
          setSelectedTimetableTeacher(firstTeacher);
        }
      }
      if (certsRes.certificates) setCertificates(certsRes.certificates);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async (month: string) => {
    try {
      const res = await fetch(`/api/reports?month=${month}`);
      const data = await res.json();
      if (res.ok) {
        setReportsData(data);
        if (data.summary) setStats(data.summary);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadTeacherSlots = async (teacherName: string) => {
    try {
      const res = await fetch(`/api/teachers/slots?teacherName=${encodeURIComponent(teacherName)}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.freeSlots)) {
        const slots: SlotOption[] = data.freeSlots.map((s: any) =>
          typeof s === 'string'
            ? { label: s, start: s, end: s, isFree: true }
            : s
        );
        setTeacherFreeSlots(slots);
        if (slots.length > 0) {
          setAdmissionForm(prev => ({ ...prev, session: slots[0].label }));
        } else {
          setAdmissionForm(prev => ({ ...prev, session: '' }));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Refresh selected course syllabus drawer
  const refreshCourseSyllabus = async (courseId: string) => {
    const res = await fetch(`/api/courses/${courseId}`);
    const data = await res.json();
    if (res.ok && data.course) {
      setSelectedCourseForLessons(data.course);
    }
  };

  // Live calculation of initial deposit for admission
  const selectedCourseObjs = courses.filter(c => admissionForm.selectedCourses.includes(c.courseNo));
  const coursesFirstMonthFeeSum = selectedCourseObjs.reduce((acc, c) => acc + (c.feeAmount || 0), 0);
  const admissionFeeAmount = 1000;
  const autoCalculatedTotalDeposit = coursesFirstMonthFeeSum + admissionFeeAmount;

  // Handle Admission Form Submission
  const handleAdmissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedCourseIds = selectedCourseObjs.map(c => c.id);

      if (selectedCourseIds.length === 0) {
        alert('Please select at least one course for admission.');
        return;
      }

      const received = admissionForm.receivedAmount > 0 
        ? Number(admissionForm.receivedAmount) 
        : autoCalculatedTotalDeposit;

      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...admissionForm,
          initialPaymentAmount: received,
          admissionFee: admissionFeeAmount,
          courseIds: selectedCourseIds
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admission failed');

      setAdmissionResult(data);
      // Reset basic personal fields
      setAdmissionForm(prev => ({
        ...prev,
        name: '',
        fatherName: '',
        nicNo: '',
        cellNo: '',
        guardianCellNo: '',
        referenceNo: '',
        receivedAmount: 0
      }));
      fetchInitialData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  // Handle Student Profile Update (Edit Student)
  const handleEditStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudentModal) return;
    try {
      const res = await fetch(`/api/students/${editStudentModal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editStudentModal)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');

      alert('Student record updated successfully!');
      setEditStudentModal(null);
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Open Re-enrollment Modal (Fix: store freeSlots as SlotOption[] & timeSlot as string!)
  const openEnrollModal = async (student: any) => {
    const defaultTeacher = teachers[0]?.name || 'Engr. Tariq Khan';
    let freeSlots: SlotOption[] = [];
    try {
      const res = await fetch(`/api/teachers/slots?teacherName=${encodeURIComponent(defaultTeacher)}`);
      const data = await res.json();
      if (Array.isArray(data.freeSlots)) {
        freeSlots = data.freeSlots.map((s: any) =>
          typeof s === 'string' ? { label: s, start: s, end: s, isFree: true } : s
        );
      }
    } catch (e) {}

    const firstCourse = courses.find(c => c.status === 'active') || courses[0];
    setEnrollModal({
      isOpen: true,
      student,
      courseId: firstCourse?.id || '',
      teacherName: defaultTeacher,
      timeSlot: freeSlots[0]?.label || '09:00 AM - 09:30 AM',
      freeSlots,
      initialAmount: firstCourse?.feeAmount || 6000,
      paymentMethod: 'CASH',
      referenceNo: ''
    });
  };

  // Submit Re-enrollment
  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollModal.student) return;
    try {
      const res = await fetch(`/api/students/${enrollModal.student.id}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseIds: [enrollModal.courseId],
          assignedTeacher: enrollModal.teacherName,
          timeSlot: enrollModal.timeSlot,
          initialPaymentAmount: Number(enrollModal.initialAmount),
          paymentMethod: enrollModal.paymentMethod,
          referenceNo: enrollModal.referenceNo
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Enrollment failed');

      alert(`Student enrolled in new course!${data.receiptNo ? ` Receipt: ${data.receiptNo}` : ''}`);
      setEnrollModal({ ...enrollModal, isOpen: false });
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Mark Course Completed
  const handleMarkCourseCompleted = async (enrollmentId: string) => {
    if (!confirm('Are you sure you want to mark this course enrollment as COMPLETED?')) return;
    try {
      const res = await fetch(`/api/enrollments/${enrollmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update enrollment');

      alert('Course marked as completed!');
      if (studentProfileModal) {
        const updatedEnrollments = studentProfileModal.enrollments.map((e: any) => 
          e.id === enrollmentId ? { ...e, status: 'completed', completedAt: new Date().toISOString() } : e
        );
        setStudentProfileModal({ ...studentProfileModal, enrollments: updatedEnrollments });
      }
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Record Fee Payment Submit
  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModal.studentId || Number(paymentModal.amount) <= 0) {
      alert('Please enter a valid payment amount greater than 0.');
      return;
    }

    try {
      setSavingPayment(true);
      const res = await fetch('/api/fees/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: paymentModal.studentId,
          installmentId: paymentModal.installmentId,
          amount: Number(paymentModal.amount),
          paymentMethod: paymentModal.paymentMethod,
          referenceNo: paymentModal.referenceNo,
          notes: paymentModal.notes
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record payment');

      setPaymentModal({ ...paymentModal, isOpen: false });

      // Show printable fee receipt immediately
      setPrintReceiptData({
        receiptNo: data.receiptNo,
        studentName: paymentModal.studentName || data.payment?.student?.name || 'Student',
        admissionNo: paymentModal.admissionNo || data.payment?.student?.admissionNo || 'N/A',
        courseName: paymentModal.courseName || data.courseName || 'Course Fee',
        amount: Number(paymentModal.amount),
        paymentMethod: paymentModal.paymentMethod,
        referenceNo: paymentModal.referenceNo,
        paymentDate: new Date(),
        receivedBy: currentUser?.name || 'Admin',
        notes: paymentModal.notes || paymentModal.installmentTitle
      });

      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingPayment(false);
    }
  };

  // Manual Unlock Override Submit
  const handleManualOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideModal.enrollmentId) return;
    try {
      const res = await fetch('/api/fees/override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enrollmentId: overrideModal.enrollmentId,
          monthNumber: Number(overrideModal.monthNumber),
          isUnlocked: true,
          reason: overrideModal.reason
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Override failed');

      alert(`Month ${overrideModal.monthNumber} unlocked manually for ${overrideModal.studentName}!`);
      setOverrideModal({ ...overrideModal, isOpen: false });
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Course Add/Edit Submit
  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = courseModal.isEdit ? 'PUT' : 'POST';
      const url = courseModal.isEdit ? `/api/courses/${courseModal.id}` : '/api/courses';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: courseModal.name,
          duration: courseModal.duration,
          feeModel: courseModal.feeModel,
          feeAmount: Number(courseModal.feeAmount),
          status: courseModal.status,
          description: courseModal.description
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Course operation failed');

      alert(`Course ${courseModal.isEdit ? 'updated' : 'created'} successfully!`);
      setCourseModal({ ...courseModal, isOpen: false });
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Course Delete
  const handleCourseDelete = async (courseId: string, courseName: string) => {
    if (!confirm(`Are you sure you want to delete course "${courseName}"?`)) return;
    try {
      const res = await fetch(`/api/courses/${courseId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete course');

      alert('Course deleted successfully.');
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Toggle Course Active Status
  const handleToggleCourseStatus = async (course: any) => {
    const newStatus = course.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await fetch(`/api/courses/${course.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error('Status update failed');
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Module Add / Edit / Delete
  const handleModuleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseForLessons) return;
    try {
      const method = moduleForm.isEdit ? 'PUT' : 'POST';
      const res = await fetch('/api/modules', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: moduleForm.id,
          courseId: selectedCourseForLessons.id,
          title: moduleForm.title,
          monthNumber: Number(moduleForm.monthNumber),
          description: moduleForm.description
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Module save failed');

      setModuleForm({ isOpen: false, isEdit: false, title: '', monthNumber: 1, description: '' });
      await refreshCourseSyllabus(selectedCourseForLessons.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleModuleDelete = async (moduleId: string, title: string) => {
    if (!confirm(`Delete module "${title}" and ALL lessons/materials inside it?`)) return;
    try {
      const res = await fetch(`/api/modules?id=${moduleId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete module');
      if (selectedCourseForLessons) {
        await refreshCourseSyllabus(selectedCourseForLessons.id);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Lesson & Material Add / Edit / Delete
  const handleLessonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseForLessons) return;
    try {
      const method = lessonForm.isEdit ? 'PUT' : 'POST';
      const res = await fetch('/api/lessons', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lessonForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Material save failed');

      setLessonForm({ ...lessonForm, isOpen: false });
      await refreshCourseSyllabus(selectedCourseForLessons.id);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLessonDelete = async (lessonId: string, title: string) => {
    if (!confirm(`Remove material/lesson "${title}"?`)) return;
    try {
      const res = await fetch(`/api/lessons?id=${lessonId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete material');
      if (selectedCourseForLessons) {
        await refreshCourseSyllabus(selectedCourseForLessons.id);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Certificate Form Submit
  const handleCertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = certModal.isEdit ? 'PUT' : 'POST';
      const res = await fetch('/api/certificates', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(certModal)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Certificate save failed');

      alert(`Certificate record ${certModal.isEdit ? 'updated' : 'recorded'} successfully!`);
      setCertModal({ ...certModal, isOpen: false });
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Certificate Delete
  const handleCertDelete = async (id: string, certNo: string) => {
    if (!confirm(`Are you sure you want to delete certificate ${certNo}?`)) return;
    try {
      const res = await fetch(`/api/certificates?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Teacher Create/Edit Submit
  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = teacherModal.isEdit ? 'PUT' : 'POST';
      const res = await fetch('/api/teachers', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(teacherModal)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Teacher save failed');

      alert(`Teacher account ${teacherModal.isEdit ? 'updated' : 'created'} successfully!`);
      setTeacherModal({ ...teacherModal, isOpen: false });
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Toggle Teacher Active Status
  const handleToggleTeacherStatus = async (teacher: any) => {
    try {
      const res = await fetch('/api/teachers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: teacher.id,
          isActive: !teacher.isActive
        })
      });
      if (!res.ok) throw new Error('Failed to toggle status');
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Timetable Batch Form Submit (Create & Reschedule)
  const handleBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = batchModal.isEdit ? 'PUT' : 'POST';
      const res = await fetch('/api/batches', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchId: batchModal.batchId,
          name: batchModal.name,
          courseId: batchModal.courseId,
          teacherName: batchModal.teacherName,
          startTime: batchModal.startTime,
          endTime: batchModal.endTime,
          daysOfWeek: batchModal.daysOfWeek,
          maxStudents: batchModal.maxStudents
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Batch operation failed');

      alert(batchModal.isEdit ? 'Class slot rescheduled!' : 'Class slot / Batch scheduled successfully!');
      setBatchModal({ ...batchModal, isOpen: false });
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Cancel Batch
  const handleCancelBatch = async (batchId: string) => {
    if (!confirm('Are you sure you want to cancel and deactivate this scheduled class?')) return;
    try {
      const res = await fetch('/api/batches', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batchId, isActive: false })
      });
      if (!res.ok) throw new Error('Failed to cancel batch');
      alert('Class cancelled.');
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handle Backup Validation & Preview
  const handleBackupPreview = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('mode', 'preview');

      const res = await fetch('/api/backup/restore', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to inspect backup file');

      setRestorePreview(data);
    } catch (err: any) {
      alert(err.message);
      setBackupFile(null);
    }
  };

  // Handle Restore Execution
  const handleExecuteRestore = async () => {
    if (!backupFile) return;
    if (restoreMode === 'replace' && restoreConfirmWord !== 'CONFIRM_RESTORE') {
      alert('You must type CONFIRM_RESTORE to perform a full database replacement.');
      return;
    }

    try {
      setIsRestoring(true);
      const formData = new FormData();
      formData.append('file', backupFile);
      formData.append('mode', restoreMode);
      formData.append('confirmWord', restoreConfirmWord);

      const res = await fetch('/api/backup/restore', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Restore failed');

      alert(data.message || 'System restored successfully!');
      setRestorePreview(null);
      setBackupFile(null);
      setRestoreConfirmWord('');
      fetchInitialData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsRestoring(false);
    }
  };

  // Filtered Students list
  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.admissionNo.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.cellNo.includes(studentSearch) ||
    s.nicNo.includes(studentSearch)
  );

  // Filtered Certificates list
  const filteredCertificates = certificates.filter(c =>
    c.certificateNo.toLowerCase().includes(certSearch.toLowerCase()) ||
    c.student?.name.toLowerCase().includes(certSearch.toLowerCase()) ||
    c.student?.admissionNo.toLowerCase().includes(certSearch.toLowerCase()) ||
    c.course?.name.toLowerCase().includes(certSearch.toLowerCase())
  );

  // Filtered Enrollments for Fee Ledger
  const feeEnrollmentCards = students.flatMap(student =>
    (student.enrollments || []).map((enrollment: any) => {
      const installments = enrollment.feePlan?.installments || [];
      const totalBilled = installments.reduce((sum: number, i: any) => sum + (i.amount || 0), 0);
      const totalPaid = installments.reduce((sum: number, i: any) => sum + (i.paidAmount || 0), 0);
      const totalDue = Math.max(0, totalBilled - totalPaid);
      const hasPartial = installments.some((i: any) => i.status === 'PARTIAL');
      return {
        student,
        enrollment,
        installments,
        totalBilled,
        totalPaid,
        totalDue,
        hasPartial
      };
    })
  ).filter(card => {
    const q = feeSearch.trim().toLowerCase();
    const matchesSearch = !q ||
      card.student.name.toLowerCase().includes(q) ||
      card.student.admissionNo.toLowerCase().includes(q) ||
      card.student.cellNo.includes(q) ||
      card.enrollment.course?.name.toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (feeFilterStatus === 'PENDING') return card.totalDue > 0;
    if (feeFilterStatus === 'PARTIAL') return card.hasPartial;
    if (feeFilterStatus === 'PAID') return card.totalDue === 0;
    return true;
  });

  if (loading && students.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      <Header user={currentUser} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex items-center space-x-1 sm:space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-6 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'admission', label: 'New Admission', icon: PlusCircle, highlight: true },
            { id: 'students', label: 'Students Directory', icon: Users },
            { id: 'courses', label: `Courses (${courses.length})`, icon: BookOpen },
            { id: 'fees', label: 'Fee Ledger & Overrides', icon: CreditCard },
            { id: 'timetable', label: 'Class Timetable', icon: Calendar },
            { id: 'reports', label: 'Financial Reports', icon: FileText },
            { id: 'certificates', label: 'Certificates Record', icon: Award },
            { id: 'teachers', label: 'Teacher Accounts', icon: GraduationCap },
            { id: 'backup', label: 'Backup & Restore', icon: Database },
            { id: 'settings', label: 'Settings', icon: SettingsIcon }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : tab.highlight
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs text-slate-500 font-bold uppercase">Total Admitted Students</span>
                <div className="text-2xl font-black mt-2 text-slate-900 dark:text-white">
                  {stats?.totalStudents || students.length}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs text-slate-500 font-bold uppercase">Total Courses</span>
                <div className="text-2xl font-black mt-2 text-emerald-600">
                  {courses.length}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs text-slate-500 font-bold uppercase">Total Fee Collection</span>
                <div className="text-2xl font-black mt-2 text-emerald-600 font-mono">
                  Rs. {stats?.totalRevenue?.toLocaleString() || '0'}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-xs text-slate-500 font-bold uppercase">Pending Dues</span>
                <div className="text-2xl font-black mt-2 text-rose-600 font-mono">
                  Rs. {stats?.totalPendingDues?.toLocaleString() || '0'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center justify-between">
                  <span>Quick Actions</span>
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <button 
                    onClick={() => setActiveTab('admission')}
                    className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold hover:bg-emerald-100 flex items-center gap-2"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Admit New Student</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('fees')}
                    className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold hover:bg-amber-100 flex items-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Collect Monthly Fee</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('timetable')}
                    className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-800 dark:text-blue-300 font-bold hover:bg-blue-100 flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Timetable & Slots</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('backup')}
                    className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-200 flex items-center gap-2"
                  >
                    <Database className="w-4 h-4" />
                    <span>Full Excel Backup</span>
                  </button>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Active Teachers</h3>
                <div className="space-y-2 text-xs">
                  {teachers.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{t.name}</span>
                        <div className="text-[10px] text-slate-500">{t.email} • {t.phone}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${t.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {t.isActive ? 'Active Instructor' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. ADMISSION FORM TAB */}
        {activeTab === 'admission' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Digital Student Admission Form
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Multi-course enrollment with auto-calculated initial deposit and dynamic teacher free slots.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    One-Time Admission Fee: Rs. 1,000
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleAdmissionSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={admissionForm.name}
                    onChange={e => setAdmissionForm({ ...admissionForm, name: e.target.value })}
                    placeholder="e.g. MUHAMMAD BILAL"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 uppercase focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Father's Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={admissionForm.fatherName}
                    onChange={e => setAdmissionForm({ ...admissionForm, fatherName: e.target.value })}
                    placeholder="e.g. Abdul Karim"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Qualification
                  </label>
                  <input
                    type="text"
                    value={admissionForm.qualification}
                    onChange={e => setAdmissionForm({ ...admissionForm, qualification: e.target.value })}
                    placeholder="e.g. FSc Pre-Engineering / Matric"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Domicile
                  </label>
                  <input
                    type="text"
                    value={admissionForm.domicile}
                    onChange={e => setAdmissionForm({ ...admissionForm, domicile: e.target.value })}
                    placeholder="e.g. Swat"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    NIC / Form B No. *
                  </label>
                  <input
                    type="text"
                    required
                    value={admissionForm.nicNo}
                    onChange={e => setAdmissionForm({ ...admissionForm, nicNo: e.target.value })}
                    placeholder="15602-XXXXXXX-X"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Gender
                  </label>
                  <select
                    value={admissionForm.gender}
                    onChange={e => setAdmissionForm({ ...admissionForm, gender: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Cell No. (WhatsApp) *
                  </label>
                  <input
                    type="text"
                    required
                    value={admissionForm.cellNo}
                    onChange={e => setAdmissionForm({ ...admissionForm, cellNo: e.target.value })}
                    placeholder="0345-XXXXXXX"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Father's / Guardian Cell No.
                  </label>
                  <input
                    type="text"
                    value={admissionForm.guardianCellNo}
                    onChange={e => setAdmissionForm({ ...admissionForm, guardianCellNo: e.target.value })}
                    placeholder="0346-XXXXXXX"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Residential Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={admissionForm.address}
                    onChange={e => setAdmissionForm({ ...admissionForm, address: e.target.value })}
                    placeholder="Street, Mohallah, Mingora Swat"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Teacher & Free Slots Dropdowns */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Assigned Teacher *
                  </label>
                  <select
                    value={admissionForm.assignedTeacher}
                    onChange={e => {
                      const tName = e.target.value;
                      setAdmissionForm({ ...admissionForm, assignedTeacher: tName });
                      loadTeacherSlots(tName);
                    }}
                    className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                  >
                    {teachers.map(t => (
                      <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Class Time Slot (Teacher's Free Slots) *
                  </label>
                  <select
                    value={admissionForm.session}
                    onChange={e => setAdmissionForm({ ...admissionForm, session: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-emerald-700 dark:text-emerald-300"
                  >
                    {teacherFreeSlots.length === 0 ? (
                      <option value="">No free slots available for this teacher</option>
                    ) : (
                      teacherFreeSlots.map(slot => (
                        <option key={slot.start} value={slot.label}>
                          {slot.label}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Duration Model
                  </label>
                  <select
                    value={admissionForm.durationType}
                    onChange={e => setAdmissionForm({ ...admissionForm, durationType: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Normal">Normal Duration</option>
                    <option value="Fast Track">Fast Track</option>
                  </select>
                </div>
              </div>

              {/* Course Selection Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Select Course(s) – Check all that apply *
                  </label>
                  <span className="text-xs text-emerald-600 font-bold">
                    {admissionForm.selectedCourses.length} course(s) selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  {courses.filter(c => c.status === 'active').map(course => {
                    const isChecked = admissionForm.selectedCourses.includes(course.courseNo);
                    return (
                      <label
                        key={course.courseNo}
                        className={`flex items-start p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                          isChecked
                            ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setAdmissionForm({
                                ...admissionForm,
                                selectedCourses: [...admissionForm.selectedCourses, course.courseNo]
                              });
                            } else {
                              setAdmissionForm({
                                ...admissionForm,
                                selectedCourses: admissionForm.selectedCourses.filter(no => no !== course.courseNo)
                              });
                            }
                          }}
                          className="mt-0.5 mr-2 rounded text-emerald-600"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <span>#{course.courseNo} {course.name}</span>
                            <span className="font-mono font-bold">Rs. {course.feeAmount?.toLocaleString()}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">{course.duration} ({course.feeModel.replace('_', ' ')})</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Live Initial Deposit Auto-Calculation Breakdown */}
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-900 dark:text-emerald-200">
                  Initial Deposit Breakdown (Live Auto-Calculated)
                </h4>

                <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {selectedCourseObjs.map(c => (
                    <div key={c.id} className="flex justify-between border-b border-emerald-200/50 pb-1">
                      <span>Course #{c.courseNo}: {c.name} ({c.feeModel === 'lump_sum' ? 'Lump Sum / 1st Installment' : '1st Month Fee'})</span>
                      <span className="font-mono font-semibold">Rs. {c.feeAmount.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-b border-emerald-200/50 pb-1 font-semibold text-emerald-800 dark:text-emerald-300">
                    <span>One-Time Non-Refundable Admission Fee:</span>
                    <span className="font-mono">Rs. {admissionFeeAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-1 text-sm font-bold text-emerald-900 dark:text-emerald-100">
                    <span>Total Deposit Required:</span>
                    <span className="font-mono text-base">Rs. {autoCalculatedTotalDeposit.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Actual Amount Received (PKR) *
                    </label>
                    <input
                      type="number"
                      placeholder={String(autoCalculatedTotalDeposit)}
                      value={admissionForm.receivedAmount || ''}
                      onChange={e => setAdmissionForm({ ...admissionForm, receivedAmount: Number(e.target.value) })}
                      className="w-full p-2.5 rounded-lg border font-mono font-bold text-sm bg-white dark:bg-slate-800"
                    />
                    <span className="text-[10px] text-slate-500">
                      Leave empty or enter full Rs. {autoCalculatedTotalDeposit.toLocaleString()}. Entering less stores shortfall as partial payment.
                    </span>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={admissionForm.paymentMethod}
                      onChange={e => setAdmissionForm({ ...admissionForm, paymentMethod: e.target.value })}
                      className="w-full p-2.5 rounded-lg border bg-white dark:bg-slate-800"
                    >
                      <option value="CASH">Cash</option>
                      <option value="JAZZCASH">JazzCash</option>
                      <option value="EASYPAISA">EasyPaisa</option>
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Reference / Trans ID
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TXN-948123 (Optional)"
                      value={admissionForm.referenceNo}
                      onChange={e => setAdmissionForm({ ...admissionForm, referenceNo: e.target.value })}
                      className="w-full p-2.5 rounded-lg border bg-white dark:bg-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="text-right pt-2">
                <button
                  type="submit"
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-600/30 transition-all"
                >
                  Complete Admission & Generate Slip
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 3. STUDENTS DIRECTORY TAB (No Pay Fee button; Edit, History, + Enroll Course) */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by Name, Roll No, Phone, CNIC..."
                  value={studentSearch}
                  onChange={e => setStudentSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('admission')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Admit Student</span>
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold">
                  <tr>
                    <th className="py-3 px-4">Admission No</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Father Name</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Course(s)</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.map(student => (
                    <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {student.admissionNo}
                      </td>
                      <td className="py-3.5 px-4">
                        <button 
                          onClick={() => setStudentProfileModal(student)}
                          className="font-bold text-slate-900 dark:text-white hover:underline text-left"
                        >
                          {student.name}
                        </button>
                        <div className="text-[10px] text-slate-500">{student.user?.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        {student.fatherName}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <div>{student.cellNo}</div>
                        <div className="text-[10px] text-slate-400">{student.domicile}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {student.enrollments?.map((e: any) => (
                            <div key={e.id} className="flex items-center gap-1.5">
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {e.course?.name}
                              </span>
                              <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                                e.status === 'completed'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              }`}>
                                {e.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          student.status === 'ACTIVE' 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {student.status || 'ACTIVE'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setPrintStudent(student)}
                          title="Print Admission Slip"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => setStudentProfileModal(student)}
                          title="Full Course History & Profile"
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px]"
                        >
                          History
                        </button>

                        <button
                          onClick={() => setEditStudentModal({ ...student })}
                          title="Edit Student Admission Data"
                          className="px-2 py-1 rounded-lg bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-300 hover:bg-blue-100 font-bold text-[11px]"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => openEnrollModal(student)}
                          title="Enroll in New Course"
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]"
                        >
                          + Enroll Course
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. COURSES CATALOG & MATERIALS TAB */}
        {activeTab === 'courses' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Max Tech Official Course Catalog ({courses.length} Courses)
                </h3>
                <p className="text-xs text-slate-500">
                  Manage courses, fee plans, student counts, and add/edit/delete syllabus modules, videos, and materials.
                </p>
              </div>

              <button
                onClick={() => setCourseModal({
                  isOpen: true,
                  isEdit: false,
                  name: '',
                  duration: '3 Months',
                  feeModel: 'monthly',
                  feeAmount: 6000,
                  status: 'active',
                  description: ''
                })}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add New Course</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {courses.map(course => (
                <div
                  key={course.id}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded">
                        #{course.courseNo}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {course.name}
                      </h4>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                      {course.feeAmount > 0 ? `Rs. ${course.feeAmount.toLocaleString()}` : 'Custom'}
                    </span>
                  </div>

                  {/* Student Counts (Active & Total) */}
                  <div className="flex gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px]">
                      {course.activeEnrollmentsCount ?? 0} Active Students
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-medium text-[10px]">
                      {course.totalEnrollmentsCount ?? 0} Total Enrolled
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {course.description || 'Comprehensive practical skills training with labs and final certification.'}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Duration: <strong>{course.duration}</strong></span>
                    <span className={`capitalize font-bold ${course.status === 'active' ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {course.status}
                    </span>
                  </div>

                  {/* Course Action Buttons */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <button
                      onClick={() => refreshCourseSyllabus(course.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 hover:bg-emerald-100 font-bold text-[11px]"
                    >
                      Manage Materials & Lessons
                    </button>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleToggleCourseStatus(course)}
                        title={course.status === 'active' ? 'Deactivate course' : 'Activate course'}
                        className="px-2 py-1 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                      >
                        {course.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => setCourseModal({
                          isOpen: true,
                          isEdit: true,
                          id: course.id,
                          name: course.name,
                          duration: course.duration,
                          feeModel: course.feeModel,
                          feeAmount: course.feeAmount,
                          status: course.status,
                          description: course.description || ''
                        })}
                        className="p-1 rounded bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 hover:bg-blue-100"
                        title="Edit Course"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleCourseDelete(course.id, course.name)}
                        className="p-1 rounded bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 hover:bg-rose-100"
                        title="Delete Course (Blocked if students enrolled)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Course Materials, Modules & Lessons Manager Modal */}
            {selectedCourseForLessons && (
              <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl my-auto max-h-[92vh] overflow-y-auto space-y-5">
                  <div className="flex items-start justify-between border-b pb-3">
                    <div>
                      <span className="text-xs font-mono text-emerald-600 font-bold">
                        Course #{selectedCourseForLessons.courseNo} • Curriculum & Materials Manager
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {selectedCourseForLessons.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {selectedCourseForLessons.duration} • Fee: Rs. {selectedCourseForLessons.feeAmount?.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setModuleForm({
                          isOpen: true,
                          isEdit: false,
                          title: '',
                          monthNumber: (selectedCourseForLessons.modules?.length || 0) + 1,
                          description: ''
                        })}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Module</span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedCourseForLessons(null);
                          setModuleForm({ ...moduleForm, isOpen: false });
                          setLessonForm({ ...lessonForm, isOpen: false });
                        }}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Add/Edit Module Form */}
                  {moduleForm.isOpen && (
                    <form onSubmit={handleModuleSubmit} className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/30 space-y-3 text-xs">
                      <div className="flex items-center justify-between font-bold text-emerald-900 dark:text-emerald-200">
                        <span>{moduleForm.isEdit ? 'Edit Module' : 'New Module'}</span>
                        <button type="button" onClick={() => setModuleForm({ ...moduleForm, isOpen: false })} className="text-slate-400">Cancel</button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            required
                            placeholder="Module Title (e.g. Month 1: Core Basics)"
                            value={moduleForm.title}
                            onChange={e => setModuleForm({ ...moduleForm, title: e.target.value })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800"
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            min={1}
                            required
                            placeholder="Month #"
                            value={moduleForm.monthNumber}
                            onChange={e => setModuleForm({ ...moduleForm, monthNumber: Number(e.target.value) })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800 font-mono"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Short module description (optional)"
                        value={moduleForm.description}
                        onChange={e => setModuleForm({ ...moduleForm, description: e.target.value })}
                        className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800"
                      />
                      <div className="text-right">
                        <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">
                          {moduleForm.isEdit ? 'Update Module' : 'Save Module'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Inline Add/Edit Lesson/Material Form */}
                  {lessonForm.isOpen && (
                    <form onSubmit={handleLessonSubmit} className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 dark:bg-blue-950/30 space-y-3 text-xs">
                      <div className="flex items-center justify-between font-bold text-blue-900 dark:text-blue-200">
                        <span>{lessonForm.isEdit ? 'Edit Lesson & Material' : 'Add New Lesson / Material'}</span>
                        <button type="button" onClick={() => setLessonForm({ ...lessonForm, isOpen: false })} className="text-slate-400">Cancel</button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <div className="sm:col-span-2">
                          <label className="font-bold block mb-0.5">Lesson Title *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Class 01: Variables & Input"
                            value={lessonForm.title}
                            onChange={e => setLessonForm({ ...lessonForm, title: e.target.value })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-0.5">Month # *</label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={lessonForm.monthNumber}
                            onChange={e => setLessonForm({ ...lessonForm, monthNumber: Number(e.target.value) })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800 font-mono"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-0.5">Lesson Order #</label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={lessonForm.orderIndex}
                            onChange={e => setLessonForm({ ...lessonForm, orderIndex: Number(e.target.value) })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800 font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="font-bold block mb-0.5">Unlisted YouTube Link / Video URL</label>
                          <input
                            type="text"
                            placeholder="https://youtu.be/... or /videos/class.mp4"
                            value={lessonForm.videoUrl}
                            onChange={e => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-0.5">Duration (Minutes)</label>
                          <input
                            type="number"
                            min={1}
                            value={lessonForm.durationMins}
                            onChange={e => setLessonForm({ ...lessonForm, durationMins: Number(e.target.value) })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800 font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="font-bold block mb-0.5">Lecture Notes / Slides Text</label>
                          <textarea
                            rows={4}
                            placeholder="Write detailed lecture notes, key points, or explanations here for students to read under the video..."
                            value={lessonForm.pdfUrl}
                            onChange={e => setLessonForm({ ...lessonForm, pdfUrl: e.target.value })}
                            className="w-full p-2.5 rounded-lg border bg-white dark:bg-slate-800 leading-relaxed"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-0.5">Practice Code / Examples Text</label>
                          <textarea
                            rows={4}
                            placeholder="Paste code snippets, terminal commands, or step-by-step practice examples..."
                            value={lessonForm.codeUrl}
                            onChange={e => setLessonForm({ ...lessonForm, codeUrl: e.target.value })}
                            className="w-full p-2.5 rounded-lg border bg-white dark:bg-slate-800 font-mono text-[11px] leading-relaxed"
                          />
                        </div>
                        <div>
                          <label className="font-bold block mb-0.5">Assignment / Homework Instructions</label>
                          <textarea
                            rows={3}
                            placeholder="Write the student assignment, lab task, or submission instructions..."
                            value={lessonForm.assignmentUrl}
                            onChange={e => setLessonForm({ ...lessonForm, assignmentUrl: e.target.value })}
                            className="w-full p-2.5 rounded-lg border bg-white dark:bg-slate-800 leading-relaxed"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            placeholder="Lesson description / notes (optional)"
                            value={lessonForm.description}
                            onChange={e => setLessonForm({ ...lessonForm, description: e.target.value })}
                            className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800"
                          />
                        </div>
                        <label className="flex items-center gap-2 font-bold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={lessonForm.isDemo}
                            onChange={e => setLessonForm({ ...lessonForm, isDemo: e.target.checked })}
                          />
                          <span>Free Demo Lesson</span>
                        </label>
                      </div>

                      <div className="text-right">
                        <button type="submit" className="px-5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold">
                          {lessonForm.isEdit ? 'Save Changes' : 'Add Material'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Existing Modules & Lessons List */}
                  <div className="space-y-3">
                    {(!selectedCourseForLessons.modules || selectedCourseForLessons.modules.length === 0) ? (
                      <div className="p-8 text-center border-2 border-dashed rounded-2xl text-xs text-slate-400">
                        No modules or materials added to this course yet. Click <strong>+ Add Module</strong> above to start adding lessons, YouTube videos, PDFs, and code files.
                      </div>
                    ) : (
                      selectedCourseForLessons.modules.map((m: any) => (
                        <div key={m.id} className="p-4 border rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] mr-2">
                                Month {m.monthNumber}
                              </span>
                              <span className="font-bold text-sm text-slate-900 dark:text-white">{m.title}</span>
                              {m.description && <p className="text-[11px] text-slate-500 mt-0.5">{m.description}</p>}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => setLessonForm({
                                  isOpen: true,
                                  isEdit: false,
                                  moduleId: m.id,
                                  title: '',
                                  description: '',
                                  monthNumber: m.monthNumber || 1,
                                  orderIndex: (m.lessons?.length || 0) + 1,
                                  isDemo: false,
                                  videoUrl: '',
                                  durationMins: 30,
                                  pdfUrl: '',
                                  codeUrl: '',
                                  assignmentUrl: ''
                                })}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1"
                              >
                                <PlusCircle className="w-3 h-3" />
                                <span>Add Material</span>
                              </button>
                              <button
                                onClick={() => setModuleForm({
                                  isOpen: true,
                                  isEdit: true,
                                  id: m.id,
                                  title: m.title,
                                  monthNumber: m.monthNumber,
                                  description: m.description || ''
                                })}
                                className="p-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                                title="Edit Module"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleModuleDelete(m.id, m.title)}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                                title="Delete Module"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            {(!m.lessons || m.lessons.length === 0) ? (
                              <div className="text-[11px] text-slate-400 italic p-2">No lessons in this module yet.</div>
                            ) : (
                              m.lessons.map((l: any) => (
                                <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-white dark:bg-slate-900 border">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono font-bold text-slate-400">#{l.orderIndex}</span>
                                      <span className="font-bold text-slate-900 dark:text-white">{l.title}</span>
                                      {l.isDemo && (
                                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[9px]">
                                          Free Demo
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap gap-2 text-[10px] text-slate-500">
                                      {l.videoUrl && <span className="flex items-center gap-1 text-emerald-600"><Video className="w-3 h-3" /> Video</span>}
                                      {l.pdfUrl && <span className="flex items-center gap-1 text-blue-600"><FileText className="w-3 h-3" /> Notes</span>}
                                      {l.codeUrl && <span className="flex items-center gap-1 text-purple-600"><Code className="w-3 h-3" /> Code</span>}
                                      {l.assignmentUrl && <span className="flex items-center gap-1 text-amber-600"><FileSpreadsheet className="w-3 h-3" /> Assignment</span>}
                                      <span>{l.durationMins || 30} mins</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => setLessonForm({
                                        isOpen: true,
                                        isEdit: true,
                                        id: l.id,
                                        moduleId: m.id,
                                        title: l.title,
                                        description: l.description || '',
                                        monthNumber: l.monthNumber || 1,
                                        orderIndex: l.orderIndex || 1,
                                        isDemo: Boolean(l.isDemo),
                                        videoUrl: l.videoUrl || '',
                                        durationMins: l.durationMins || 30,
                                        pdfUrl: l.pdfUrl || '',
                                        codeUrl: l.codeUrl || '',
                                        assignmentUrl: l.assignmentUrl || ''
                                      })}
                                      className="p-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100"
                                      title="Edit Lesson / Material"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleLessonDelete(l.id, l.title)}
                                      className="p-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100"
                                      title="Remove Material"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. FEES LEDGER & OVERRIDES TAB (Clear Month-by-Month Breakdown + Working Actions) */}
        {activeTab === 'fees' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Monthly Fee Ledger & Payment Submission
                </h3>
                <p className="text-xs text-slate-500">
                  Clearly view paid, partial, and pending monthly fees per student and course. Record fee payments and issue receipts or manual unlocks.
                </p>
              </div>
            </div>

            {/* Search & Status Filters */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search student, roll #, phone, or course..."
                  value={feeSearch}
                  onChange={e => setFeeSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'ALL', label: 'All Ledgers' },
                  { id: 'PENDING', label: 'Pending Dues' },
                  { id: 'PARTIAL', label: 'Partial Paid' },
                  { id: 'PAID', label: 'Fully Paid' }
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setFeeFilterStatus(f.id as any)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                      feeFilterStatus === f.id
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Student Course Fee Ledger Cards */}
            <div className="space-y-4">
              {feeEnrollmentCards.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 p-10 rounded-2xl border text-center text-xs text-slate-400">
                  No fee records match your filter.
                </div>
              ) : (
                feeEnrollmentCards.map(({ student, enrollment, installments, totalBilled, totalPaid, totalDue }) => (
                  <div key={enrollment.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    {/* Card Header */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
                            {student.admissionNo}
                          </span>
                          <span className="font-bold text-sm text-slate-900 dark:text-white">{student.name}</span>
                          <span className="text-slate-400">S/O {student.fatherName} • {student.cellNo}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-1">
                          <span>Course: <strong className="text-slate-800 dark:text-slate-200">{enrollment.course?.name}</strong></span>
                          <span className={`px-1.5 py-0.2 rounded font-bold uppercase text-[10px] ${
                            enrollment.status === 'completed' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {enrollment.status}
                          </span>
                          <span>• Teacher: <strong>{enrollment.assignedTeacher || student.assignedTeacher || 'N/A'}</strong></span>
                          <span>• Admission Fee: <strong>{enrollment.feePlan?.admissionFee > 0 ? `Rs. ${enrollment.feePlan.admissionFee}` : 'Waived (Rs. 0)'}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 font-mono">
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 uppercase">Total Fee</div>
                          <div className="font-bold">Rs. {totalBilled.toLocaleString()}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 uppercase">Paid</div>
                          <div className="font-bold text-emerald-600">Rs. {totalPaid.toLocaleString()}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 uppercase">Pending Due</div>
                          <div className={`font-bold ${totalDue > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            Rs. {totalDue.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Month-by-Month Installment Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-white dark:bg-slate-900 border-b text-[11px] text-slate-500 uppercase">
                          <tr>
                            <th className="py-2.5 px-4">Month</th>
                            <th className="py-2.5 px-4">Particulars</th>
                            <th className="py-2.5 px-4">Due Date</th>
                            <th className="py-2.5 px-4">Fee Amount</th>
                            <th className="py-2.5 px-4">Paid</th>
                            <th className="py-2.5 px-4">Balance Due</th>
                            <th className="py-2.5 px-4">Status</th>
                            <th className="py-2.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {installments.map((inst: any) => {
                            const rem = Math.max(0, (inst.amount || 0) - (inst.paidAmount || 0));
                            const isPaid = inst.status === 'PAID' || rem === 0;
                            const isOverdue = !isPaid && new Date() > new Date(inst.dueDate);
                            const isUnlockedByAdmin = (enrollment.unlockOverrides || []).some(
                              (o: any) => o.monthNumber === inst.monthNumber && o.isUnlocked
                            );

                            return (
                              <tr key={inst.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                                <td className="py-2.5 px-4 font-bold text-slate-700 dark:text-slate-300">
                                  Month {inst.monthNumber}
                                </td>
                                <td className="py-2.5 px-4">{inst.title}</td>
                                <td className="py-2.5 px-4 font-mono text-[11px]">
                                  {new Date(inst.dueDate).toLocaleDateString('en-GB')}
                                </td>
                                <td className="py-2.5 px-4 font-mono font-semibold">
                                  Rs. {inst.amount.toLocaleString()}
                                </td>
                                <td className="py-2.5 px-4 font-mono font-bold text-emerald-600">
                                  Rs. {inst.paidAmount.toLocaleString()}
                                </td>
                                <td className={`py-2.5 px-4 font-mono font-bold ${rem > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                  Rs. {rem.toLocaleString()}
                                </td>
                                <td className="py-2.5 px-4">
                                  <div className="flex flex-wrap items-center gap-1">
                                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                      isPaid
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                        : inst.status === 'PARTIAL'
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                        : isOverdue
                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                    }`}>
                                      {isPaid ? 'PAID' : inst.status === 'PARTIAL' ? 'PARTIAL' : isOverdue ? 'OVERDUE' : 'UNPAID'}
                                    </span>
                                    {isUnlockedByAdmin && (
                                      <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[9px] font-bold">
                                        Unlocked
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-2.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                                  {!isPaid && (
                                    <button
                                      onClick={() => {
                                        setPaymentModal({
                                          isOpen: true,
                                          studentId: student.id,
                                          studentName: student.name,
                                          admissionNo: student.admissionNo,
                                          courseName: enrollment.course?.name,
                                          installmentTitle: inst.title,
                                          installmentId: inst.id,
                                          maxDue: rem,
                                          amount: rem,
                                          paymentMethod: 'CASH',
                                          referenceNo: '',
                                          notes: `Fee payment for ${inst.title}`
                                        });
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]"
                                    >
                                      {inst.status === 'PARTIAL' ? `Pay Balance (Rs.${rem})` : 'Pay Fee'}
                                    </button>
                                  )}

                                  {!isPaid && !isUnlockedByAdmin && (
                                    <button
                                      onClick={() => {
                                        setOverrideModal({
                                          isOpen: true,
                                          enrollmentId: enrollment.id,
                                          studentName: student.name,
                                          courseName: enrollment.course?.name,
                                          monthNumber: inst.monthNumber,
                                          reason: 'Concession / extension approved by Principal'
                                        });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold text-[11px]"
                                    >
                                      Unlock
                                    </button>
                                  )}

                                  {inst.payments && inst.payments.length > 0 && (
                                    <button
                                      onClick={() => {
                                        const latestPay = inst.payments[0];
                                        setPrintReceiptData({
                                          receiptNo: latestPay.receiptNo,
                                          studentName: student.name,
                                          admissionNo: student.admissionNo,
                                          courseName: enrollment.course?.name,
                                          amount: latestPay.amount,
                                          paymentMethod: latestPay.paymentMethod,
                                          referenceNo: latestPay.referenceNo,
                                          paymentDate: latestPay.paymentDate,
                                          receivedBy: latestPay.receivedBy,
                                          notes: latestPay.notes
                                        });
                                      }}
                                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold text-[11px] inline-flex items-center gap-1"
                                    >
                                      <Printer className="w-3 h-3" />
                                      <span>Receipt</span>
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 6. TIMETABLE TAB (Per-Teacher, No Rooms, Reschedule & Cancel) */}
        {activeTab === 'timetable' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Teacher Timetables (9:00 AM – 6:00 PM)
                </h3>
                <p className="text-xs text-slate-500">
                  Timetables are strictly per-teacher (no rooms). Select a teacher below to view their schedule, reschedule, or book free slots.
                </p>
              </div>

              <button
                onClick={() => setBatchModal({
                  isOpen: true,
                  isEdit: false,
                  name: '',
                  courseId: courses[0]?.id || '',
                  teacherName: selectedTimetableTeacher,
                  startTime: '09:00',
                  endTime: '09:30',
                  daysOfWeek: 'Mon,Tue,Wed,Thu,Fri,Sat',
                  maxStudents: 15
                })}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Schedule Teacher Slot</span>
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 border-b">
              {teachers.map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTimetableTeacher(t.name)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedTimetableTeacher === t.name
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border hover:bg-slate-50'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-2">
              {[
                { time: '09:00 AM - 09:30 AM', start: '09:00', end: '09:30' },
                { time: '09:30 AM - 10:00 AM', start: '09:30', end: '10:00' },
                { time: '10:00 AM - 10:30 AM', start: '10:00', end: '10:30' },
                { time: '10:30 AM - 11:00 AM', start: '10:30', end: '11:00' },
                { time: '11:00 AM - 11:30 AM', start: '11:00', end: '11:30' },
                { time: '11:30 AM - 12:00 PM', start: '11:30', end: '12:00' },
                { time: '12:00 PM - 12:30 PM', start: '12:00', end: '12:30' },
                { time: '12:30 PM - 01:00 PM', start: '12:30', end: '13:00' },
                { time: '01:00 PM - 01:30 PM', isBreak: true },
                { time: '01:30 PM - 02:00 PM', start: '13:30', end: '14:00' },
                { time: '02:00 PM - 02:30 PM', start: '14:00', end: '14:30' },
                { time: '02:30 PM - 03:00 PM', start: '14:30', end: '15:00' },
                { time: '03:00 PM - 03:30 PM', start: '15:00', end: '15:30' },
                { time: '03:30 PM - 04:00 PM', start: '15:30', end: '16:00' },
                { time: '04:00 PM - 04:30 PM', start: '16:00', end: '16:30' },
                { time: '04:30 PM - 05:00 PM', start: '16:30', end: '17:00' },
                { time: '05:00 PM - 05:30 PM', start: '17:00', end: '17:30' },
                { time: '05:30 PM - 06:00 PM', start: '17:30', end: '18:00' },
              ].map((slot, idx) => {
                if (slot.isBreak) {
                  return (
                    <div key={idx} className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-center text-xs font-bold text-amber-800 dark:text-amber-300">
                      {slot.time} • Lunch & Zuhr Prayer Break
                    </div>
                  );
                }

                const matchedBatch = batches.find(b => 
                  b.isActive && b.teacherName === selectedTimetableTeacher && (b.startTime === slot.start || b.timeSlot?.includes(slot.time))
                );

                return (
                  <div key={idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div className="font-mono font-bold w-44 text-slate-600 dark:text-slate-400">
                      {slot.time}
                    </div>

                    <div className="flex-1 px-4">
                      {matchedBatch ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold flex items-center gap-2">
                            <span className="font-bold">{matchedBatch.name}</span>
                            <span className="text-[11px] opacity-80">({matchedBatch.course?.name || 'Course'})</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setBatchModal({
                                isOpen: true,
                                isEdit: true,
                                batchId: matchedBatch.id,
                                name: matchedBatch.name,
                                courseId: matchedBatch.courseId,
                                teacherName: matchedBatch.teacherName,
                                startTime: matchedBatch.startTime,
                                endTime: matchedBatch.endTime,
                                daysOfWeek: matchedBatch.daysOfWeek || 'Mon,Tue,Wed,Thu,Fri,Sat',
                                maxStudents: matchedBatch.maxStudents || 15
                              })}
                              className="text-[11px] text-blue-600 hover:underline font-bold"
                            >
                              Move / Reschedule
                            </button>
                            <button
                              onClick={() => handleCancelBatch(matchedBatch.id)}
                              className="text-[11px] text-rose-600 hover:underline font-bold"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                          ✓ Free Slot Available
                        </span>
                      )}
                    </div>

                    <div>
                      {!matchedBatch && (
                        <button
                          onClick={() => {
                            setBatchModal({
                              isOpen: true,
                              isEdit: false,
                              name: `${selectedTimetableTeacher.split(' ')[0]} Slot`,
                              courseId: courses[0]?.id || '',
                              teacherName: selectedTimetableTeacher,
                              startTime: slot.start || '10:00',
                              endTime: slot.end || '10:30',
                              daysOfWeek: 'Mon,Tue,Wed,Thu,Fri,Sat',
                              maxStudents: 15
                            });
                          }}
                          className="text-[11px] font-bold text-emerald-600 hover:underline"
                        >
                          + Book Slot
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 7. FINANCIAL REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Monthly Financial Reports & Teacher-Wise Earnings
                </h3>
                <p className="text-xs text-slate-500">
                  Revenue collections, teacher fee attributions, and pending dues tracking.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="month"
                  value={selectedReportMonth}
                  onChange={e => setSelectedReportMonth(e.target.value)}
                  className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
                />

                <a
                  href={`/api/reports/excel?month=${selectedReportMonth}`}
                  download
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Excel (.xlsx)</span>
                </a>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-800 dark:text-blue-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                <strong>Attribution Rule:</strong> {reportsData?.attributionRule || 'Each fee payment is attributed to the teacher assigned to that enrollment at the time of payment.'}
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <h4 className="font-bold text-sm">Teacher-Wise Earnings for {reportsData?.selectedMonthLabel || selectedReportMonth}</h4>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                    <tr>
                      <th className="p-3">Teacher Name</th>
                      <th className="p-3">Students</th>
                      <th className="p-3">Month Fee Collected</th>
                      <th className="p-3">All-Time Revenue</th>
                      <th className="p-3">Pending Dues</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(reportsData?.teacherEarnings || []).map((t: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-bold text-slate-900 dark:text-white">{t.teacherName}</td>
                        <td className="p-3">{t.studentsCount} Students</td>
                        <td className="p-3 font-mono font-bold text-emerald-600">Rs. {t.revenueMonth.toLocaleString()}</td>
                        <td className="p-3 font-mono">Rs. {t.revenueAllTime.toLocaleString()}</td>
                        <td className="p-3 font-mono text-rose-600 font-bold">Rs. {t.pendingDues.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <h4 className="font-bold text-sm">Course-Wise Collections for {reportsData?.selectedMonthLabel || selectedReportMonth}</h4>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">Course Name</th>
                      <th className="p-3">Active Students</th>
                      <th className="p-3">Total Enrolled</th>
                      <th className="p-3">Month Collections</th>
                      <th className="p-3">Pending Dues</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(reportsData?.courseRevenue || []).map((c: any) => (
                      <tr key={c.courseNo} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-mono text-slate-400">#{c.courseNo}</td>
                        <td className="p-3 font-bold text-slate-900 dark:text-white">{c.name}</td>
                        <td className="p-3">{c.activeEnrolled}</td>
                        <td className="p-3">{c.totalEnrolled}</td>
                        <td className="p-3 font-mono font-bold text-emerald-600">Rs. {c.revenueMonth.toLocaleString()}</td>
                        <td className="p-3 font-mono text-rose-600 font-bold">Rs. {c.pendingDues.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 8. CERTIFICATES RECORD TAB */}
        {activeTab === 'certificates' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Board Certificates Record
                </h3>
                <p className="text-xs text-slate-500">
                  Record board-issued certificate numbers. Certificates are verifiable on the home page.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/api/certificates/excel"
                  download
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Certificates (.xlsx)</span>
                </a>

                <button
                  onClick={() => setCertModal({
                    isOpen: true,
                    isEdit: false,
                    studentId: students[0]?.id || '',
                    courseId: courses[0]?.id || '',
                    certificateNo: '',
                    issueDate: new Date().toISOString().split('T')[0],
                    grade: 'A',
                    remarks: 'Technical Board Mingora'
                  })}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Record Certificate</span>
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <div className="relative w-full sm:w-80 mb-3">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by Certificate #, Student, Roll #..."
                  value={certSearch}
                  onChange={e => setCertSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300">
                    <tr>
                      <th className="p-3">Certificate No</th>
                      <th className="p-3">Student Name</th>
                      <th className="p-3">Course</th>
                      <th className="p-3">Issue Date</th>
                      <th className="p-3">Grade</th>
                      <th className="p-3">Remarks</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredCertificates.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {c.certificateNo}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900 dark:text-white">{c.student?.name}</div>
                          <div className="text-[10px] text-slate-400">Roll: {c.student?.admissionNo}</div>
                        </td>
                        <td className="p-3 font-semibold">{c.course?.name}</td>
                        <td className="p-3">{new Date(c.issueDate).toLocaleDateString('en-GB')}</td>
                        <td className="p-3 font-bold text-emerald-600">{c.grade || 'A'}</td>
                        <td className="p-3 text-slate-500">{c.remarks || '-'}</td>
                        <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                          <a
                            href={`/verify/${c.certificateNo}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 font-semibold"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Verify</span>
                          </a>
                          <button
                            onClick={() => setCertModal({
                              isOpen: true,
                              isEdit: true,
                              id: c.id,
                              studentId: c.studentId,
                              courseId: c.courseId,
                              certificateNo: c.certificateNo,
                              issueDate: new Date(c.issueDate).toISOString().split('T')[0],
                              grade: c.grade || 'A',
                              remarks: c.remarks || ''
                            })}
                            className="p-1 rounded bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 hover:bg-blue-100"
                            title="Edit Certificate"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleCertDelete(c.id, c.certificateNo)}
                            className="p-1 rounded bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 hover:bg-rose-100"
                            title="Delete Certificate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 9. TEACHERS MANAGEMENT TAB */}
        {activeTab === 'teachers' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Teacher & Instructor Accounts
                </h3>
                <p className="text-xs text-slate-500">
                  Manage instructor access, assign classes, and enable separate teacher dashboards.
                </p>
              </div>

              <button
                onClick={() => setTeacherModal({
                  isOpen: true,
                  isEdit: false,
                  name: '',
                  email: '',
                  phone: '',
                  password: 'teacher123'
                })}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Teacher Account</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teachers.map(t => (
                <div key={t.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">{t.name}</h4>
                      <p className="text-xs text-slate-500">{t.email || t.phone}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.isActive 
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {t.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </div>

                  <div className="flex gap-2 text-xs pt-1">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">
                      {t.batchesCount || 0} Scheduled Batches
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">
                      {t.studentsCount || 0} Assigned Students
                    </span>
                  </div>

                  <div className="pt-2 border-t flex justify-end gap-2 text-xs">
                    <button
                      onClick={() => handleToggleTeacherStatus(t)}
                      className="px-2.5 py-1 rounded-lg border font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px]"
                    >
                      {t.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => setTeacherModal({
                        isOpen: true,
                        isEdit: true,
                        id: t.id,
                        name: t.name,
                        email: t.email || '',
                        phone: t.phone || '',
                        password: ''
                      })}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold hover:bg-emerald-100 text-[11px]"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10. BACKUP & RESTORE TAB */}
        {activeTab === 'backup' && (
          <div className="space-y-6 max-w-4xl">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <Database className="w-8 h-8 text-emerald-600" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Full System Backup (Excel .xlsx)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Includes complete human-readable reports (<strong>Student_Full_Summary</strong> &amp; <strong>Student_Monthly_Fee_Details</strong> with Father Name, Course Completion, and Month-by-Month Fee Status) plus all database tables for exact system restore.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="/api/backup/export"
                  download
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-2 shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full Backup (.xlsx)</span>
                </a>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <Upload className="w-8 h-8 text-blue-600" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Restore Database from Backup
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload a verified Max Tech Excel backup file. The system validates sheet integrity, previews counts, and executes the restore inside an atomic database transaction.
                  </p>
                </div>
              </div>

              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 text-center">
                <input
                  type="file"
                  accept=".xlsx"
                  id="backupUpload"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setBackupFile(file);
                      handleBackupPreview(file);
                    }
                  }}
                />
                <label htmlFor="backupUpload" className="cursor-pointer space-y-2 block">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {backupFile ? backupFile.name : 'Click to select .xlsx backup file'}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Supports MaxTech full backup spreadsheets.
                  </p>
                </label>
              </div>

              {restorePreview && (
                <div className="p-5 rounded-2xl border bg-slate-50 dark:bg-slate-800/40 space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-bold text-emerald-600">✓ Validated Backup File</span>
                    <span className="font-mono">{backupFile?.name}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                    {Object.entries(restorePreview.counts || {}).map(([sheet, cnt]: any) => (
                      <div key={sheet} className="p-2 rounded bg-white dark:bg-slate-900 border">
                        <div className="text-slate-400 truncate">{sheet}</div>
                        <div className="font-bold font-mono text-sm">{cnt}</div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 pt-2 border-t">
                    <label className="block font-bold">Select Restore Mode:</label>
                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-2 cursor-pointer font-semibold">
                        <input
                          type="radio"
                          name="mode"
                          value="merge"
                          checked={restoreMode === 'merge'}
                          onChange={() => setRestoreMode('merge')}
                        />
                        <span>Merge Mode (Add &amp; Update, Keep Existing Data)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer font-semibold text-rose-600">
                        <input
                          type="radio"
                          name="mode"
                          value="replace"
                          checked={restoreMode === 'replace'}
                          onChange={() => setRestoreMode('replace')}
                        />
                        <span>Full Replace (Wipes &amp; Overwrites All Records)</span>
                      </label>
                    </div>
                  </div>

                  {restoreMode === 'replace' && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 space-y-2 text-rose-800 dark:text-rose-300">
                      <div className="font-bold">Caution: Full Database Replacement</div>
                      <p className="text-[11px]">
                        To confirm full replacement, type <strong>CONFIRM_RESTORE</strong> in the field below:
                      </p>
                      <input
                        type="text"
                        placeholder="CONFIRM_RESTORE"
                        value={restoreConfirmWord}
                        onChange={e => setRestoreConfirmWord(e.target.value)}
                        className="w-full p-2 rounded-lg border font-mono bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  )}

                  <div className="text-right pt-2">
                    <button
                      onClick={handleExecuteRestore}
                      disabled={isRestoring || (restoreMode === 'replace' && restoreConfirmWord !== 'CONFIRM_RESTORE')}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl font-bold shadow"
                    >
                      {isRestoring ? 'Restoring Database...' : 'Execute Restore Now'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 11. SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4 max-w-2xl">
            <h3 className="text-lg font-bold">Institute Configuration &amp; Access-Lock Rules</h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Institute Name</label>
                <input
                  type="text"
                  value={systemSettings.INSTITUTE_NAME || 'Max Tech Computer Institute'}
                  onChange={e => setSystemSettings({ ...systemSettings, INSTITUTE_NAME: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Campus Address</label>
                <input
                  type="text"
                  value={systemSettings.INSTITUTE_ADDRESS || 'Khan Plaza Nishat Chowk, Mingora Swat, Khyber Pakhtunkhwa Pakistan'}
                  onChange={e => setSystemSettings({ ...systemSettings, INSTITUTE_ADDRESS: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Helpline Phone Numbers</label>
                <input
                  type="text"
                  value={systemSettings.INSTITUTE_PHONES || '0946-710566, 0346-9470741, 0346-9994799'}
                  onChange={e => setSystemSettings({ ...systemSettings, INSTITUTE_PHONES: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block font-bold mb-1">Non-Refundable Admission Fee (PKR)</label>
                  <input
                    type="number"
                    value={systemSettings.ADMISSION_FEE || 1000}
                    onChange={e => setSystemSettings({ ...systemSettings, ADMISSION_FEE: e.target.value })}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Overdue Grace Period (Days)</label>
                  <input
                    type="number"
                    value={systemSettings.GRACE_PERIOD_DAYS || 3}
                    onChange={e => setSystemSettings({ ...systemSettings, GRACE_PERIOD_DAYS: e.target.value })}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={async () => {
                  await fetch('/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(systemSettings)
                  });
                  alert('Settings updated successfully!');
                }}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow"
              >
                Save Settings
              </button>
            </div>
          </div>
        )}

      </main>

      {/* MODAL: Admission Confirmed Success */}
      {admissionResult && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Admission Completed!</span>
              </div>
              <button onClick={() => setAdmissionResult(null)} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-xs space-y-1.5">
              <div><strong>Student:</strong> {admissionResult.student?.name}</div>
              <div><strong>Admission No:</strong> <span className="font-mono font-bold text-emerald-700">{admissionResult.student?.admissionNo}</span></div>
              <div><strong>Portal Login:</strong> <span className="font-mono">{admissionResult.credentials?.email}</span></div>
              <div><strong>Temp Password:</strong> <span className="font-mono font-bold">{admissionResult.credentials?.password}</span></div>
              <div><strong>Paid Amount:</strong> <span className="font-mono font-bold">Rs. {admissionResult.paidAmount?.toLocaleString()}</span> (Receipt: {admissionResult.receiptNo})</div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs pt-2">
              {admissionResult.whatsappLink && (
                <a
                  href={admissionResult.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Send WhatsApp</span>
                </a>
              )}
              <button
                onClick={() => {
                  const fullStudent = students.find(s => s.id === admissionResult.student?.id) || admissionResult.student;
                  setPrintStudent(fullStudent);
                  setAdmissionResult(null);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 text-white font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Receive Fee Payment */}
      {paymentModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Receive Fee Payment
                </h3>
                <p className="text-[11px] text-slate-500">
                  {paymentModal.studentName} ({paymentModal.admissionNo}) • {paymentModal.courseName}
                </p>
              </div>
              <button onClick={() => setPaymentModal({ ...paymentModal, isOpen: false })} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-200">{paymentModal.installmentTitle}</div>
                {paymentModal.maxDue !== undefined && (
                  <div className="text-[11px] text-rose-600 font-semibold">
                    Remaining Balance: Rs. {paymentModal.maxDue.toLocaleString()}
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold block mb-1">Amount Received (PKR) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={paymentModal.amount}
                  onChange={e => setPaymentModal({ ...paymentModal, amount: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-mono font-bold text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Payment Method</label>
                  <select
                    value={paymentModal.paymentMethod}
                    onChange={e => setPaymentModal({ ...paymentModal, paymentMethod: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                  >
                    <option value="CASH">Cash</option>
                    <option value="JAZZCASH">JazzCash</option>
                    <option value="EASYPAISA">EasyPaisa</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">Reference / Trx ID</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={paymentModal.referenceNo}
                    onChange={e => setPaymentModal({ ...paymentModal, referenceNo: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Notes</label>
                <input
                  type="text"
                  value={paymentModal.notes}
                  onChange={e => setPaymentModal({ ...paymentModal, notes: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div className="text-right pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentModal({ ...paymentModal, isOpen: false })}
                  className="px-4 py-2 rounded-xl border font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPayment}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  {savingPayment ? 'Saving...' : 'Confirm & Print Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Manual Unlock Override */}
      {overrideModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Unlock className="w-4 h-4 text-emerald-600" />
                  <span>Manual Month Unlock Override</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  {overrideModal.studentName} • {overrideModal.courseName}
                </p>
              </div>
              <button onClick={() => setOverrideModal({ ...overrideModal, isOpen: false })} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualOverride} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Month Number to Unlock</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={overrideModal.monthNumber}
                  onChange={e => setOverrideModal({ ...overrideModal, monthNumber: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Reason for Manual Unlock *</label>
                <textarea
                  rows={2}
                  required
                  value={overrideModal.reason}
                  onChange={e => setOverrideModal({ ...overrideModal, reason: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div className="text-right pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOverrideModal({ ...overrideModal, isOpen: false })}
                  className="px-4 py-2 rounded-xl border font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold"
                >
                  Unlock Month Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: Edit Student Admission Data */}
      {editStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Edit Admission Record: {editStudentModal.name} ({editStudentModal.admissionNo})
              </h3>
              <button onClick={() => setEditStudentModal(null)} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditStudentSubmit} className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editStudentModal.name}
                  onChange={e => setEditStudentModal({ ...editStudentModal, name: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Father's Name *</label>
                <input
                  type="text"
                  required
                  value={editStudentModal.fatherName}
                  onChange={e => setEditStudentModal({ ...editStudentModal, fatherName: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">NIC / Form B No. *</label>
                <input
                  type="text"
                  required
                  value={editStudentModal.nicNo}
                  onChange={e => setEditStudentModal({ ...editStudentModal, nicNo: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Qualification</label>
                <input
                  type="text"
                  value={editStudentModal.qualification || ''}
                  onChange={e => setEditStudentModal({ ...editStudentModal, qualification: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Domicile</label>
                <input
                  type="text"
                  value={editStudentModal.domicile || ''}
                  onChange={e => setEditStudentModal({ ...editStudentModal, domicile: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Gender</label>
                <select
                  value={editStudentModal.gender || 'Male'}
                  onChange={e => setEditStudentModal({ ...editStudentModal, gender: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Cell No. *</label>
                <input
                  type="text"
                  required
                  value={editStudentModal.cellNo}
                  onChange={e => setEditStudentModal({ ...editStudentModal, cellNo: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Guardian Cell No.</label>
                <input
                  type="text"
                  value={editStudentModal.guardianCellNo || ''}
                  onChange={e => setEditStudentModal({ ...editStudentModal, guardianCellNo: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold block mb-1">Residential Address *</label>
                <input
                  type="text"
                  required
                  value={editStudentModal.address}
                  onChange={e => setEditStudentModal({ ...editStudentModal, address: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Photo URL (Optional)</label>
                <input
                  type="text"
                  placeholder="https://... or /uploads/photo.jpg"
                  value={editStudentModal.photoUrl || ''}
                  onChange={e => setEditStudentModal({ ...editStudentModal, photoUrl: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Student Status</label>
                <select
                  value={editStudentModal.status || 'ACTIVE'}
                  onChange={e => setEditStudentModal({ ...editStudentModal, status: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div className="col-span-2 text-right pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditStudentModal(null)}
                  className="px-4 py-2 rounded-xl border mr-2 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Enroll in New Course (Fixed Slot Object bug!) */}
      {enrollModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Enroll in Additional Course: {enrollModal.student?.name}
                </h3>
                <span className="text-[11px] text-slate-400">
                  Admission fee (Rs. 1,000) is charged once per student and is Rs. 0 on re-enrollment.
                </span>
              </div>
              <button onClick={() => setEnrollModal({ ...enrollModal, isOpen: false })} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Select Course</label>
                <select
                  value={enrollModal.courseId}
                  onChange={e => {
                    const cId = e.target.value;
                    const cObj = courses.find(c => c.id === cId);
                    setEnrollModal({
                      ...enrollModal,
                      courseId: cId,
                      initialAmount: cObj?.feeAmount || 6000
                    });
                  }}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-semibold"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      #{c.courseNo} {c.name} (Fee: Rs. {c.feeAmount?.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Assigned Teacher</label>
                <select
                  value={enrollModal.teacherName}
                  onChange={async e => {
                    const tName = e.target.value;
                    const res = await fetch(`/api/teachers/slots?teacherName=${encodeURIComponent(tName)}`);
                    const data = await res.json();
                    const parsedSlots: SlotOption[] = Array.isArray(data.freeSlots)
                      ? data.freeSlots.map((s: any) => (typeof s === 'string' ? { label: s, start: s, end: s, isFree: true } : s))
                      : [];
                    setEnrollModal({
                      ...enrollModal,
                      teacherName: tName,
                      freeSlots: parsedSlots,
                      timeSlot: parsedSlots[0]?.label || '09:00 AM - 09:30 AM'
                    });
                  }}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Time Slot (Teacher's Free Slot)</label>
                <select
                  value={enrollModal.timeSlot}
                  onChange={e => setEnrollModal({ ...enrollModal, timeSlot: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-mono font-bold text-emerald-600"
                >
                  {(enrollModal.freeSlots.length > 0 ? enrollModal.freeSlots : teacherFreeSlots).map(slot => (
                    <option key={slot.start} value={slot.label}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Course 1st Month Fee:</span>
                  <span className="font-mono font-bold">Rs. {enrollModal.initialAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Admission Fee (One-Time):</span>
                  <span className="font-mono">Rs. 0 (Waived)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Amount Paid (PKR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={enrollModal.initialAmount}
                    onChange={e => setEnrollModal({ ...enrollModal, initialAmount: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Payment Method</label>
                  <select
                    value={enrollModal.paymentMethod}
                    onChange={e => setEnrollModal({ ...enrollModal, paymentMethod: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                  >
                    <option value="CASH">Cash</option>
                    <option value="JAZZCASH">JazzCash</option>
                    <option value="EASYPAISA">EasyPaisa</option>
                  </select>
                </div>
              </div>

              <div className="text-right pt-3 border-t">
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  Confirm Course Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Student Full Profile & Course History */}
      {studentProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Student Course History: {studentProfileModal.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Roll #: <span className="font-mono font-bold text-emerald-600">{studentProfileModal.admissionNo}</span> • Father: {studentProfileModal.fatherName} • Phone: {studentProfileModal.cellNo}
                </p>
              </div>
              <button onClick={() => setStudentProfileModal(null)} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase text-slate-500">All Enrollments (Active &amp; Completed)</h4>

              {studentProfileModal.enrollments?.map((en: any) => (
                <div key={en.id} className="p-4 rounded-2xl border bg-slate-50 dark:bg-slate-800/40 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{en.course?.name}</span>
                      <div className="text-[10px] text-slate-400">
                        Enrolled: {new Date(en.enrolledAt).toLocaleDateString('en-GB')}
                        {en.completedAt && ` • Completed: ${new Date(en.completedAt).toLocaleDateString('en-GB')}`}
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      en.status === 'completed'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}>
                      {en.status}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Teacher: <strong>{en.assignedTeacher || 'N/A'}</strong></span>
                    <span>Slot: <strong>{en.timeSlot || 'Normal'}</strong></span>
                  </div>

                  {/* Quick Fee Pill Breakdown */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(en.feePlan?.installments || []).map((inst: any) => (
                      <span
                        key={inst.id}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inst.status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : inst.status === 'PARTIAL'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        M{inst.monthNumber}: {inst.status} (Rs.{inst.paidAmount}/{inst.amount})
                      </span>
                    ))}
                  </div>

                  {en.status !== 'completed' && (
                    <div className="pt-2 border-t text-right">
                      <button
                        onClick={() => handleMarkCourseCompleted(en.id)}
                        className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px]"
                      >
                        ✓ Mark Course Completed
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Course Add / Edit */}
      {courseModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {courseModal.isEdit ? 'Edit Course' : 'Add New Course'}
              </h3>
              <button onClick={() => setCourseModal({ ...courseModal, isOpen: false })} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCourseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Course Name *</label>
                <input
                  type="text"
                  required
                  value={courseModal.name}
                  onChange={e => setCourseModal({ ...courseModal, name: e.target.value })}
                  placeholder="e.g. Flutter Mobile App Development"
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    value={courseModal.duration}
                    onChange={e => setCourseModal({ ...courseModal, duration: e.target.value })}
                    placeholder="e.g. 3 Months / 45 Days"
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Fee Model</label>
                  <select
                    value={courseModal.feeModel}
                    onChange={e => setCourseModal({ ...courseModal, feeModel: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                  >
                    <option value="monthly">Monthly Fee</option>
                    <option value="lump_sum">Lump Sum</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Fee Amount (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={courseModal.feeAmount}
                    onChange={e => setCourseModal({ ...courseModal, feeAmount: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Status</label>
                  <select
                    value={courseModal.status}
                    onChange={e => setCourseModal({ ...courseModal, status: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Course Description</label>
                <textarea
                  rows={2}
                  value={courseModal.description}
                  onChange={e => setCourseModal({ ...courseModal, description: e.target.value })}
                  placeholder="Short syllabus outline and objectives"
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div className="text-right pt-3 border-t">
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  {courseModal.isEdit ? 'Save Changes' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Certificate Record */}
      {certModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {certModal.isEdit ? 'Edit Certificate Record' : 'Record Board-Issued Certificate'}
              </h3>
              <button onClick={() => setCertModal({ ...certModal, isOpen: false })} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCertSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Student *</label>
                <select
                  value={certModal.studentId}
                  onChange={e => setCertModal({ ...certModal, studentId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.admissionNo})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Course *</label>
                <select
                  value={certModal.courseId}
                  onChange={e => setCertModal({ ...certModal, courseId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>#{c.courseNo} {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Certificate Number (Manually Entered) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CERT-2026-0045"
                  value={certModal.certificateNo}
                  onChange={e => setCertModal({ ...certModal, certificateNo: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={certModal.issueDate}
                    onChange={e => setCertModal({ ...certModal, issueDate: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Grade</label>
                  <input
                    type="text"
                    value={certModal.grade}
                    onChange={e => setCertModal({ ...certModal, grade: e.target.value })}
                    placeholder="A+ / A / B"
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">Remarks</label>
                <input
                  type="text"
                  value={certModal.remarks}
                  onChange={e => setCertModal({ ...certModal, remarks: e.target.value })}
                  placeholder="e.g. Technical Board Khyber Pakhtunkhwa"
                  className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div className="text-right pt-3 border-t">
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  Save Certificate Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: Teacher Account Create/Edit */}
      {teacherModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {teacherModal.isEdit ? 'Edit Teacher Account' : 'Add Teacher Account'}
              </h3>
              <button onClick={() => setTeacherModal({ ...teacherModal, isOpen: false })} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTeacherSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Teacher Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Engr. Tariq Khan"
                  value={teacherModal.name}
                  onChange={e => setTeacherModal({ ...teacherModal, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Email *</label>
                <input
                  type="email"
                  required
                  placeholder="tariq@maxtech.pk"
                  value={teacherModal.email}
                  onChange={e => setTeacherModal({ ...teacherModal, email: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="0345-XXXXXXX"
                  value={teacherModal.phone}
                  onChange={e => setTeacherModal({ ...teacherModal, phone: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Password {teacherModal.isEdit && '(Leave blank to keep current)'}</label>
                <input
                  type="password"
                  placeholder="teacher123"
                  value={teacherModal.password}
                  onChange={e => setTeacherModal({ ...teacherModal, password: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800 font-mono"
                />
              </div>

              <div className="text-right pt-3 border-t">
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  {teacherModal.isEdit ? 'Update Teacher' : 'Create Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 7: Batch Scheduling & Reschedule (No Room) */}
      {batchModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                {batchModal.isEdit ? `Reschedule Class: ${batchModal.name}` : `Schedule Class Slot for ${batchModal.teacherName}`}
              </h3>
              <button onClick={() => setBatchModal({ ...batchModal, isOpen: false })} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBatchSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Slot / Batch Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Python Morning Slot"
                  value={batchModal.name}
                  onChange={e => setBatchModal({ ...batchModal, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="font-bold block mb-1">Teacher *</label>
                <select
                  value={batchModal.teacherName}
                  onChange={e => setBatchModal({ ...batchModal, teacherName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">Course *</label>
                <select
                  value={batchModal.courseId}
                  onChange={e => setBatchModal({ ...batchModal, courseId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-800"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>#{c.courseNo} {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={batchModal.startTime}
                    onChange={e => setBatchModal({ ...batchModal, startTime: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">End Time *</label>
                  <input
                    type="time"
                    required
                    value={batchModal.endTime}
                    onChange={e => setBatchModal({ ...batchModal, endTime: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-white dark:bg-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="text-right pt-3 border-t">
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                >
                  {batchModal.isEdit ? 'Save New Schedule' : 'Schedule Slot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Official Paper Admission Slip Modal */}
      {printStudent && (
        <PrintAdmissionForm
          student={printStudent}
          allCourses={courses}
          onClose={() => setPrintStudent(null)}
        />
      )}

      {/* Printable Official Fee Receipt Modal */}
      {printReceiptData && (
        <PrintReceipt
          receipt={printReceiptData}
          onClose={() => setPrintReceiptData(null)}
        />
      )}
    </div>
  );
}
