import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      orderBy: { courseNo: 'asc' },
      include: {
        enrollments: {
          select: {
            status: true
          }
        },
        _count: {
          select: {
            modules: true
          }
        }
      }
    });

    const coursesWithCounts = courses.map(c => {
      const activeCount = c.enrollments.filter(e => e.status === 'active').length;
      const totalCount = c.enrollments.length;
      const { enrollments, ...rest } = c;
      return {
        ...rest,
        activeEnrollmentsCount: activeCount,
        totalEnrollmentsCount: totalCount
      };
    });

    return NextResponse.json({ courses: coursesWithCounts });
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
    const count = await prisma.course.count();

    const course = await prisma.course.create({
      data: {
        courseNo: data.courseNo || count + 1,
        name: data.name.trim(),
        duration: data.duration.trim(),
        feeModel: data.feeModel || 'monthly',
        feeAmount: Number(data.feeAmount) || 0,
        description: data.description || '',
        status: data.status || 'active'
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'COURSE_CREATED',
        details: `Created new course: ${course.name}`,
        adminId: session?.userId || null
      }
    });

    return NextResponse.json({ success: true, course });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
