import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import ExcelJS from 'exceljs';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const certificates = await prisma.certificate.findMany({
      include: {
        student: {
          select: {
            name: true,
            fatherName: true,
            admissionNo: true,
            nicNo: true,
            cellNo: true
          }
        },
        course: {
          select: {
            name: true,
            duration: true
          }
        }
      },
      orderBy: { issueDate: 'desc' }
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Max Tech Computer Institute';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Certificates');
    sheet.columns = [
      { header: 'Certificate No', key: 'certificateNo', width: 22 },
      { header: 'Student Name', key: 'studentName', width: 24 },
      { header: "Father's Name", key: 'fatherName', width: 22 },
      { header: 'Admission No', key: 'admissionNo', width: 16 },
      { header: 'NIC / Form B', key: 'nicNo', width: 18 },
      { header: 'Course Name', key: 'courseName', width: 28 },
      { header: 'Course Duration', key: 'duration', width: 16 },
      { header: 'Grade', key: 'grade', width: 12 },
      { header: 'Issue Date', key: 'issueDate', width: 16 },
      { header: 'Verification Code', key: 'verificationCode', width: 22 },
      { header: 'Remarks', key: 'remarks', width: 30 }
    ];

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F766E' } // Teal/Emerald
    };

    certificates.forEach(c => {
      sheet.addRow({
        certificateNo: c.certificateNo,
        studentName: c.student?.name || 'N/A',
        fatherName: c.student?.fatherName || 'N/A',
        admissionNo: c.student?.admissionNo || 'N/A',
        nicNo: c.student?.nicNo || 'N/A',
        courseName: c.course?.name || 'N/A',
        duration: c.course?.duration || 'N/A',
        grade: c.grade || 'A',
        issueDate: c.issueDate ? new Date(c.issueDate) : new Date(),
        verificationCode: c.verificationCode,
        remarks: c.remarks || ''
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename=MaxTech_Certificates_${new Date().toISOString().split('T')[0]}.xlsx`
      }
    });
  } catch (error: any) {
    console.error('Certificates Excel export error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
