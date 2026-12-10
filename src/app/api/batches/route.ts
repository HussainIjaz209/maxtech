import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    const teacherName = searchParams.get('teacherName');

    const batches = await prisma.batch.findMany({
      where: {
        isActive: true,
        ...(studentId ? {
          batchStudents: {
            some: { studentId }
          }
        } : {}),
        ...(teacherName ? {
          teacherName: teacherName
        } : {})
      },
      include: {
        course: {
          select: { id: true, name: true, duration: true }
        },
        batchStudents: {
          include: {
            student: {
              select: { id: true, name: true, admissionNo: true, cellNo: true }
            }
          }
        },
        classSessions: {
          orderBy: { date: 'desc' },
          take: 5
        }
      },
      orderBy: { startTime: 'asc' }
    });

    return NextResponse.json({ batches });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const data = await req.json();
    const {
      name,
      courseId,
      teacherName,
      startTime, // e.g. "09:00"
      endTime,   // e.g. "09:30"
      daysOfWeek = 'Mon,Tue,Wed,Thu,Fri,Sat',
      maxStudents = 15,
      studentIds = []
    } = data;

    if (!name || !courseId || !teacherName || !startTime || !endTime) {
      return NextResponse.json({ error: 'Name, course, teacher, start time, and end time are required' }, { status: 400 });
    }

    // Conflict detection: PER TEACHER ONLY!
    // Same teacher cannot have two classes in the same slot. Different teachers can teach at the same time.
    const existingBatches = await prisma.batch.findMany({
      where: {
        isActive: true,
        teacherName: teacherName.trim()
      }
    });

    const isOverlap = existingBatches.some(b => {
      return (startTime < b.endTime && endTime > b.startTime);
    });

    if (isOverlap) {
      return NextResponse.json({
        error: `Schedule Conflict! Teacher "${teacherName}" is already scheduled between ${startTime} and ${endTime}.`
      }, { status: 409 });
    }

    const timeSlot = `${startTime} - ${endTime}`;

    const batch = await prisma.batch.create({
      data: {
        name: name.trim(),
        courseId,
        teacherName: teacherName.trim(),
        timeSlot,
        startTime,
        endTime,
        daysOfWeek,
        maxStudents: Number(maxStudents) || 15
      }
    });

    // Assign students to batch if provided
    if (studentIds && studentIds.length > 0) {
      for (const sId of studentIds) {
        await prisma.batchStudent.create({
          data: {
            batchId: batch.id,
            studentId: sId
          }
        });
      }
    }

    await prisma.auditLog.create({
      data: {
        action: 'BATCH_CREATED',
        details: `Created batch "${name}" for teacher ${teacherName} in slot ${timeSlot}`,
        adminId: session.userId
      }
    });

    return NextResponse.json({ success: true, batch });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const data = await req.json();
    const { id, name, teacherName, startTime, endTime, daysOfWeek, isActive, studentIds } = data;

    const existing = await prisma.batch.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    }

    const targetTeacher = teacherName || existing.teacherName;
    const targetStart = startTime || existing.startTime;
    const targetEnd = endTime || existing.endTime;

    // Check conflict if time or teacher changed
    if ((startTime && startTime !== existing.startTime) || (teacherName && teacherName !== existing.teacherName)) {
      const conflicts = await prisma.batch.findMany({
        where: {
          id: { not: id },
          isActive: true,
          teacherName: targetTeacher
        }
      });

      const isOverlap = conflicts.some(b => (targetStart < b.endTime && targetEnd > b.startTime));
      if (isOverlap) {
        return NextResponse.json({
          error: `Schedule Conflict! Teacher "${targetTeacher}" is already teaching between ${targetStart} and ${targetEnd}.`
        }, { status: 409 });
      }
    }

    const batch = await prisma.batch.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : undefined,
        teacherName: teacherName !== undefined ? teacherName.trim() : undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        timeSlot: startTime && endTime ? `${startTime} - ${endTime}` : undefined,
        daysOfWeek: daysOfWeek || undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined
      }
    });

    // Update students in batch if provided
    if (studentIds && Array.isArray(studentIds)) {
      await prisma.batchStudent.deleteMany({ where: { batchId: id } });
      for (const sId of studentIds) {
        await prisma.batchStudent.create({
          data: {
            batchId: id,
            studentId: sId
          }
        });
      }
    }

    return NextResponse.json({ success: true, batch });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await prisma.batch.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
