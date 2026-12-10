import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';

    const certificates = await prisma.certificate.findMany({
      where: search ? {
        OR: [
          { certificateNo: { contains: search } },
          { verificationCode: { contains: search } },
          { student: { name: { contains: search } } },
          { student: { admissionNo: { contains: search } } },
          { course: { name: { contains: search } } }
        ]
      } : undefined,
      include: {
        student: {
          select: { id: true, name: true, admissionNo: true, nicNo: true, cellNo: true }
        },
        course: {
          select: { id: true, name: true, duration: true }
        }
      },
      orderBy: { issueDate: 'desc' }
    });

    return NextResponse.json({ certificates });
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

    const { studentId, courseId, certificateNo, issueDate, grade, remarks } = await req.json();

    if (!studentId || !courseId || !certificateNo) {
      return NextResponse.json({ error: 'Student, course, and certificate number are required' }, { status: 400 });
    }

    const cleanCertNo = certificateNo.trim().toUpperCase();

    // Check unique certificate number
    const existing = await prisma.certificate.findUnique({
      where: { certificateNo: cleanCertNo }
    });

    if (existing) {
      return NextResponse.json({ error: `Certificate number "${cleanCertNo}" is already in use` }, { status: 409 });
    }

    const certificate = await prisma.certificate.create({
      data: {
        studentId,
        courseId,
        certificateNo: cleanCertNo,
        verificationCode: cleanCertNo, // Board-issued certificate number acts as verification key
        issueDate: issueDate ? new Date(issueDate) : new Date(),
        grade: grade || null,
        remarks: remarks || null
      },
      include: {
        student: true,
        course: true
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'CERTIFICATE_RECORDED',
        details: `Recorded board certificate ${cleanCertNo} for ${certificate.student.name} in ${certificate.course.name}`,
        adminId: session.userId
      }
    });

    return NextResponse.json({ success: true, certificate });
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

    const { id, certificateNo, issueDate, grade, remarks, courseId } = await req.json();

    const cleanCertNo = certificateNo ? certificateNo.trim().toUpperCase() : undefined;

    if (cleanCertNo) {
      const conflict = await prisma.certificate.findFirst({
        where: {
          id: { not: id },
          certificateNo: cleanCertNo
        }
      });
      if (conflict) {
        return NextResponse.json({ error: `Certificate number "${cleanCertNo}" is already taken` }, { status: 409 });
      }
    }

    const certificate = await prisma.certificate.update({
      where: { id },
      data: {
        certificateNo: cleanCertNo,
        verificationCode: cleanCertNo || undefined,
        courseId: courseId || undefined,
        issueDate: issueDate ? new Date(issueDate) : undefined,
        grade: grade !== undefined ? grade : undefined,
        remarks: remarks !== undefined ? remarks : undefined
      },
      include: {
        student: true,
        course: true
      }
    });

    return NextResponse.json({ success: true, certificate });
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

    await prisma.certificate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
