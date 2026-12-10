import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');

    const payments = await prisma.payment.findMany({
      where: studentId ? { studentId } : undefined,
      include: {
        student: {
          select: {
            name: true,
            admissionNo: true,
            cellNo: true
          }
        },
        feeInstallment: {
          include: {
            feePlan: {
              include: {
                enrollment: {
                  include: {
                    course: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: { paymentDate: 'desc' }
    });

    return NextResponse.json({ payments });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const data = await req.json();
    const {
      studentId,
      installmentId,
      amount,
      paymentMethod = 'CASH',
      referenceNo,
      notes
    } = data;

    const numAmount = Number(amount);
    if (!studentId || !numAmount || numAmount <= 0) {
      return NextResponse.json({ error: 'Valid student and payment amount are required' }, { status: 400 });
    }

    // Generate collision-safe Receipt No
    const lastPayment = await prisma.payment.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { receiptNo: true }
    });
    const currentYear = new Date().getFullYear();
    let nextSeq = (await prisma.payment.count()) + 1;
    if (lastPayment?.receiptNo) {
      const m = lastPayment.receiptNo.match(/(\d+)$/);
      if (m) nextSeq = Math.max(nextSeq, parseInt(m[1], 10) + 1);
    }
    const receiptNo = `REC-${currentYear}-${String(nextSeq).padStart(4, '0')}`;

    let targetInstallment: any = null;

    if (installmentId) {
      targetInstallment = await prisma.feeInstallment.findUnique({
        where: { id: installmentId },
        include: {
          feePlan: {
            include: {
              enrollment: {
                include: {
                  student: true,
                  course: true
                }
              },
              installments: {
                orderBy: { monthNumber: 'asc' }
              }
            }
          }
        }
      });
    } else {
      const student = await prisma.student.findUnique({
        where: { id: studentId },
        include: {
          enrollments: {
            include: {
              course: true,
              feePlan: {
                include: {
                  installments: {
                    where: { status: { not: 'PAID' } },
                    orderBy: { monthNumber: 'asc' }
                  }
                }
              }
            }
          }
        }
      });

      for (const enr of student?.enrollments || []) {
        if (enr.feePlan?.installments && enr.feePlan.installments.length > 0) {
          const inst = enr.feePlan.installments[0];
          targetInstallment = {
            ...inst,
            feePlan: {
              ...enr.feePlan,
              enrollment: enr
            }
          };
          break;
        }
      }
    }

    // Allocate payment across target installment (and subsequent installments of the same feePlan if overpaid)
    let teacherName: string | null = null;
    let courseName = 'Course Fee';

    if (targetInstallment) {
      teacherName =
        targetInstallment.feePlan?.enrollment?.assignedTeacher ||
        targetInstallment.feePlan?.enrollment?.student?.assignedTeacher ||
        null;
      courseName = targetInstallment.feePlan?.enrollment?.course?.name || 'Course Fee';

      let remainingToAllocate = numAmount;

      // First allocate to target installment
      const instRemaining = Math.max(0, targetInstallment.amount - targetInstallment.paidAmount);
      const firstAlloc = targetInstallment.feePlan?.installments?.some((i: any) => i.monthNumber > targetInstallment.monthNumber && i.status !== 'PAID')
        ? Math.min(remainingToAllocate, instRemaining || remainingToAllocate)
        : remainingToAllocate;

      const newPaid = targetInstallment.paidAmount + firstAlloc;
      remainingToAllocate -= firstAlloc;

      await prisma.feeInstallment.update({
        where: { id: targetInstallment.id },
        data: {
          paidAmount: newPaid,
          status: newPaid >= targetInstallment.amount ? 'PAID' : 'PARTIAL'
        }
      });

      // If extra amount remains, carry forward to subsequent unpaid installments in the same course FeePlan
      if (remainingToAllocate > 0 && targetInstallment.feePlan?.installments) {
        const nextInstallments = targetInstallment.feePlan.installments.filter(
          (i: any) => i.id !== targetInstallment.id && i.monthNumber > targetInstallment.monthNumber && i.status !== 'PAID'
        );
        for (const nextInst of nextInstallments) {
          if (remainingToAllocate <= 0) break;
          const rem = Math.max(0, nextInst.amount - nextInst.paidAmount);
          const alloc = Math.min(remainingToAllocate, rem);
          if (alloc > 0) {
            remainingToAllocate -= alloc;
            const updPaid = nextInst.paidAmount + alloc;
            await prisma.feeInstallment.update({
              where: { id: nextInst.id },
              data: {
                paidAmount: updPaid,
                status: updPaid >= nextInst.amount ? 'PAID' : 'PARTIAL'
              }
            });
          }
        }
      }
    } else {
      const st = await prisma.student.findUnique({
        where: { id: studentId },
        select: { assignedTeacher: true }
      });
      teacherName = st?.assignedTeacher || null;
    }

    const payment = await prisma.payment.create({
      data: {
        receiptNo,
        studentId,
        feeInstallmentId: targetInstallment?.id || null,
        amount: numAmount,
        paymentDate: new Date(),
        paymentMethod,
        referenceNo: referenceNo || null,
        teacherName,
        receivedBy: session.name || 'Admin',
        notes: notes || (targetInstallment ? `Payment for ${targetInstallment.title}` : null)
      },
      include: {
        student: true,
        feeInstallment: true
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'PAYMENT_RECEIVED',
        details: `Received Rs. ${numAmount} via ${paymentMethod} from student ID: ${studentId} for ${courseName} (Receipt: ${receiptNo})`,
        adminId: session.userId
      }
    });

    return NextResponse.json({
      success: true,
      payment,
      receiptNo,
      courseName
    });
  } catch (error: any) {
    console.error('Payment error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
