import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json({ error: 'courseId required' }, { status: 400 });
    }

    const assessment = await prisma.assessment.findFirst({
      where: { courseId },
      include: {
        course: {
          select: { name: true }
        },
        questions: {
          select: {
            id: true,
            questionText: true,
            optionA: true,
            optionB: true,
            optionC: true,
            optionD: true
            // omit correctOption and explanation so student cannot cheat!
          }
        }
      }
    });

    if (!assessment) {
      return NextResponse.json({ error: 'No assessment available for this course' }, { status: 404 });
    }

    return NextResponse.json({ assessment });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const data = await req.json();
    const { assessmentId, studentId, answers } = data;

    const actualStudentId = studentId || session?.studentId;
    if (!actualStudentId || !assessmentId || !answers) {
      return NextResponse.json({ error: 'Invalid submission data' }, { status: 400 });
    }

    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        questions: true,
        course: true
      }
    });

    if (!assessment) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
    }

    // Evaluate answers
    let correctCount = 0;
    const totalQuestions = assessment.questions.length;

    for (const q of assessment.questions) {
      if (answers[q.id] && answers[q.id].toUpperCase() === q.correctOption.toUpperCase()) {
        correctCount++;
      }
    }

    const scorePercent = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
    const passed = scorePercent >= assessment.passingMarksPercent; // 60% minimum requirement!

    let grade = 'Fail';
    if (scorePercent >= 85) grade = `A+ Distinction (${Math.round(scorePercent)}%)`;
    else if (scorePercent >= 75) grade = `A Merit (${Math.round(scorePercent)}%)`;
    else if (scorePercent >= 60) grade = `Pass (${Math.round(scorePercent)}%)`;

    let certificate = null;

    if (passed) {
      const certCount = await prisma.certificate.count();
      const currentYear = new Date().getFullYear();
      const certificateNo = `CERT-${currentYear}-${String(certCount + 1).padStart(4, '0')}`;
      const verificationCode = `MT-VERIFY-${Math.floor(100000 + Math.random() * 900000)}`;

      certificate = await prisma.certificate.create({
        data: {
          certificateNo,
          studentId: actualStudentId,
          courseId: assessment.courseId,
          grade,
          verificationCode,
          issueDate: new Date()
        }
      });
    }

    const studentAssessment = await prisma.studentAssessment.create({
      data: {
        assessmentId,
        studentId: actualStudentId,
        scorePercent,
        marksObtained: correctCount,
        totalMarks: totalQuestions,
        passed,
        certificateId: certificate?.id || null
      }
    });

    return NextResponse.json({
      success: true,
      result: {
        scorePercent: Math.round(scorePercent),
        marksObtained: correctCount,
        totalMarks: totalQuestions,
        passed,
        grade,
        passingRequirement: '60%',
        certificate
      }
    });
  } catch (error: any) {
    console.error('Exam evaluation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
