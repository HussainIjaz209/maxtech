import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const monthParam = searchParams.get('month'); // e.g. "2026-11"

    const now = new Date();
    let selectedYear = now.getFullYear();
    let selectedMonth = now.getMonth(); // 0-indexed

    if (monthParam && monthParam.includes('-')) {
      const [y, m] = monthParam.split('-').map(Number);
      if (!isNaN(y) && !isNaN(m)) {
        selectedYear = y;
        selectedMonth = m - 1;
      }
    }

    const monthStart = new Date(selectedYear, selectedMonth, 1, 0, 0, 0, 0);
    const monthEnd = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59, 999);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    // 1. Payments in this month and today
    const allPayments = await prisma.payment.findMany({
      include: {
        student: { select: { id: true, name: true, admissionNo: true } },
        feeInstallment: {
          include: {
            feePlan: {
              include: {
                enrollment: {
                  include: {
                    course: { select: { id: true, name: true, courseNo: true } }
                  }
                }
              }
            }
          }
        }
      },
      orderBy: { paymentDate: 'desc' }
    });

    const monthPayments = allPayments.filter(p => {
      const d = new Date(p.paymentDate);
      return d >= monthStart && d <= monthEnd;
    });

    const todayPayments = allPayments.filter(p => new Date(p.paymentDate) >= todayStart);

    const todayCollection = todayPayments.reduce((sum, p) => sum + p.amount, 0);
    const monthCollection = monthPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalCollectionAllTime = allPayments.reduce((sum, p) => sum + p.amount, 0);

    // 2. Installments & Pending Dues
    const allInstallments = await prisma.feeInstallment.findMany({
      include: {
        feePlan: {
          include: {
            enrollment: {
              include: {
                student: true,
                course: true
              }
            }
          }
        }
      }
    });

    let totalPendingDues = 0;
    const defaulters: any[] = [];
    const upcomingDues: any[] = [];

    for (const inst of allInstallments) {
      const remaining = inst.amount - inst.paidAmount;
      if (remaining > 0) {
        totalPendingDues += remaining;
        const dueDate = new Date(inst.dueDate);
        const isOverdue = now > dueDate;

        const record = {
          installmentId: inst.id,
          studentName: inst.feePlan?.enrollment?.student?.name,
          admissionNo: inst.feePlan?.enrollment?.student?.admissionNo,
          cellNo: inst.feePlan?.enrollment?.student?.cellNo,
          courseName: inst.feePlan?.enrollment?.course?.name,
          teacherName: inst.feePlan?.enrollment?.assignedTeacher || 'N/A',
          title: inst.title,
          amountDue: remaining,
          totalAmount: inst.amount,
          paidAmount: inst.paidAmount,
          dueDate: inst.dueDate,
          isOverdue
        };

        if (isOverdue) {
          defaulters.push(record);
        } else {
          upcomingDues.push(record);
        }
      }
    }

    // 3. Course-wise earnings
    const courses = await prisma.course.findMany({
      include: {
        enrollments: {
          include: {
            feePlan: {
              include: {
                installments: {
                  include: { payments: true }
                }
              }
            }
          }
        }
      }
    });

    const courseRevenue = courses.map(c => {
      let revenueMonth = 0;
      let revenueAllTime = 0;
      let pendingDues = 0;

      for (const enr of c.enrollments) {
        for (const inst of enr.feePlan?.installments || []) {
          const rem = inst.amount - inst.paidAmount;
          if (rem > 0) pendingDues += rem;
          revenueAllTime += inst.paidAmount;

          for (const p of inst.payments) {
            const pd = new Date(p.paymentDate);
            if (pd >= monthStart && pd <= monthEnd) {
              revenueMonth += p.amount;
            }
          }
        }
      }

      const activeCount = c.enrollments.filter(e => e.status === 'active').length;
      const totalCount = c.enrollments.length;

      return {
        courseNo: c.courseNo,
        name: c.name,
        activeEnrolled: activeCount,
        totalEnrolled: totalCount,
        revenueMonth,
        revenueAllTime,
        pendingDues
      };
    }).filter(c => c.totalEnrolled > 0 || c.revenueAllTime > 0);

    // 4. Teacher-wise earnings (Attribution rule)
    // Attribution rule: A payment is credited to the teacher recorded on the payment or assigned to the enrollment
    const teachers = await prisma.user.findMany({
      where: { role: 'TEACHER' },
      select: { name: true, email: true, phone: true }
    });

    const teacherRevenueMap: Record<string, {
      teacherName: string;
      totalMonthRevenue: number;
      totalAllTimeRevenue: number;
      totalPendingDues: number;
      courses: Record<string, { courseName: string; monthRevenue: number; allTimeRevenue: number }>;
      students: Record<string, { studentName: string; admissionNo: string; courseName: string; amountPaid: number; pendingDue: number }>;
    }> = {};

    for (const t of teachers) {
      teacherRevenueMap[t.name] = {
        teacherName: t.name,
        totalMonthRevenue: 0,
        totalAllTimeRevenue: 0,
        totalPendingDues: 0,
        courses: {},
        students: {}
      };
    }

    // Process payments for teacher attribution
    for (const p of allPayments) {
      const enrollment = p.feeInstallment?.feePlan?.enrollment;
      const assignedTeacher = p.teacherName || enrollment?.assignedTeacher || 'Unassigned';

      if (!teacherRevenueMap[assignedTeacher]) {
        teacherRevenueMap[assignedTeacher] = {
          teacherName: assignedTeacher,
          totalMonthRevenue: 0,
          totalAllTimeRevenue: 0,
          totalPendingDues: 0,
          courses: {},
          students: {}
        };
      }

      const tObj = teacherRevenueMap[assignedTeacher];
      tObj.totalAllTimeRevenue += p.amount;

      const pDate = new Date(p.paymentDate);
      const isThisMonth = (pDate >= monthStart && pDate <= monthEnd);
      if (isThisMonth) {
        tObj.totalMonthRevenue += p.amount;
      }

      const cName = enrollment?.course?.name || 'General';
      if (!tObj.courses[cName]) {
        tObj.courses[cName] = { courseName: cName, monthRevenue: 0, allTimeRevenue: 0 };
      }
      tObj.courses[cName].allTimeRevenue += p.amount;
      if (isThisMonth) tObj.courses[cName].monthRevenue += p.amount;

      const sKey = `${p.studentId}_${cName}`;
      if (!tObj.students[sKey]) {
        tObj.students[sKey] = {
          studentName: p.student.name,
          admissionNo: p.student.admissionNo,
          courseName: cName,
          amountPaid: 0,
          pendingDue: 0
        };
      }
      if (isThisMonth) {
        tObj.students[sKey].amountPaid += p.amount;
      }
    }

    // Add pending dues per teacher from active enrollments
    for (const inst of allInstallments) {
      const enrollment = inst.feePlan?.enrollment;
      const assignedTeacher = enrollment?.assignedTeacher;
      const rem = inst.amount - inst.paidAmount;

      if (assignedTeacher && rem > 0 && teacherRevenueMap[assignedTeacher]) {
        teacherRevenueMap[assignedTeacher].totalPendingDues += rem;
        const cName = enrollment.course.name;
        const sKey = `${enrollment.studentId}_${cName}`;
        if (teacherRevenueMap[assignedTeacher].students[sKey]) {
          teacherRevenueMap[assignedTeacher].students[sKey].pendingDue += rem;
        }
      }
    }

    const teacherRevenue = Object.values(teacherRevenueMap).map(t => ({
      ...t,
      coursesList: Object.values(t.courses),
      studentsList: Object.values(t.students)
    }));

    const totalStudents = await prisma.student.count();
    const totalCourses = await prisma.course.count();
    const totalBatches = await prisma.batch.count();

    return NextResponse.json({
      month: `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`,
      summary: {
        todayCollection,
        monthCollection,
        totalCollectionAllTime,
        totalPendingDues,
        totalStudents,
        totalCourses,
        totalBatches,
        defaultersCount: defaulters.length
      },
      attributionRule: "A payment counts toward the teacher assigned to that student's course enrollment at the time the payment is recorded.",
      defaulters,
      upcomingDues,
      courseRevenue,
      teacherRevenue,
      monthPayments
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
