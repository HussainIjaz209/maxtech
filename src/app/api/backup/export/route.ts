import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import ExcelJS from 'exceljs';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Max Tech Institute System';
    workbook.created = new Date();

    // Fetch all database tables
    const [
      users,
      students,
      courses,
      modules,
      lessons,
      enrollments,
      unlockOverrides,
      feePlans,
      feeInstallments,
      payments,
      batches,
      batchStudents,
      classSessions,
      attendances,
      assessments,
      assessmentQuestions,
      studentAssessments,
      certificates,
      announcements,
      settings,
      auditLogs
    ] = await Promise.all([
      prisma.user.findMany(),
      prisma.student.findMany({ orderBy: { admissionNo: 'asc' } }),
      prisma.course.findMany({ orderBy: { courseNo: 'asc' } }),
      prisma.module.findMany(),
      prisma.lesson.findMany(),
      prisma.enrollment.findMany({ orderBy: { enrolledAt: 'desc' } }),
      prisma.unlockOverride.findMany(),
      prisma.feePlan.findMany(),
      prisma.feeInstallment.findMany({ orderBy: { monthNumber: 'asc' } }),
      prisma.payment.findMany({ orderBy: { paymentDate: 'desc' } }),
      prisma.batch.findMany(),
      prisma.batchStudent.findMany(),
      prisma.classSession.findMany(),
      prisma.attendance.findMany(),
      prisma.assessment.findMany(),
      prisma.assessmentQuestion.findMany(),
      prisma.studentAssessment.findMany(),
      prisma.certificate.findMany(),
      prisma.announcement.findMany(),
      prisma.setting.findMany(),
      prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' } })
    ]);

    // Fast lookup maps for enriching readable details
    const studentById = new Map(students.map(s => [s.id, s]));
    const courseById = new Map(courses.map(c => [c.id, c]));
    const enrollmentById = new Map(enrollments.map(e => [e.id, e]));
    const feePlanById = new Map(feePlans.map(fp => [fp.id, fp]));
    const feePlanByEnrollmentId = new Map(feePlans.map(fp => [fp.enrollmentId, fp]));
    const installmentById = new Map(feeInstallments.map(fi => [fi.id, fi]));
    const batchById = new Map(batches.map(b => [b.id, b]));
    const sessionById = new Map(classSessions.map(cs => [cs.id, cs]));
    const userById = new Map(users.map(u => [u.id, u]));

    // 1. Metadata Sheet
    const metaSheet = workbook.addWorksheet('Metadata');
    metaSheet.columns = [
      { header: 'Property', key: 'property', width: 28 },
      { header: 'Value', key: 'value', width: 48 }
    ];
    metaSheet.getRow(1).font = { bold: true };
    metaSheet.addRows([
      { property: 'System', value: 'Max Tech Computer Institute LMS & Admission System' },
      { property: 'App Version', value: '2.6.0' },
      { property: 'Export Date', value: new Date().toISOString() },
      { property: 'Exported By', value: session.name || session.userId },
      { property: 'Total Students', value: students.length },
      { property: 'Total Courses', value: courses.length },
      { property: 'Total Enrollments', value: enrollments.length },
      { property: 'Completed Course Enrollments', value: enrollments.filter(e => e.status === 'completed').length },
      { property: 'Total Fee Installments', value: feeInstallments.length },
      { property: 'Total Payments', value: payments.length },
      { property: 'Total Revenue Collected (PKR)', value: payments.reduce((sum, p) => sum + (p.amount || 0), 0) },
      { property: 'Total Batches', value: batches.length },
      { property: 'Total Certificates', value: certificates.length }
    ]);

    // 2. Comprehensive Human-Readable Sheet: Student Full Summary
    const summarySheet = workbook.addWorksheet('Student_Full_Summary');
    summarySheet.columns = [
      { header: 'Admission No', key: 'admissionNo', width: 15 },
      { header: 'Student Name', key: 'name', width: 22 },
      { header: "Father's Name", key: 'fatherName', width: 22 },
      { header: 'NIC / Form B', key: 'nicNo', width: 18 },
      { header: 'Gender', key: 'gender', width: 10 },
      { header: 'Qualification', key: 'qualification', width: 20 },
      { header: 'Domicile', key: 'domicile', width: 14 },
      { header: 'Cell No', key: 'cellNo', width: 16 },
      { header: 'Guardian Cell No', key: 'guardianCellNo', width: 16 },
      { header: 'Address', key: 'address', width: 32 },
      { header: 'Student Status', key: 'status', width: 14 },
      { header: 'Admission Date', key: 'admissionDate', width: 14 },
      { header: 'Enrolled Courses (Active)', key: 'activeCourses', width: 32 },
      { header: 'Completed Courses', key: 'completedCourses', width: 32 },
      { header: 'Has Completed Any Course?', key: 'hasCompleted', width: 22 },
      { header: 'Total Billed (PKR)', key: 'totalBilled', width: 18 },
      { header: 'Total Paid (PKR)', key: 'totalPaid', width: 18 },
      { header: 'Pending Balance (PKR)', key: 'pendingBalance', width: 20 },
      { header: 'Certificates Earned', key: 'certificates', width: 28 }
    ];
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };

    students.forEach(s => {
      const sEnrollments = enrollments.filter(e => e.studentId === s.id);
      const activeNames = sEnrollments
        .filter(e => e.status === 'active')
        .map(e => courseById.get(e.courseId)?.name || 'Course')
        .join(', ');
      const completedNames = sEnrollments
        .filter(e => e.status === 'completed')
        .map(e => courseById.get(e.courseId)?.name || 'Course')
        .join(', ');

      let totalBilled = 0;
      let totalPaid = 0;
      for (const e of sEnrollments) {
        const fp = feePlanByEnrollmentId.get(e.id);
        if (fp) {
          const insts = feeInstallments.filter(fi => fi.feePlanId === fp.id);
          totalBilled += insts.reduce((sum, i) => sum + (i.amount || 0), 0);
          totalPaid += insts.reduce((sum, i) => sum + (i.paidAmount || 0), 0);
        }
      }
      const pendingBalance = Math.max(0, totalBilled - totalPaid);

      const sCerts = certificates
        .filter(c => c.studentId === s.id)
        .map(c => `${c.certificateNo} (${courseById.get(c.courseId)?.name || ''})`)
        .join('; ');

      summarySheet.addRow({
        admissionNo: s.admissionNo,
        name: s.name,
        fatherName: s.fatherName,
        nicNo: s.nicNo,
        gender: s.gender,
        qualification: s.qualification,
        domicile: s.domicile,
        cellNo: s.cellNo,
        guardianCellNo: s.guardianCellNo,
        address: s.address,
        status: s.status,
        admissionDate: s.admissionDate ? new Date(s.admissionDate).toISOString().split('T')[0] : '',
        activeCourses: activeNames || 'None',
        completedCourses: completedNames || 'None',
        hasCompleted: completedNames ? 'Yes' : 'No',
        totalBilled,
        totalPaid,
        pendingBalance,
        certificates: sCerts || 'None'
      });
    });

    // 3. Detailed Monthly Fee & Course Completion Sheet
    const monthlySheet = workbook.addWorksheet('Student_Monthly_Fee_Details');
    monthlySheet.columns = [
      { header: 'Admission No', key: 'admissionNo', width: 15 },
      { header: 'Student Name', key: 'studentName', width: 22 },
      { header: "Father's Name", key: 'fatherName', width: 22 },
      { header: 'Cell No', key: 'cellNo', width: 16 },
      { header: 'Course Name', key: 'courseName', width: 26 },
      { header: 'Course Duration', key: 'duration', width: 14 },
      { header: 'Course Status', key: 'enrollmentStatus', width: 14 },
      { header: 'Course Completed?', key: 'isCompleted', width: 16 },
      { header: 'Completed Date', key: 'completedDate', width: 14 },
      { header: 'Assigned Teacher', key: 'assignedTeacher', width: 22 },
      { header: 'Time Slot', key: 'timeSlot', width: 22 },
      { header: 'Month #', key: 'monthNumber', width: 10 },
      { header: 'Installment Title', key: 'installmentTitle', width: 30 },
      { header: 'Due Date', key: 'dueDate', width: 14 },
      { header: 'Fee Amount (PKR)', key: 'feeAmount', width: 16 },
      { header: 'Paid Amount (PKR)', key: 'paidAmount', width: 16 },
      { header: 'Remaining (PKR)', key: 'remainingAmount', width: 16 },
      { header: 'Fee Status', key: 'feeStatus', width: 14 },
      { header: 'Receipt No(s)', key: 'receipts', width: 22 },
      { header: 'Payment Date(s)', key: 'paymentDates', width: 22 },
      { header: 'Payment Method(s)', key: 'paymentMethods', width: 18 }
    ];
    monthlySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    monthlySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };

    for (const en of enrollments) {
      const s = studentById.get(en.studentId);
      const c = courseById.get(en.courseId);
      const fp = feePlanByEnrollmentId.get(en.id);
      const insts = fp ? feeInstallments.filter(fi => fi.feePlanId === fp.id) : [];

      if (insts.length === 0) {
        monthlySheet.addRow({
          admissionNo: s?.admissionNo || '',
          studentName: s?.name || '',
          fatherName: s?.fatherName || '',
          cellNo: s?.cellNo || '',
          courseName: c?.name || '',
          duration: c?.duration || '',
          enrollmentStatus: en.status,
          isCompleted: en.status === 'completed' ? 'Yes' : 'No',
          completedDate: en.completedAt ? new Date(en.completedAt).toISOString().split('T')[0] : '',
          assignedTeacher: en.assignedTeacher || s?.assignedTeacher || '',
          timeSlot: en.timeSlot || s?.session || '',
          monthNumber: 1,
          installmentTitle: 'No Installments Generated',
          dueDate: '',
          feeAmount: 0,
          paidAmount: 0,
          remainingAmount: 0,
          feeStatus: 'N/A',
          receipts: '',
          paymentDates: '',
          paymentMethods: ''
        });
      } else {
        for (const inst of insts) {
          const instPayments = payments.filter(p => p.feeInstallmentId === inst.id);
          const remaining = Math.max(0, (inst.amount || 0) - (inst.paidAmount || 0));
          monthlySheet.addRow({
            admissionNo: s?.admissionNo || '',
            studentName: s?.name || '',
            fatherName: s?.fatherName || '',
            cellNo: s?.cellNo || '',
            courseName: c?.name || '',
            duration: c?.duration || '',
            enrollmentStatus: en.status,
            isCompleted: en.status === 'completed' ? 'Yes' : 'No',
            completedDate: en.completedAt ? new Date(en.completedAt).toISOString().split('T')[0] : '',
            assignedTeacher: en.assignedTeacher || s?.assignedTeacher || '',
            timeSlot: en.timeSlot || s?.session || '',
            monthNumber: inst.monthNumber,
            installmentTitle: inst.title,
            dueDate: inst.dueDate ? new Date(inst.dueDate).toISOString().split('T')[0] : '',
            feeAmount: inst.amount,
            paidAmount: inst.paidAmount,
            remainingAmount: remaining,
            feeStatus: inst.status,
            receipts: instPayments.map(p => p.receiptNo).join(', '),
            paymentDates: instPayments.map(p => new Date(p.paymentDate).toISOString().split('T')[0]).join(', '),
            paymentMethods: instPayments.map(p => p.paymentMethod).join(', ')
          });
        }
      }
    }

    // Helper function to add structured table sheets (keeps exact IDs & relations for restore!)
    const addTableSheet = (sheetName: string, data: any[], fallbackHeaders: string[] = []) => {
      const sheet = workbook.addWorksheet(sheetName);
      const keys = data.length > 0 ? Object.keys(data[0]) : fallbackHeaders;
      if (keys.length === 0) return;

      sheet.columns = keys.map(k => ({
        header: k,
        key: k,
        width: Math.max(k.length + 4, 16)
      }));

      sheet.getRow(1).font = { bold: true };

      data.forEach(item => {
        const rowData: Record<string, any> = {};
        for (const k of keys) {
          const val = item[k];
          if (val instanceof Date) {
            rowData[k] = val.toISOString();
          } else if (typeof val === 'object' && val !== null) {
            rowData[k] = JSON.stringify(val);
          } else {
            rowData[k] = val;
          }
        }
        sheet.addRow(rowData);
      });
    };

    // Relational DB Tables (Users: passwordHash only, NEVER plaintext)
    addTableSheet('Users', users.map(u => ({
      id: u.id,
      email: u.email,
      phone: u.phone,
      passwordHash: u.passwordHash,
      role: u.role,
      name: u.name,
      avatar: u.avatar,
      isActive: u.isActive,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt
    })), ['id', 'email', 'phone', 'passwordHash', 'role', 'name', 'avatar', 'isActive', 'createdAt', 'updatedAt']);

    addTableSheet('Students', students.map(s => ({
      ...s,
      accountEmail: userById.get(s.userId)?.email || ''
    })), ['id', 'admissionNo', 'userId', 'name', 'fatherName', 'qualification', 'domicile', 'nicNo', 'gender', 'cellNo', 'guardianCellNo', 'address', 'status', 'session', 'assignedTeacher', 'admissionDate']);

    addTableSheet('Courses', courses, ['id', 'courseNo', 'name', 'duration', 'feeModel', 'feeAmount', 'status', 'description']);
    addTableSheet('Modules', modules, ['id', 'courseId', 'title', 'orderIndex', 'monthNumber', 'description']);
    addTableSheet('Lessons', lessons, ['id', 'moduleId', 'title', 'description', 'orderIndex', 'monthNumber', 'isDemo', 'videoUrl', 'durationMins', 'pdfUrl', 'codeUrl', 'assignmentUrl']);

    addTableSheet('Enrollments', enrollments.map(e => ({
      ...e,
      admissionNo: studentById.get(e.studentId)?.admissionNo || '',
      studentName: studentById.get(e.studentId)?.name || '',
      fatherName: studentById.get(e.studentId)?.fatherName || '',
      courseName: courseById.get(e.courseId)?.name || '',
      isCourseCompleted: e.status === 'completed' ? 'Yes' : 'No'
    })), ['id', 'studentId', 'courseId', 'status', 'durationType', 'assignedTeacher', 'timeSlot', 'enrolledAt', 'completedAt', 'currentMonth']);

    addTableSheet('UnlockOverrides', unlockOverrides, ['id', 'enrollmentId', 'monthNumber', 'lessonId', 'isUnlocked', 'reason', 'overrideByAdmin', 'createdAt']);

    addTableSheet('FeePlans', feePlans.map(fp => {
      const en = enrollmentById.get(fp.enrollmentId);
      const s = en ? studentById.get(en.studentId) : undefined;
      const c = en ? courseById.get(en.courseId) : undefined;
      return {
        ...fp,
        admissionNo: s?.admissionNo || '',
        studentName: s?.name || '',
        courseName: c?.name || ''
      };
    }), ['id', 'enrollmentId', 'admissionFee', 'monthlyFee', 'totalCourseFee', 'discountAmount', 'discountReason', 'finalTotal']);

    addTableSheet('FeeInstallments', feeInstallments.map(fi => {
      const fp = feePlanById.get(fi.feePlanId);
      const en = fp ? enrollmentById.get(fp.enrollmentId) : undefined;
      const s = en ? studentById.get(en.studentId) : undefined;
      const c = en ? courseById.get(en.courseId) : undefined;
      return {
        ...fi,
        admissionNo: s?.admissionNo || '',
        studentName: s?.name || '',
        fatherName: s?.fatherName || '',
        courseName: c?.name || '',
        remainingAmount: Math.max(0, (fi.amount || 0) - (fi.paidAmount || 0))
      };
    }), ['id', 'feePlanId', 'title', 'monthNumber', 'amount', 'dueDate', 'paidAmount', 'status']);

    addTableSheet('Payments', payments.map(p => {
      const s = studentById.get(p.studentId);
      const inst = p.feeInstallmentId ? installmentById.get(p.feeInstallmentId) : undefined;
      const fp = inst ? feePlanById.get(inst.feePlanId) : undefined;
      const en = fp ? enrollmentById.get(fp.enrollmentId) : undefined;
      const c = en ? courseById.get(en.courseId) : undefined;
      return {
        ...p,
        admissionNo: s?.admissionNo || '',
        studentName: s?.name || '',
        fatherName: s?.fatherName || '',
        courseName: c?.name || '',
        installmentTitle: inst?.title || ''
      };
    }), ['id', 'receiptNo', 'studentId', 'feeInstallmentId', 'amount', 'paymentDate', 'paymentMethod', 'referenceNo', 'receivedBy', 'teacherName', 'notes']);

    addTableSheet('Batches', batches.map(b => ({
      ...b,
      courseName: courseById.get(b.courseId)?.name || ''
    })), ['id', 'name', 'courseId', 'teacherName', 'timeSlot', 'startTime', 'endTime', 'daysOfWeek', 'maxStudents', 'isActive']);

    addTableSheet('BatchStudents', batchStudents.map(bs => ({
      ...bs,
      batchName: batchById.get(bs.batchId)?.name || '',
      admissionNo: studentById.get(bs.studentId)?.admissionNo || '',
      studentName: studentById.get(bs.studentId)?.name || ''
    })), ['id', 'batchId', 'studentId', 'joinedAt']);

    addTableSheet('ClassSessions', classSessions.map(cs => ({
      ...cs,
      batchName: batchById.get(cs.batchId)?.name || ''
    })), ['id', 'batchId', 'date', 'topic', 'status', 'notes']);

    addTableSheet('Attendances', attendances.map(a => {
      const s = studentById.get(a.studentId);
      const cs = sessionById.get(a.classSessionId);
      return {
        ...a,
        admissionNo: s?.admissionNo || '',
        studentName: s?.name || '',
        sessionDate: cs?.date || '',
        topic: cs?.topic || ''
      };
    }), ['id', 'classSessionId', 'studentId', 'status', 'markedAt', 'notes']);

    addTableSheet('Assessments', assessments, ['id', 'courseId', 'title', 'passingMarksPercent', 'durationMins']);
    addTableSheet('AssessmentQuestions', assessmentQuestions, ['id', 'assessmentId', 'questionText', 'optionA', 'optionB', 'optionC', 'optionD', 'correctOption', 'explanation']);
    addTableSheet('StudentAssessments', studentAssessments, ['id', 'assessmentId', 'studentId', 'scorePercent', 'marksObtained', 'totalMarks', 'passed', 'completedAt', 'certificateId']);

    addTableSheet('Certificates', certificates.map(c => ({
      ...c,
      admissionNo: studentById.get(c.studentId)?.admissionNo || '',
      studentName: studentById.get(c.studentId)?.name || '',
      fatherName: studentById.get(c.studentId)?.fatherName || '',
      courseName: courseById.get(c.courseId)?.name || ''
    })), ['id', 'certificateNo', 'studentId', 'courseId', 'issueDate', 'grade', 'remarks', 'verificationCode']);

    addTableSheet('Announcements', announcements, ['id', 'title', 'content', 'targetRole', 'authorId', 'createdAt']);
    addTableSheet('Settings', settings, ['id', 'key', 'value', 'updatedAt']);
    addTableSheet('AuditLogs', auditLogs, ['id', 'action', 'details', 'adminId', 'createdAt']);

    await prisma.auditLog.create({
      data: {
        action: 'SYSTEM_BACKUP_DOWNLOAD',
        details: `Full Excel backup downloaded by ${session.name} (${session.userId}).`,
        adminId: session.userId
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename=MaxTech_FullBackup_${new Date().toISOString().split('T')[0]}.xlsx`
      }
    });
  } catch (error: any) {
    console.error('Backup export failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
