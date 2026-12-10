import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const student = await prisma.student.findUnique({
      where: { id: params.id },
      include: {
        user: true,
        enrollments: {
          include: {
            course: true,
            unlockOverrides: true,
            feePlan: {
              include: {
                installments: {
                  include: {
                    payments: true
                  }
                }
              }
            }
          },
          orderBy: { enrolledAt: 'desc' }
        },
        batchStudents: {
          include: {
            batch: true
          }
        },
        attendances: {
          include: {
            classSession: true
          },
          orderBy: { markedAt: 'desc' },
          take: 30
        },
        payments: {
          orderBy: { paymentDate: 'desc' }
        },
        certificates: {
          include: {
            course: true
          }
        },
        studentAssessments: {
          include: {
            assessment: true
          }
        }
      }
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    return NextResponse.json({ student });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const data = await req.json();
    const student = await prisma.student.update({
      where: { id: params.id },
      data: {
        name: data.name,
        fatherName: data.fatherName,
        qualification: data.qualification,
        domicile: data.domicile,
        nicNo: data.nicNo,
        gender: data.gender,
        cellNo: data.cellNo,
        guardianCellNo: data.guardianCellNo,
        address: data.address,
        photoUrl: data.photoUrl,
        status: data.status || 'ACTIVE',
        durationType: data.durationType,
        session: data.session,
        assignedTeacher: data.assignedTeacher,
        notes: data.notes
      }
    });

    // Also update associated user name if changed
    if (data.name || data.cellNo) {
      await prisma.user.update({
        where: { id: student.userId },
        data: {
          name: data.name || undefined,
          phone: data.cellNo || undefined
        }
      });
    }

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_STUDENT',
        details: `Updated details for student ${student.name} (${student.admissionNo})`,
        adminId: session.userId
      }
    });

    return NextResponse.json({ success: true, student });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const student = await prisma.student.findUnique({
      where: { id: params.id },
      select: { userId: true, name: true, admissionNo: true }
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Delete user (cascades to student, enrollments, etc.)
    await prisma.user.delete({
      where: { id: student.userId }
    });

    await prisma.auditLog.create({
      data: {
        action: 'DELETE_STUDENT',
        details: `Deleted student ${student.name} (${student.admissionNo})`,
        adminId: session?.userId || null
      }
    });

    return NextResponse.json({ success: true, message: 'Student removed successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
