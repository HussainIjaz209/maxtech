import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import ExcelJS from 'exceljs';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const monthParam = searchParams.get('month'); // "YYYY-MM"

    const now = new Date();
    let selectedYear = now.getFullYear();
    let selectedMonth = now.getMonth();

    if (monthParam && monthParam.includes('-')) {
      const [y, m] = monthParam.split('-').map(Number);
      if (!isNaN(y) && !isNaN(m)) {
        selectedYear = y;
        selectedMonth = m - 1;
      }
    }

    const monthStart = new Date(selectedYear, selectedMonth, 1, 0, 0, 0, 0);
    const monthEnd = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59, 999);
    const monthLabel = monthStart.toLocaleString('default', { month: 'long', year: 'numeric' });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Max Tech Computer Institute';
    workbook.created = new Date();

    // 1. Course-wise Sheet
    const courseSheet = workbook.addWorksheet('Course-wise');
    courseSheet.columns = [
      { header: 'Course #', key: 'courseNo', width: 10 },
      { header: 'Course Name', key: 'name', width: 30 },
      { header: 'Active Students', key: 'activeEnrolled', width: 16 },
      { header: 'Total Enrolled', key: 'totalEnrolled', width: 16 },
      { header: `${monthLabel} Revenue (PKR)`, key: 'revenueMonth', width: 25 },
      { header: 'All-Time Revenue (PKR)', key: 'revenueAllTime', width: 25 },
      { header: 'Pending Dues (PKR)', key: 'pendingDues', width: 22 }
    ];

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
      },
      orderBy: { courseNo: 'asc' }
    });

    let totalCourseMonth = 0;
    let totalCourseAllTime = 0;
    let totalCoursePending = 0;

    for (const c of courses) {
      let rMonth = 0;
      let rAllTime = 0;
      let pDues = 0;

      for (const enr of c.enrollments) {
        for (const inst of enr.feePlan?.installments || []) {
          const rem = inst.amount - inst.paidAmount;
          if (rem > 0) pDues += rem;
          rAllTime += inst.paidAmount;

          for (const p of inst.payments) {
            const pd = new Date(p.paymentDate);
            if (pd >= monthStart && pd <= monthEnd) {
              rMonth += p.amount;
            }
          }
        }
      }

      totalCourseMonth += rMonth;
      totalCourseAllTime += rAllTime;
      totalCoursePending += pDues;

      courseSheet.addRow({
        courseNo: c.courseNo,
        name: c.name,
        activeEnrolled: c.enrollments.filter(e => e.status === 'active').length,
        totalEnrolled: c.enrollments.length,
        revenueMonth: rMonth,
        revenueAllTime: rAllTime,
        pendingDues: pDues
      });
    }

    // Totals row
    courseSheet.addRow({
      courseNo: '',
      name: 'TOTAL',
      activeEnrolled: '',
      totalEnrolled: '',
      revenueMonth: totalCourseMonth,
      revenueAllTime: totalCourseAllTime,
      pendingDues: totalCoursePending
    });

    // Format header
    courseSheet.getRow(1).font = { bold: true };

    // 2. Teacher-wise Sheet
    const teacherSheet = workbook.addWorksheet('Teacher-wise');
    teacherSheet.columns = [
      { header: 'Teacher Name', key: 'teacherName', width: 25 },
      { header: `${monthLabel} Revenue (PKR)`, key: 'monthRevenue', width: 25 },
      { header: 'All-Time Revenue (PKR)', key: 'allTimeRevenue', width: 25 },
      { header: 'Pending Dues (PKR)', key: 'pendingDues', width: 22 },
      { header: 'Attributed Courses', key: 'courses', width: 40 }
    ];

    const teachers = await prisma.user.findMany({
      where: { role: 'TEACHER' },
      select: { name: true }
    });

    const allPayments = await prisma.payment.findMany({
      include: {
        student: { select: { name: true, admissionNo: true } },
        feeInstallment: {
          include: {
            feePlan: {
              include: {
                enrollment: {
                  include: {
                    course: { select: { name: true } }
                  }
                }
              }
            }
          }
        }
      }
    });

    const allInstallments = await prisma.feeInstallment.findMany({
      include: {
        feePlan: {
          include: {
            enrollment: {
              include: { course: true, student: true }
            }
          }
        }
      }
    });

    for (const t of teachers) {
      let tMonth = 0;
      let tAllTime = 0;
      const tCourses = new Set<string>();

      for (const p of allPayments) {
        const assigned = p.teacherName || p.feeInstallment?.feePlan?.enrollment?.assignedTeacher;
        if (assigned === t.name) {
          tAllTime += p.amount;
          const pd = new Date(p.paymentDate);
          if (pd >= monthStart && pd <= monthEnd) {
            tMonth += p.amount;
          }
          if (p.feeInstallment?.feePlan?.enrollment?.course?.name) {
            tCourses.add(p.feeInstallment.feePlan.enrollment.course.name);
          }
        }
      }

      let tPending = 0;
      for (const inst of allInstallments) {
        if (inst.feePlan?.enrollment?.assignedTeacher === t.name) {
          const rem = inst.amount - inst.paidAmount;
          if (rem > 0) tPending += rem;
        }
      }

      teacherSheet.addRow({
        teacherName: t.name,
        monthRevenue: tMonth,
        allTimeRevenue: tAllTime,
        pendingDues: tPending,
        courses: Array.from(tCourses).join(', ') || 'N/A'
      });
    }
    teacherSheet.getRow(1).font = { bold: true };

    // 3. Payments List Sheet
    const paymentSheet = workbook.addWorksheet('Payments List');
    paymentSheet.columns = [
      { header: 'Receipt #', key: 'receiptNo', width: 16 },
      { header: 'Payment Date', key: 'date', width: 15 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Admission #', key: 'admissionNo', width: 15 },
      { header: 'Course', key: 'courseName', width: 25 },
      { header: 'Teacher Attributed', key: 'teacherName', width: 25 },
      { header: 'Amount (PKR)', key: 'amount', width: 16 },
      { header: 'Payment Method', key: 'method', width: 16 },
      { header: 'Reference #', key: 'ref', width: 18 }
    ];

    const monthPayments = allPayments.filter(p => {
      const pd = new Date(p.paymentDate);
      return pd >= monthStart && pd <= monthEnd;
    });

    let totalPaymentAmount = 0;
    for (const p of monthPayments) {
      totalPaymentAmount += p.amount;
      paymentSheet.addRow({
        receiptNo: p.receiptNo,
        date: new Date(p.paymentDate),
        studentName: p.student.name,
        admissionNo: p.student.admissionNo,
        courseName: p.feeInstallment?.feePlan?.enrollment?.course?.name || 'N/A',
        teacherName: p.teacherName || p.feeInstallment?.feePlan?.enrollment?.assignedTeacher || 'N/A',
        amount: p.amount,
        method: p.paymentMethod,
        ref: p.referenceNo || ''
      });
    }

    paymentSheet.addRow({
      receiptNo: '',
      date: '',
      studentName: 'TOTAL',
      admissionNo: '',
      courseName: '',
      teacherName: '',
      amount: totalPaymentAmount,
      method: '',
      ref: ''
    });
    paymentSheet.getRow(1).font = { bold: true };

    // 4. Pending Dues Sheet
    const duesSheet = workbook.addWorksheet('Pending Dues');
    duesSheet.columns = [
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Admission #', key: 'admissionNo', width: 15 },
      { header: 'Cell No', key: 'cellNo', width: 16 },
      { header: 'Course', key: 'courseName', width: 25 },
      { header: 'Teacher', key: 'teacherName', width: 22 },
      { header: 'Fee Installment', key: 'title', width: 25 },
      { header: 'Due Date', key: 'dueDate', width: 15 },
      { header: 'Amount Due (PKR)', key: 'amountDue', width: 18 },
      { header: 'Status', key: 'status', width: 14 }
    ];

    let totalPendingAmount = 0;
    for (const inst of allInstallments) {
      const rem = inst.amount - inst.paidAmount;
      if (rem > 0) {
        totalPendingAmount += rem;
        const dDate = new Date(inst.dueDate);
        duesSheet.addRow({
          studentName: inst.feePlan?.enrollment?.student?.name || '',
          admissionNo: inst.feePlan?.enrollment?.student?.admissionNo || '',
          cellNo: inst.feePlan?.enrollment?.student?.cellNo || '',
          courseName: inst.feePlan?.enrollment?.course?.name || '',
          teacherName: inst.feePlan?.enrollment?.assignedTeacher || 'N/A',
          title: inst.title,
          dueDate: dDate,
          amountDue: rem,
          status: now > dDate ? 'OVERDUE' : 'PENDING'
        });
      }
    }

    duesSheet.addRow({
      studentName: 'TOTAL',
      admissionNo: '',
      cellNo: '',
      courseName: '',
      teacherName: '',
      title: '',
      dueDate: '',
      amountDue: totalPendingAmount,
      status: ''
    });
    duesSheet.getRow(1).font = { bold: true };

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="MaxTech_Financial_Report_${monthParam || 'all'}.xlsx"`
      }
    });
  } catch (error: any) {
    console.error('Excel report error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
