import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const studentId = params.id;
    const student = await prisma.student.findUnique({
      where: { id: studentId }
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const data = await req.json();
    const {
      courseId,
      courseIds: rawCourseIds, // Array of course IDs or single courseId
      assignedTeacher,
      timeSlot,
      durationType = 'Normal',
      initialPaymentAmount = 0,
      paymentMethod = 'CASH',
      referenceNo,
      notes
    } = data;

    const courseIds = Array.isArray(rawCourseIds) && rawCourseIds.length > 0
      ? rawCourseIds
      : courseId
      ? [courseId]
      : [];

    if (courseIds.length === 0) {
      return NextResponse.json({ error: 'Please select at least one course to enroll' }, { status: 400 });
    }

    const courses = await prisma.course.findMany({
      where: { id: { in: courseIds } }
    });

    if (courses.length === 0) {
      return NextResponse.json({ error: 'Selected course(s) not found' }, { status: 404 });
    }

    let totalFirstMonthDues = 0;
    const createdEnrollments = [];

    for (const course of courses) {
      // Create new separate enrollment record (admission fee is 0 for additional courses!)
      const enrollment = await prisma.enrollment.create({
        data: {
          studentId: student.id,
          courseId: course.id,
          status: 'active',
          durationType,
          assignedTeacher: assignedTeacher || student.assignedTeacher || 'Engr. Tariq Khan',
          timeSlot: timeSlot || null,
          currentMonth: 1,
          enrolledAt: new Date()
        }
      });

      const durationMonths = parseInt(course.duration) || (course.duration.includes('45') ? 2 : 1);
      const monthlyFee = course.feeModel === 'lump_sum' ? course.feeAmount / durationMonths : course.feeAmount;
      const totalCourseFee = course.feeModel === 'lump_sum' ? course.feeAmount : course.feeAmount * durationMonths;

      // Fee plan: admissionFee is 0 because student already paid Rs. 1000 on admission
      const feePlan = await prisma.feePlan.create({
        data: {
          enrollmentId: enrollment.id,
          admissionFee: 0,
          monthlyFee: Number(monthlyFee),
          totalCourseFee: Number(totalCourseFee),
          finalTotal: Number(totalCourseFee)
        }
      });

      totalFirstMonthDues += Number(monthlyFee);

      // Installment 1: Month 1 Fee
      const inst1DueDate = new Date();
      inst1DueDate.setDate(inst1DueDate.getDate() + 5);

      const inst1 = await prisma.feeInstallment.create({
        data: {
          feePlanId: feePlan.id,
          title: `Month 1 Fee (${course.name})`,
          monthNumber: 1,
          amount: Number(monthlyFee),
          dueDate: inst1DueDate,
          paidAmount: 0,
          status: 'UNPAID'
        }
      });

      // Subsequent months
      for (let m = 2; m <= durationMonths; m++) {
        const nextDueDate = new Date();
        nextDueDate.setMonth(nextDueDate.getMonth() + (m - 1));
        nextDueDate.setDate(5);

        await prisma.feeInstallment.create({
          data: {
            feePlanId: feePlan.id,
            title: `Month ${m} Fee (${course.name})`,
            monthNumber: m,
            amount: Number(monthlyFee),
            dueDate: nextDueDate,
            paidAmount: 0,
            status: 'UNPAID'
          }
        });
      }

      createdEnrollments.push({ enrollment, feePlan, inst1 });
    }

    // Record payment if initial payment was collected
    const collectedAmount = Number(initialPaymentAmount) || 0;
    let paymentRecord = null;
    let receiptNo = null;

    if (collectedAmount > 0 && createdEnrollments.length > 0) {
      const count = await prisma.payment.count();
      const currentYear = new Date().getFullYear();
      receiptNo = `REC-${currentYear}-${String(count + 1).padStart(4, '0')}`;

      // Allocate to first installment
      const targetInst = createdEnrollments[0].inst1;
      const paidForInst = Math.min(collectedAmount, targetInst.amount);

      await prisma.feeInstallment.update({
        where: { id: targetInst.id },
        data: {
          paidAmount: paidForInst,
          status: paidForInst >= targetInst.amount ? 'PAID' : 'PARTIAL'
        }
      });

      paymentRecord = await prisma.payment.create({
        data: {
          receiptNo,
          studentId: student.id,
          feeInstallmentId: targetInst.id,
          amount: collectedAmount,
          paymentDate: new Date(),
          paymentMethod,
          referenceNo: referenceNo || null,
          teacherName: assignedTeacher || student.assignedTeacher || null,
          receivedBy: session?.name || 'Admin',
          notes: notes || `Course re-enrollment payment for ${courses.map(c => c.name).join(', ')}`
        }
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        action: 'COURSE_ENROLLMENT',
        details: `Enrolled student ${student.name} (${student.admissionNo}) into ${courses.map(c => c.name).join(', ')}. Teacher: ${assignedTeacher || 'N/A'}. Paid: Rs. ${collectedAmount}`,
        adminId: session.userId
      }
    });

    return NextResponse.json({
      success: true,
      enrollments: createdEnrollments,
      totalFirstMonthDues,
      paidAmount: collectedAmount,
      receiptNo
    });
  } catch (error: any) {
    console.error('Course enrollment error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
