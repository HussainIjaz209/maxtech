import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    const batchId = searchParams.get('batchId');
    const dateStr = searchParams.get('date');

    if (studentId) {
      // Get attendance stats for a specific student
      const attendances = await prisma.attendance.findMany({
        where: { studentId },
        include: {
          classSession: {
            include: {
              batch: {
                include: {
                  course: true
                }
              }
            }
          }
        },
        orderBy: { markedAt: 'desc' }
      });

      const total = attendances.length;
      const presentCount = attendances.filter(a => a.status === 'PRESENT').length;
      const lateCount = attendances.filter(a => a.status === 'LATE').length;
      const absentCount = attendances.filter(a => a.status === 'ABSENT').length;
      const leaveCount = attendances.filter(a => a.status === 'LEAVE').length;
      const attendancePercentage = total > 0 ? Math.round(((presentCount + lateCount * 0.5) / total) * 100) : 100;

      return NextResponse.json({
        attendances,
        stats: {
          total,
          presentCount,
          lateCount,
          absentCount,
          leaveCount,
          attendancePercentage
        }
      });
    }

    if (batchId) {
      const targetDate = dateStr ? new Date(dateStr) : new Date();
      targetDate.setHours(0, 0, 0, 0);

      // Find or create session for this batch and date
      let session = await prisma.classSession.findFirst({
        where: {
          batchId,
          date: {
            gte: targetDate,
            lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000)
          }
        },
        include: {
          attendances: true
        }
      });

      return NextResponse.json({ session });
    }

    return NextResponse.json({ error: 'Provide studentId or batchId' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'ADMIN' && session.role !== 'TEACHER')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { batchId, date, topic, attendanceList } = await req.json();

    if (!batchId || !attendanceList || !Array.isArray(attendanceList)) {
      return NextResponse.json({ error: 'Batch ID and attendance list are required' }, { status: 400 });
    }

    const sessionDate = date ? new Date(date) : new Date();
    sessionDate.setHours(10, 0, 0, 0);

    // Create or find class session
    const classSession = await prisma.classSession.create({
      data: {
        batchId,
        date: sessionDate,
        topic: topic || 'Regular Class Session',
        status: 'COMPLETED'
      }
    });

    // Mark attendance records
    for (const item of attendanceList) {
      await prisma.attendance.upsert({
        where: {
          classSessionId_studentId: {
            classSessionId: classSession.id,
            studentId: item.studentId
          }
        },
        update: {
          status: item.status, // PRESENT, ABSENT, LATE, LEAVE
          notes: item.notes || null
        },
        create: {
          classSessionId: classSession.id,
          studentId: item.studentId,
          status: item.status,
          notes: item.notes || null
        }
      });
    }

    return NextResponse.json({ success: true, classSessionId: classSession.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
