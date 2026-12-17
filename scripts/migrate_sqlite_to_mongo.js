const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const DEFAULT_DUMP = 'C:\\Users\\Shah Saib\\.gemini\\antigravity\\brain\\05d92ec6-95de-482f-af88-c73e40a3ccc8\\scratch\\sqlite_dump.json';

function toDate(val) {
  return val ? new Date(val) : null;
}

async function migrate() {
  const dumpPath = process.argv[2] || DEFAULT_DUMP;
  if (!fs.existsSync(dumpPath)) {
    throw new Error(`Dump file not found at: ${dumpPath}`);
  }

  const data = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));
  console.log('Loaded SQLite dump. Migrating records to MongoDB Atlas...');

  // 1. Settings
  for (const s of data.settings || []) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { id: s.id, key: s.key, value: s.value }
    });
  }
  console.log(`Settings: ${(data.settings || []).length}`);

  // 2. Users
  for (const u of data.users || []) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {
        email: u.email,
        phone: u.phone,
        passwordHash: u.passwordHash,
        role: u.role,
        name: u.name,
        avatar: u.avatar,
        isActive: u.isActive
      },
      create: {
        id: u.id,
        email: u.email,
        phone: u.phone,
        passwordHash: u.passwordHash,
        role: u.role,
        name: u.name,
        avatar: u.avatar,
        isActive: u.isActive,
        createdAt: toDate(u.createdAt) || new Date()
      }
    });
  }
  console.log(`Users: ${(data.users || []).length}`);

  // 3. Students
  for (const st of data.students || []) {
    await prisma.student.upsert({
      where: { id: st.id },
      update: {
        admissionNo: st.admissionNo,
        userId: st.userId,
        name: st.name,
        fatherName: st.fatherName,
        qualification: st.qualification,
        domicile: st.domicile,
        nicNo: st.nicNo,
        gender: st.gender,
        cellNo: st.cellNo,
        guardianCellNo: st.guardianCellNo,
        address: st.address,
        photoUrl: st.photoUrl,
        status: st.status,
        durationType: st.durationType,
        session: st.session,
        assignedTeacher: st.assignedTeacher,
        admissionDate: toDate(st.admissionDate) || new Date(),
        notes: st.notes
      },
      create: {
        id: st.id,
        admissionNo: st.admissionNo,
        userId: st.userId,
        name: st.name,
        fatherName: st.fatherName,
        qualification: st.qualification,
        domicile: st.domicile,
        nicNo: st.nicNo,
        gender: st.gender,
        cellNo: st.cellNo,
        guardianCellNo: st.guardianCellNo,
        address: st.address,
        photoUrl: st.photoUrl,
        status: st.status,
        durationType: st.durationType,
        session: st.session,
        assignedTeacher: st.assignedTeacher,
        admissionDate: toDate(st.admissionDate) || new Date(),
        notes: st.notes,
        createdAt: toDate(st.createdAt) || new Date()
      }
    });
  }
  console.log(`Students: ${(data.students || []).length}`);

  // 4. Courses
  for (const c of data.courses || []) {
    await prisma.course.upsert({
      where: { id: c.id },
      update: {
        courseNo: c.courseNo,
        name: c.name,
        duration: c.duration,
        feeModel: c.feeModel,
        feeAmount: c.feeAmount,
        status: c.status,
        description: c.description
      },
      create: {
        id: c.id,
        courseNo: c.courseNo,
        name: c.name,
        duration: c.duration,
        feeModel: c.feeModel,
        feeAmount: c.feeAmount,
        status: c.status,
        description: c.description,
        createdAt: toDate(c.createdAt) || new Date()
      }
    });
  }
  console.log(`Courses: ${(data.courses || []).length}`);

  // 5. Modules
  for (const m of data.modules || []) {
    await prisma.module.upsert({
      where: { id: m.id },
      update: {
        courseId: m.courseId,
        title: m.title,
        orderIndex: m.orderIndex,
        monthNumber: m.monthNumber,
        description: m.description
      },
      create: {
        id: m.id,
        courseId: m.courseId,
        title: m.title,
        orderIndex: m.orderIndex,
        monthNumber: m.monthNumber,
        description: m.description,
        createdAt: toDate(m.createdAt) || new Date()
      }
    });
  }
  console.log(`Modules: ${(data.modules || []).length}`);

  // 6. Lessons
  for (const l of data.lessons || []) {
    await prisma.lesson.upsert({
      where: { id: l.id },
      update: {
        moduleId: l.moduleId,
        title: l.title,
        description: l.description,
        orderIndex: l.orderIndex,
        monthNumber: l.monthNumber,
        isDemo: l.isDemo,
        videoUrl: l.videoUrl,
        durationMins: l.durationMins,
        pdfUrl: l.pdfUrl,
        codeUrl: l.codeUrl,
        assignmentUrl: l.assignmentUrl
      },
      create: {
        id: l.id,
        moduleId: l.moduleId,
        title: l.title,
        description: l.description,
        orderIndex: l.orderIndex,
        monthNumber: l.monthNumber,
        isDemo: l.isDemo,
        videoUrl: l.videoUrl,
        durationMins: l.durationMins,
        pdfUrl: l.pdfUrl,
        codeUrl: l.codeUrl,
        assignmentUrl: l.assignmentUrl,
        createdAt: toDate(l.createdAt) || new Date()
      }
    });
  }
  console.log(`Lessons: ${(data.lessons || []).length}`);

  // 7. Enrollments
  for (const e of data.enrollments || []) {
    await prisma.enrollment.upsert({
      where: { id: e.id },
      update: {
        studentId: e.studentId,
        courseId: e.courseId,
        status: e.status,
        durationType: e.durationType,
        assignedTeacher: e.assignedTeacher,
        timeSlot: e.timeSlot,
        enrolledAt: toDate(e.enrolledAt) || new Date(),
        completedAt: toDate(e.completedAt),
        currentMonth: e.currentMonth
      },
      create: {
        id: e.id,
        studentId: e.studentId,
        courseId: e.courseId,
        status: e.status,
        durationType: e.durationType,
        assignedTeacher: e.assignedTeacher,
        timeSlot: e.timeSlot,
        enrolledAt: toDate(e.enrolledAt) || new Date(),
        completedAt: toDate(e.completedAt),
        currentMonth: e.currentMonth
      }
    });
  }
  console.log(`Enrollments: ${(data.enrollments || []).length}`);

  // 8. UnlockOverrides
  for (const uo of data.unlockOverrides || []) {
    await prisma.unlockOverride.upsert({
      where: { id: uo.id },
      update: {
        enrollmentId: uo.enrollmentId,
        monthNumber: uo.monthNumber,
        lessonId: uo.lessonId,
        isUnlocked: uo.isUnlocked,
        reason: uo.reason,
        overrideByAdmin: uo.overrideByAdmin
      },
      create: {
        id: uo.id,
        enrollmentId: uo.enrollmentId,
        monthNumber: uo.monthNumber,
        lessonId: uo.lessonId,
        isUnlocked: uo.isUnlocked,
        reason: uo.reason,
        overrideByAdmin: uo.overrideByAdmin,
        createdAt: toDate(uo.createdAt) || new Date()
      }
    });
  }

  // 9. FeePlans
  for (const fp of data.feePlans || []) {
    await prisma.feePlan.upsert({
      where: { id: fp.id },
      update: {
        enrollmentId: fp.enrollmentId,
        admissionFee: fp.admissionFee,
        monthlyFee: fp.monthlyFee,
        totalCourseFee: fp.totalCourseFee,
        discountAmount: fp.discountAmount,
        discountReason: fp.discountReason,
        finalTotal: fp.finalTotal
      },
      create: {
        id: fp.id,
        enrollmentId: fp.enrollmentId,
        admissionFee: fp.admissionFee,
        monthlyFee: fp.monthlyFee,
        totalCourseFee: fp.totalCourseFee,
        discountAmount: fp.discountAmount,
        discountReason: fp.discountReason,
        finalTotal: fp.finalTotal,
        createdAt: toDate(fp.createdAt) || new Date()
      }
    });
  }
  console.log(`FeePlans: ${(data.feePlans || []).length}`);

  // 10. FeeInstallments
  for (const fi of data.feeInstallments || []) {
    await prisma.feeInstallment.upsert({
      where: { id: fi.id },
      update: {
        feePlanId: fi.feePlanId,
        title: fi.title,
        monthNumber: fi.monthNumber,
        amount: fi.amount,
        dueDate: toDate(fi.dueDate) || new Date(),
        paidAmount: fi.paidAmount,
        status: fi.status
      },
      create: {
        id: fi.id,
        feePlanId: fi.feePlanId,
        title: fi.title,
        monthNumber: fi.monthNumber,
        amount: fi.amount,
        dueDate: toDate(fi.dueDate) || new Date(),
        paidAmount: fi.paidAmount,
        status: fi.status,
        createdAt: toDate(fi.createdAt) || new Date()
      }
    });
  }
  console.log(`FeeInstallments: ${(data.feeInstallments || []).length}`);

  // 11. Payments
  for (const p of data.payments || []) {
    await prisma.payment.upsert({
      where: { id: p.id },
      update: {
        receiptNo: p.receiptNo,
        studentId: p.studentId,
        feeInstallmentId: p.feeInstallmentId,
        amount: p.amount,
        paymentDate: toDate(p.paymentDate) || new Date(),
        paymentMethod: p.paymentMethod,
        referenceNo: p.referenceNo,
        receivedBy: p.receivedBy,
        teacherName: p.teacherName,
        notes: p.notes
      },
      create: {
        id: p.id,
        receiptNo: p.receiptNo,
        studentId: p.studentId,
        feeInstallmentId: p.feeInstallmentId,
        amount: p.amount,
        paymentDate: toDate(p.paymentDate) || new Date(),
        paymentMethod: p.paymentMethod,
        referenceNo: p.referenceNo,
        receivedBy: p.receivedBy,
        teacherName: p.teacherName,
        notes: p.notes,
        createdAt: toDate(p.createdAt) || new Date()
      }
    });
  }
  console.log(`Payments: ${(data.payments || []).length}`);

  // 12. Batches & BatchStudents & ClassSessions & Attendances
  for (const b of data.batches || []) {
    await prisma.batch.upsert({
      where: { id: b.id },
      update: {
        name: b.name,
        courseId: b.courseId,
        teacherName: b.teacherName,
        timeSlot: b.timeSlot,
        startTime: b.startTime,
        endTime: b.endTime,
        daysOfWeek: b.daysOfWeek,
        maxStudents: b.maxStudents,
        isActive: b.isActive
      },
      create: {
        id: b.id,
        name: b.name,
        courseId: b.courseId,
        teacherName: b.teacherName,
        timeSlot: b.timeSlot,
        startTime: b.startTime,
        endTime: b.endTime,
        daysOfWeek: b.daysOfWeek,
        maxStudents: b.maxStudents,
        isActive: b.isActive,
        createdAt: toDate(b.createdAt) || new Date()
      }
    });
  }
  for (const bs of data.batchStudents || []) {
    await prisma.batchStudent.upsert({
      where: { id: bs.id },
      update: { batchId: bs.batchId, studentId: bs.studentId },
      create: {
        id: bs.id,
        batchId: bs.batchId,
        studentId: bs.studentId,
        joinedAt: toDate(bs.joinedAt) || new Date()
      }
    });
  }
  for (const cs of data.classSessions || []) {
    await prisma.classSession.upsert({
      where: { id: cs.id },
      update: {
        batchId: cs.batchId,
        date: toDate(cs.date) || new Date(),
        topic: cs.topic,
        status: cs.status,
        notes: cs.notes
      },
      create: {
        id: cs.id,
        batchId: cs.batchId,
        date: toDate(cs.date) || new Date(),
        topic: cs.topic,
        status: cs.status,
        notes: cs.notes,
        createdAt: toDate(cs.createdAt) || new Date()
      }
    });
  }
  for (const a of data.attendances || []) {
    await prisma.attendance.upsert({
      where: { id: a.id },
      update: {
        classSessionId: a.classSessionId,
        studentId: a.studentId,
        status: a.status,
        markedAt: toDate(a.markedAt) || new Date(),
        notes: a.notes
      },
      create: {
        id: a.id,
        classSessionId: a.classSessionId,
        studentId: a.studentId,
        status: a.status,
        markedAt: toDate(a.markedAt) || new Date(),
        notes: a.notes
      }
    });
  }
  console.log(`Batches/Sessions/Attendances migrated.`);

  // 13. Assessments, Questions, StudentAssessments
  for (const asmt of data.assessments || []) {
    await prisma.assessment.upsert({
      where: { id: asmt.id },
      update: {
        courseId: asmt.courseId,
        title: asmt.title,
        passingMarksPercent: asmt.passingMarksPercent,
        durationMins: asmt.durationMins
      },
      create: {
        id: asmt.id,
        courseId: asmt.courseId,
        title: asmt.title,
        passingMarksPercent: asmt.passingMarksPercent,
        durationMins: asmt.durationMins,
        createdAt: toDate(asmt.createdAt) || new Date()
      }
    });
  }
  for (const q of data.assessmentQuestions || []) {
    await prisma.assessmentQuestion.upsert({
      where: { id: q.id },
      update: {
        assessmentId: q.assessmentId,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctOption: q.correctOption,
        explanation: q.explanation
      },
      create: q
    });
  }
  for (const sa of data.studentAssessments || []) {
    await prisma.studentAssessment.upsert({
      where: { id: sa.id },
      update: {
        assessmentId: sa.assessmentId,
        studentId: sa.studentId,
        scorePercent: sa.scorePercent,
        marksObtained: sa.marksObtained,
        totalMarks: sa.totalMarks,
        passed: sa.passed,
        completedAt: toDate(sa.completedAt) || new Date(),
        certificateId: sa.certificateId
      },
      create: {
        ...sa,
        completedAt: toDate(sa.completedAt) || new Date()
      }
    });
  }

  // 14. Certificates
  for (const cert of data.certificates || []) {
    await prisma.certificate.upsert({
      where: { id: cert.id },
      update: {
        certificateNo: cert.certificateNo,
        studentId: cert.studentId,
        courseId: cert.courseId,
        issueDate: toDate(cert.issueDate) || new Date(),
        grade: cert.grade,
        remarks: cert.remarks,
        verificationCode: cert.verificationCode
      },
      create: {
        ...cert,
        issueDate: toDate(cert.issueDate) || new Date(),
        createdAt: toDate(cert.createdAt) || new Date()
      }
    });
  }

  // 15. Announcements
  for (const ann of data.announcements || []) {
    await prisma.announcement.upsert({
      where: { id: ann.id },
      update: {
        title: ann.title,
        content: ann.content,
        targetRole: ann.targetRole,
        authorId: ann.authorId
      },
      create: {
        ...ann,
        createdAt: toDate(ann.createdAt) || new Date()
      }
    });
  }

  // 16. AuditLogs
  for (const log of data.auditLogs || []) {
    await prisma.auditLog.upsert({
      where: { id: log.id },
      update: {
        action: log.action,
        details: log.details,
        adminId: log.adminId
      },
      create: {
        ...log,
        createdAt: toDate(log.createdAt) || new Date()
      }
    });
  }

  console.log('All SQLite data successfully migrated to MongoDB Atlas!');
}

migrate()
  .catch((e) => {
    console.error('Migration failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
