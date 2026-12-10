import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import ExcelJS from 'exceljs';

function parseSheetRows(sheet: ExcelJS.Worksheet): any[] {
  const rows: any[] = [];
  const headerRow = sheet.getRow(1);
  const headers: string[] = [];

  headerRow.eachCell((cell, colNumber) => {
    headers[colNumber] = String(cell.value || '').trim();
  });

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const obj: Record<string, any> = {};
    let hasValue = false;

    row.eachCell((cell, colNumber) => {
      const header = headers[colNumber];
      if (header) {
        let val = cell.value;
        if (typeof val === 'object' && val !== null) {
          if ('result' in val) val = (val as any).result;
          else if ('text' in val) val = (val as any).text;
        }
        obj[header] = val;
        if (val !== undefined && val !== null && val !== '') hasValue = true;
      }
    });

    if (hasValue) {
      rows.push(obj);
    }
  });

  return rows;
}

const REPORT_ONLY_SHEETS = new Set([
  'Metadata',
  'Student_Full_Summary',
  'Student_Monthly_Fee_Details'
]);

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const mode = (formData.get('mode') as string) || 'preview'; // preview, merge, replace
    const confirmWord = (formData.get('confirmWord') as string) || '';

    if (!file) {
      return NextResponse.json({ error: 'No backup file uploaded' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as any);

    const sheetNames = workbook.worksheets.map(w => w.name);
    const requiredSheets = ['Students', 'Courses', 'Enrollments', 'Users'];
    const missingSheets = requiredSheets.filter(s => !sheetNames.includes(s));

    if (missingSheets.length > 0) {
      return NextResponse.json({
        error: `Invalid backup file format. Missing required sheets: ${missingSheets.join(', ')}`
      }, { status: 400 });
    }

    const counts: Record<string, number> = {};
    const parsedData: Record<string, any[]> = {};

    workbook.worksheets.forEach(ws => {
      if (REPORT_ONLY_SHEETS.has(ws.name)) return;
      const rows = parseSheetRows(ws);
      counts[ws.name] = rows.length;
      parsedData[ws.name] = rows;
    });

    if (mode === 'preview') {
      return NextResponse.json({
        preview: true,
        valid: true,
        sheetNames,
        counts,
        message: 'Backup file validated successfully. Ready to restore.'
      });
    }

    if (mode === 'replace' && confirmWord !== 'CONFIRM_RESTORE') {
      return NextResponse.json({
        error: 'To perform a full replace restore, you must type CONFIRM_RESTORE in the confirmation field.'
      }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      if (mode === 'replace') {
        await tx.attendance.deleteMany();
        await tx.classSession.deleteMany();
        await tx.batchStudent.deleteMany();
        await tx.batch.deleteMany();
        await tx.payment.deleteMany();
        await tx.feeInstallment.deleteMany();
        await tx.feePlan.deleteMany();
        await tx.unlockOverride.deleteMany();
        await tx.enrollment.deleteMany();
        await tx.certificate.deleteMany();
        await tx.studentAssessment.deleteMany();
        await tx.assessmentQuestion.deleteMany();
        await tx.assessment.deleteMany();
        await tx.lesson.deleteMany();
        await tx.module.deleteMany();
        await tx.course.deleteMany();
        await tx.student.deleteMany();
        await tx.announcement.deleteMany();
        await tx.user.deleteMany({
          where: { id: { not: session.userId } }
        });
      }

      const toDate = (v: any) => (v ? new Date(v) : undefined);

      // 1. Users
      for (const u of parsedData['Users'] || []) {
        if (!u.id) continue;
        await tx.user.upsert({
          where: { id: String(u.id) },
          update: {
            email: u.email ? String(u.email) : null,
            phone: u.phone ? String(u.phone) : null,
            role: u.role || 'STUDENT',
            name: u.name || 'User',
            isActive: u.isActive !== false && u.isActive !== 'false'
          },
          create: {
            id: String(u.id),
            email: u.email ? String(u.email) : null,
            phone: u.phone ? String(u.phone) : null,
            passwordHash: u.passwordHash || '$2a$10$7Z2.HlPqJ8zR9y8G7h5e4eH4c2y9e0e1e2e3e4e5e6e7e8e9',
            role: u.role || 'STUDENT',
            name: u.name || 'User',
            isActive: u.isActive !== false && u.isActive !== 'false'
          }
        });
      }

      // 2. Students
      for (const s of parsedData['Students'] || []) {
        if (!s.id) continue;
        await tx.student.upsert({
          where: { id: String(s.id) },
          update: {
            admissionNo: String(s.admissionNo),
            name: String(s.name),
            fatherName: String(s.fatherName || ''),
            qualification: s.qualification || 'Matric',
            domicile: s.domicile || 'Swat',
            nicNo: String(s.nicNo || 'Pending'),
            gender: s.gender || 'Male',
            cellNo: String(s.cellNo || ''),
            guardianCellNo: s.guardianCellNo || '',
            address: s.address || '',
            status: s.status || 'ACTIVE',
            session: s.session || null,
            assignedTeacher: s.assignedTeacher || null
          },
          create: {
            id: String(s.id),
            admissionNo: String(s.admissionNo),
            userId: String(s.userId),
            name: String(s.name),
            fatherName: String(s.fatherName || ''),
            qualification: s.qualification || 'Matric',
            domicile: s.domicile || 'Swat',
            nicNo: String(s.nicNo || 'Pending'),
            gender: s.gender || 'Male',
            cellNo: String(s.cellNo || ''),
            guardianCellNo: s.guardianCellNo || '',
            address: s.address || '',
            status: s.status || 'ACTIVE',
            session: s.session || null,
            assignedTeacher: s.assignedTeacher || null,
            admissionDate: toDate(s.admissionDate) || new Date()
          }
        });
      }

      // 3. Courses
      for (const c of parsedData['Courses'] || []) {
        if (!c.id) continue;
        await tx.course.upsert({
          where: { id: String(c.id) },
          update: {
            name: String(c.name),
            duration: String(c.duration),
            feeModel: c.feeModel || 'monthly',
            feeAmount: Number(c.feeAmount) || 0,
            status: c.status || 'active',
            description: c.description || null
          },
          create: {
            id: String(c.id),
            courseNo: Number(c.courseNo) || 1,
            name: String(c.name),
            duration: String(c.duration),
            feeModel: c.feeModel || 'monthly',
            feeAmount: Number(c.feeAmount) || 0,
            status: c.status || 'active',
            description: c.description || null
          }
        });
      }

      // 4. Modules
      for (const m of parsedData['Modules'] || []) {
        if (!m.id) continue;
        await tx.module.upsert({
          where: { id: String(m.id) },
          update: {
            title: String(m.title),
            monthNumber: Number(m.monthNumber) || 1,
            orderIndex: Number(m.orderIndex) || 0,
            description: m.description || null
          },
          create: {
            id: String(m.id),
            courseId: String(m.courseId),
            title: String(m.title),
            monthNumber: Number(m.monthNumber) || 1,
            orderIndex: Number(m.orderIndex) || 0,
            description: m.description || null
          }
        });
      }

      // 5. Lessons
      for (const l of parsedData['Lessons'] || []) {
        if (!l.id) continue;
        await tx.lesson.upsert({
          where: { id: String(l.id) },
          update: {
            title: String(l.title),
            description: l.description || null,
            videoUrl: l.videoUrl || null,
            pdfUrl: l.pdfUrl || null,
            codeUrl: l.codeUrl || null,
            assignmentUrl: l.assignmentUrl || null,
            isDemo: l.isDemo === true || l.isDemo === 'true' || l.isDemo === 1,
            durationMins: Number(l.durationMins) || 30
          },
          create: {
            id: String(l.id),
            moduleId: String(l.moduleId),
            title: String(l.title),
            description: l.description || null,
            orderIndex: Number(l.orderIndex) || 0,
            monthNumber: Number(l.monthNumber) || 1,
            videoUrl: l.videoUrl || null,
            pdfUrl: l.pdfUrl || null,
            codeUrl: l.codeUrl || null,
            assignmentUrl: l.assignmentUrl || null,
            isDemo: l.isDemo === true || l.isDemo === 'true' || l.isDemo === 1,
            durationMins: Number(l.durationMins) || 30
          }
        });
      }

      // 6. Enrollments
      for (const e of parsedData['Enrollments'] || []) {
        if (!e.id) continue;
        await tx.enrollment.upsert({
          where: { id: String(e.id) },
          update: {
            status: e.status || 'active',
            assignedTeacher: e.assignedTeacher || null,
            timeSlot: e.timeSlot || null,
            currentMonth: Number(e.currentMonth) || 1,
            completedAt: toDate(e.completedAt) || null
          },
          create: {
            id: String(e.id),
            studentId: String(e.studentId),
            courseId: String(e.courseId),
            status: e.status || 'active',
            assignedTeacher: e.assignedTeacher || null,
            timeSlot: e.timeSlot || null,
            currentMonth: Number(e.currentMonth) || 1,
            enrolledAt: toDate(e.enrolledAt) || new Date(),
            completedAt: toDate(e.completedAt) || null
          }
        });
      }

      // 7. UnlockOverrides
      for (const uo of parsedData['UnlockOverrides'] || []) {
        if (!uo.id) continue;
        await tx.unlockOverride.upsert({
          where: { id: String(uo.id) },
          update: {
            isUnlocked: uo.isUnlocked !== false && uo.isUnlocked !== 'false',
            reason: uo.reason || null
          },
          create: {
            id: String(uo.id),
            enrollmentId: String(uo.enrollmentId),
            monthNumber: uo.monthNumber ? Number(uo.monthNumber) : null,
            lessonId: uo.lessonId ? String(uo.lessonId) : null,
            isUnlocked: uo.isUnlocked !== false && uo.isUnlocked !== 'false',
            reason: uo.reason || null,
            overrideByAdmin: uo.overrideByAdmin || null
          }
        });
      }

      // 8. Fee Plans
      for (const fp of parsedData['FeePlans'] || []) {
        if (!fp.id) continue;
        await tx.feePlan.upsert({
          where: { id: String(fp.id) },
          update: {
            admissionFee: Number(fp.admissionFee) || 0,
            monthlyFee: Number(fp.monthlyFee) || 0,
            totalCourseFee: Number(fp.totalCourseFee) || 0,
            finalTotal: Number(fp.finalTotal) || 0
          },
          create: {
            id: String(fp.id),
            enrollmentId: String(fp.enrollmentId),
            admissionFee: Number(fp.admissionFee) || 0,
            monthlyFee: Number(fp.monthlyFee) || 0,
            totalCourseFee: Number(fp.totalCourseFee) || 0,
            finalTotal: Number(fp.finalTotal) || 0
          }
        });
      }

      // 9. Fee Installments
      for (const fi of parsedData['FeeInstallments'] || []) {
        if (!fi.id) continue;
        await tx.feeInstallment.upsert({
          where: { id: String(fi.id) },
          update: {
            paidAmount: Number(fi.paidAmount) || 0,
            status: fi.status || 'UNPAID',
            dueDate: toDate(fi.dueDate) || new Date()
          },
          create: {
            id: String(fi.id),
            feePlanId: String(fi.feePlanId),
            title: String(fi.title),
            monthNumber: Number(fi.monthNumber) || 1,
            amount: Number(fi.amount) || 0,
            paidAmount: Number(fi.paidAmount) || 0,
            dueDate: toDate(fi.dueDate) || new Date(),
            status: fi.status || 'UNPAID'
          }
        });
      }

      // 10. Payments
      for (const p of parsedData['Payments'] || []) {
        if (!p.id) continue;
        await tx.payment.upsert({
          where: { id: String(p.id) },
          update: {
            amount: Number(p.amount) || 0,
            paymentMethod: p.paymentMethod || 'CASH',
            teacherName: p.teacherName || null
          },
          create: {
            id: String(p.id),
            receiptNo: String(p.receiptNo),
            studentId: String(p.studentId),
            feeInstallmentId: p.feeInstallmentId ? String(p.feeInstallmentId) : null,
            amount: Number(p.amount) || 0,
            paymentDate: toDate(p.paymentDate) || new Date(),
            paymentMethod: p.paymentMethod || 'CASH',
            referenceNo: p.referenceNo || null,
            receivedBy: p.receivedBy || 'Admin',
            teacherName: p.teacherName || null,
            notes: p.notes || null
          }
        });
      }

      // 11. Batches
      for (const b of parsedData['Batches'] || []) {
        if (!b.id) continue;
        await tx.batch.upsert({
          where: { id: String(b.id) },
          update: {
            name: String(b.name),
            teacherName: String(b.teacherName),
            timeSlot: String(b.timeSlot),
            startTime: String(b.startTime),
            endTime: String(b.endTime),
            isActive: b.isActive !== false && b.isActive !== 'false'
          },
          create: {
            id: String(b.id),
            name: String(b.name),
            courseId: String(b.courseId),
            teacherName: String(b.teacherName),
            timeSlot: String(b.timeSlot),
            startTime: String(b.startTime),
            endTime: String(b.endTime),
            daysOfWeek: b.daysOfWeek || 'Mon,Tue,Wed,Thu,Fri,Sat',
            maxStudents: Number(b.maxStudents) || 20,
            isActive: b.isActive !== false && b.isActive !== 'false'
          }
        });
      }

      // 12. BatchStudents
      for (const bs of parsedData['BatchStudents'] || []) {
        if (!bs.id) continue;
        await tx.batchStudent.upsert({
          where: { id: String(bs.id) },
          update: {},
          create: {
            id: String(bs.id),
            batchId: String(bs.batchId),
            studentId: String(bs.studentId),
            joinedAt: toDate(bs.joinedAt) || new Date()
          }
        });
      }

      // 13. ClassSessions
      for (const cs of parsedData['ClassSessions'] || []) {
        if (!cs.id) continue;
        await tx.classSession.upsert({
          where: { id: String(cs.id) },
          update: {
            status: cs.status || 'SCHEDULED',
            topic: cs.topic || null
          },
          create: {
            id: String(cs.id),
            batchId: String(cs.batchId),
            date: toDate(cs.date) || new Date(),
            topic: cs.topic || null,
            status: cs.status || 'SCHEDULED',
            notes: cs.notes || null
          }
        });
      }

      // 14. Attendances
      for (const a of parsedData['Attendances'] || []) {
        if (!a.id) continue;
        await tx.attendance.upsert({
          where: { id: String(a.id) },
          update: {
            status: a.status || 'PRESENT',
            notes: a.notes || null
          },
          create: {
            id: String(a.id),
            classSessionId: String(a.classSessionId),
            studentId: String(a.studentId),
            status: a.status || 'PRESENT',
            markedAt: toDate(a.markedAt) || new Date(),
            notes: a.notes || null
          }
        });
      }

      // 15. Certificates
      for (const c of parsedData['Certificates'] || []) {
        if (!c.id) continue;
        await tx.certificate.upsert({
          where: { id: String(c.id) },
          update: {
            certificateNo: String(c.certificateNo),
            grade: c.grade || null,
            remarks: c.remarks || null,
            issueDate: toDate(c.issueDate) || new Date()
          },
          create: {
            id: String(c.id),
            certificateNo: String(c.certificateNo),
            studentId: String(c.studentId),
            courseId: String(c.courseId),
            issueDate: toDate(c.issueDate) || new Date(),
            grade: c.grade || 'A',
            remarks: c.remarks || null,
            verificationCode: c.verificationCode || `MT-VERIFY-${Math.floor(100000 + Math.random() * 900000)}`
          }
        });
      }

      // 16. Settings
      for (const st of parsedData['Settings'] || []) {
        if (!st.key) continue;
        await tx.setting.upsert({
          where: { key: String(st.key) },
          update: { value: String(st.value || '') },
          create: {
            key: String(st.key),
            value: String(st.value || '')
          }
        });
      }

      await tx.auditLog.create({
        data: {
          action: `SYSTEM_RESTORE_${mode.toUpperCase()}`,
          details: `System restored via Excel backup in ${mode} mode by ${session.name} (${session.userId}).`,
          adminId: session.userId
        }
      });
    }, {
      timeout: 45000
    });

    return NextResponse.json({
      success: true,
      message: `System restored successfully in ${mode.toUpperCase()} mode.`,
      counts
    });
  } catch (error: any) {
    console.error('Backup restore failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
