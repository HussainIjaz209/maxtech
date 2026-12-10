import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { code: string } }) {
  try {
    const certificate = await prisma.certificate.findFirst({
      where: {
        OR: [
          { verificationCode: params.code },
          { certificateNo: params.code }
        ]
      },
      include: {
        student: {
          select: {
            name: true,
            fatherName: true,
            admissionNo: true,
            nicNo: true
          }
        },
        course: {
          select: {
            name: true,
            duration: true
          }
        }
      }
    });

    if (!certificate) {
      return NextResponse.json({ error: 'Certificate not found or invalid' }, { status: 404 });
    }

    return NextResponse.json({
      valid: true,
      certificate: {
        certificateNo: certificate.certificateNo,
        studentName: certificate.student.name,
        fatherName: certificate.student.fatherName,
        admissionNo: certificate.student.admissionNo,
        courseName: certificate.course.name,
        duration: certificate.course.duration,
        grade: certificate.grade,
        issueDate: certificate.issueDate,
        verificationCode: certificate.verificationCode,
        institute: "Max Tech Computer Institute, Mingora Swat"
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
