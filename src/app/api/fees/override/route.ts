import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const { enrollmentId, monthNumber, lessonId, isUnlocked = true, reason } = await req.json();

    if (!enrollmentId) {
      return NextResponse.json({ error: 'Enrollment ID is required' }, { status: 400 });
    }

    const override = await prisma.unlockOverride.create({
      data: {
        enrollmentId,
        monthNumber: monthNumber ? Number(monthNumber) : null,
        lessonId: lessonId || null,
        isUnlocked: Boolean(isUnlocked),
        reason: reason || 'Manual unlock granted by Admin',
        overrideByAdmin: session.name || 'Admin'
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'ACCESS_OVERRIDE',
        details: `Granted manual unlock override for enrollment ${enrollmentId}, Month: ${monthNumber || 'All'}, Reason: ${reason}`,
        adminId: session.userId
      }
    });

    return NextResponse.json({ success: true, override });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
