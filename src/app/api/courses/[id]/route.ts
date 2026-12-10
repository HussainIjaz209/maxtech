import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { getCourseLessonsWithAccess } from '@/lib/accessLock';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    const teacherId = searchParams.get('teacherId');

    // If studentId is provided, run access lock calculation
    if (studentId) {
      const courseWithAccess = await getCourseLessonsWithAccess(studentId, params.id);
      if (!courseWithAccess) {
        return NextResponse.json({ error: 'Course not found' }, { status: 404 });
      }
      return NextResponse.json({ course: courseWithAccess });
    }

    // Default admin / teacher view (Teacher can open all materials to teach)
    const course = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        modules: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' }
            }
          }
        },
        assessments: {
          include: {
            questions: true
          }
        },
        _count: {
          select: {
            enrollments: true
          }
        }
      }
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({ course });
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
    const course = await prisma.course.update({
      where: { id: params.id },
      data: {
        name: data.name !== undefined ? data.name.trim() : undefined,
        duration: data.duration !== undefined ? data.duration.trim() : undefined,
        feeModel: data.feeModel !== undefined ? data.feeModel : undefined,
        feeAmount: data.feeAmount !== undefined ? Number(data.feeAmount) : undefined,
        description: data.description !== undefined ? data.description : undefined,
        status: data.status !== undefined ? data.status : undefined
      }
    });

    return NextResponse.json({ success: true, course });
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

    // Check if course has any enrolled students
    const enrollmentCount = await prisma.enrollment.count({
      where: { courseId: params.id }
    });

    if (enrollmentCount > 0) {
      return NextResponse.json({
        error: `Cannot delete course with ${enrollmentCount} enrolled student(s). Please deactivate the course instead.`
      }, { status: 400 });
    }

    await prisma.course.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ success: true, message: 'Course deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
