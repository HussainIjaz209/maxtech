import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword, getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';

    const students = await prisma.student.findMany({
      where: search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { admissionNo: { contains: search, mode: 'insensitive' } },
          { cellNo: { contains: search, mode: 'insensitive' } },
          { nicNo: { contains: search, mode: 'insensitive' } }
        ]
      } : undefined,
      include: {
        user: {
          select: { email: true, phone: true }
        },
        enrollments: {
          include: {
            course: true,
            unlockOverrides: true,
            feePlan: {
              include: {
                installments: {
                  orderBy: { monthNumber: 'asc' },
                  include: {
                    payments: {
                      orderBy: { paymentDate: 'desc' }
                    }
                  }
                }
              }
            }
          },
          orderBy: { enrolledAt: 'desc' }
        },
        payments: {
          orderBy: { paymentDate: 'desc' }
        },
        certificates: {
          include: {
            course: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ students });
  } catch (error: any) {
    console.error('Fetch students error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const data = await req.json();

    const {
      name,
      fatherName,
      qualification,
      domicile,
      nicNo,
      gender,
      cellNo,
      guardianCellNo,
      address,
      photoUrl,
      courseIds, // Array of course IDs selected
      durationType = 'Normal',
      session: timeSlot = '09:00 AM - 09:30 AM',
      assignedTeacher,
      admissionFee = 1000,
      initialPaymentAmount,
      paymentMethod = 'CASH',
      referenceNo,
      notes
    } = data;

    if (!name || !cellNo || !courseIds || courseIds.length === 0) {
      return NextResponse.json({ error: 'Please provide required student details and select at least one course' }, { status: 400 });
    }

    // 1. Generate unique Admission Number: MT-2026-XXX
    const currentYear = new Date().getFullYear();
    const existingStudents = await prisma.student.findMany({ select: { admissionNo: true } });
    let nextAdmSeq = existingStudents.length + 1;
    for (const s of existingStudents) {
      const m = s.admissionNo.match(/(\d+)$/);
      if (m) nextAdmSeq = Math.max(nextAdmSeq, parseInt(m[1], 10) + 1);
    }
    const admissionNo = `MT-${currentYear}-${String(nextAdmSeq).padStart(3, '0')}`;

    // 2. Auto-generate student credentials
    const cleanPhone = cellNo.replace(/[^0-9]/g, '');
    const studentEmail = data.email?.trim() || `${admissionNo.toLowerCase().replace(/[^a-z0-9]/g, '')}@maxtech.pk`;
    const tempPassword = `mt${cleanPhone.slice(-4) || '2026'}`;
    const passwordHash = await hashPassword(tempPassword);

    // 3. Create User account
    const user = await prisma.user.create({
      data: {
        email: studentEmail,
        phone: cellNo,
        name,
        role: 'STUDENT',
        passwordHash,
        avatar: photoUrl || null
      }
    });

    // 4. Create Student profile
    const student = await prisma.student.create({
      data: {
        admissionNo,
        userId: user.id,
        name,
        fatherName: fatherName || '',
        qualification: qualification || 'Matric / Intermediate',
        domicile: domicile || 'Swat',
        nicNo: nicNo || 'Pending',
        gender: gender || 'Male',
        cellNo,
        guardianCellNo: guardianCellNo || '',
        address: address || 'Mingora Swat',
        photoUrl: photoUrl || null,
        status: 'ACTIVE',
        durationType,
        session: timeSlot,
        assignedTeacher: assignedTeacher || 'Engr. Tariq Khan',
        admissionDate: new Date(),
        notes: notes || null
      }
    });

    // 5. Enroll in selected courses and create Fee Plans
    const selectedCourses = await prisma.course.findMany({
      where: { id: { in: courseIds } }
    });

    let totalFirstMonthDues = Number(admissionFee); // Rs. 1000 charged ONCE
    const createdEnrollments = [];

    for (let i = 0; i < selectedCourses.length; i++) {
      const course = selectedCourses[i];
      const isFirstCourse = (i === 0);
      const courseAdmissionFee = isFirstCourse ? Number(admissionFee) : 0;

      const enrollment = await prisma.enrollment.create({
        data: {
          studentId: student.id,
          courseId: course.id,
          durationType,
          assignedTeacher: assignedTeacher || 'Engr. Tariq Khan',
          timeSlot,
          currentMonth: 1,
          status: 'active'
        }
      });

      const durationMonths = parseInt(course.duration) || (course.duration.includes('45') ? 2 : 1);
      const monthlyFee = course.feeModel === 'lump_sum' ? course.feeAmount / durationMonths : course.feeAmount;
      const totalCourseFee = course.feeModel === 'lump_sum' ? course.feeAmount : course.feeAmount * durationMonths;

      const feePlan = await prisma.feePlan.create({
        data: {
          enrollmentId: enrollment.id,
          admissionFee: courseAdmissionFee,
          monthlyFee: Number(monthlyFee),
          totalCourseFee: Number(totalCourseFee),
          finalTotal: Number(totalCourseFee + courseAdmissionFee)
        }
      });

      // First month installment for this course
      const inst1Amount = courseAdmissionFee + Number(monthlyFee);
      totalFirstMonthDues += Number(monthlyFee);

      const inst1DueDate = new Date();
      inst1DueDate.setDate(inst1DueDate.getDate() + 5);

      const inst1 = await prisma.feeInstallment.create({
        data: {
          feePlanId: feePlan.id,
          title: isFirstCourse ? `Admission Fee + 1st Month Fee (${course.name})` : `1st Month Fee (${course.name})`,
          monthNumber: 1,
          amount: inst1Amount,
          dueDate: inst1DueDate,
          paidAmount: 0,
          status: 'UNPAID'
        }
      });

      // Subsequent monthly installments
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

    // 6. Record Initial Payment if collected
    const collectedAmount = initialPaymentAmount !== undefined ? Number(initialPaymentAmount) : totalFirstMonthDues;
    let paymentRecord = null;
    const existingPayments = await prisma.payment.findMany({ select: { receiptNo: true } });
    let nextPaySeq = existingPayments.length + 1;
    for (const p of existingPayments) {
      const m = p.receiptNo.match(/(\d+)$/);
      if (m) nextPaySeq = Math.max(nextPaySeq, parseInt(m[1], 10) + 1);
    }
    const receiptNo = `REC-${currentYear}-${String(nextPaySeq).padStart(4, '0')}`;

    if (collectedAmount > 0 && createdEnrollments.length > 0) {
      let remainingPayment = collectedAmount;

      for (const item of createdEnrollments) {
        if (remainingPayment <= 0) break;
        const inst = item.inst1;
        const allocate = Math.min(remainingPayment, inst.amount);
        remainingPayment -= allocate;

        await prisma.feeInstallment.update({
          where: { id: inst.id },
          data: {
            paidAmount: allocate,
            status: allocate >= inst.amount ? 'PAID' : 'PARTIAL'
          }
        });
      }

      paymentRecord = await prisma.payment.create({
        data: {
          receiptNo,
          studentId: student.id,
          feeInstallmentId: createdEnrollments[0].inst1.id,
          amount: collectedAmount,
          paymentDate: new Date(),
          paymentMethod,
          referenceNo: referenceNo || `ADM-${admissionNo}`,
          teacherName: assignedTeacher || 'Engr. Tariq Khan',
          receivedBy: session?.name || 'Institute Office',
          notes: `Admission fee + 1st Month fee collected on admission.`
        }
      });
    }

    // 7. Generate WhatsApp credentials message template
    const portalUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const whatsappMessage = encodeURIComponent(
      `*MAX TECH COMPUTER INSTITUTE – ADMISSION CONFIRMED*\n` +
      `Dear ${name},\n` +
      `Welcome to Max Tech Computer Institute, Mingora Swat!\n\n` +
      `*Admission No:* ${admissionNo}\n` +
      `*Course(s):* ${selectedCourses.map(c => c.name).join(', ')}\n` +
      `*Teacher:* ${assignedTeacher || 'Engr. Tariq Khan'}\n` +
      `*Class Slot:* ${timeSlot}\n` +
      `*Portal Login:* ${portalUrl}/login\n` +
      `*Username / Email:* ${studentEmail}\n` +
      `*Password:* ${tempPassword}\n\n` +
      `You can now access your course materials and classes on the student portal.\n` +
      `Office: 0946-710566, 0346-9470741`
    );

    const whatsappLink = `https://wa.me/${cleanPhone.startsWith('92') ? cleanPhone : '92' + cleanPhone.replace(/^0/, '')}?text=${whatsappMessage}`;

    // 8. Audit log
    await prisma.auditLog.create({
      data: {
        action: 'STUDENT_ADMISSION',
        details: `Admitted new student ${name} (${admissionNo}) into ${selectedCourses.map(c => c.name).join(', ')}. Paid: Rs. ${collectedAmount}`,
        adminId: session?.userId || null
      }
    });

    return NextResponse.json({
      success: true,
      student,
      credentials: {
        email: studentEmail,
        password: tempPassword,
        portalUrl
      },
      whatsappLink,
      receiptNo: paymentRecord?.receiptNo || receiptNo,
      totalFirstMonthDues,
      paidAmount: collectedAmount
    });
  } catch (error: any) {
    console.error('Admission error:', error);
    return NextResponse.json({ error: error.message || 'Error admitting student' }, { status: 500 });
  }
}
