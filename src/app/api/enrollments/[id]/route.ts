import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN' && session?.role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { status, assignedTeacher, timeSlot } = await req.json();

    const dataToUpdate: any = {};
    if (status) {
      dataToUpdate.status = status; // active, completed, dropped
      if (status === 'completed') {
        dataToUpdate.completedAt = new Date();
      }
    }
    if (assignedTeacher !== undefined) dataToUpdate.assignedTeacher = assignedTeacher;
    if (timeSlot !== undefined) dataToUpdate.timeSlot = timeSlot;

    const enrollment = await prisma.enrollment.update({
      where: { id: params.id },
      data: dataToUpdate,
      include: {
        course: true,
        student: true
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'ENROLLMENT_UPDATED',
        details: `Updated enrollment for ${enrollment.student.name} in ${enrollment.course.name} to status: ${status}`,
        adminId: session.userId
      }
    });

    return NextResponse.json({ success: true, enrollment });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
