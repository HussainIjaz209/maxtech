import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== 'TEACHER' && session.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized. Teacher access required.' }, { status: 403 });
    }

    const teacherName = session.name;

    // 1. Fetch Teacher's Batches
    const batches = await prisma.batch.findMany({
      where: {
        teacherName: teacherName,
        isActive: true
      },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            duration: true
          }
        },
        batchStudents: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                admissionNo: true
              }
            }
          }
        },
        classSessions: {
          orderBy: { date: 'desc' },
          take: 10,
          include: {
            attendances: true
          }
        }
      },
      orderBy: { startTime: 'asc' }
    });

    // 2. Today's classes
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDay = daysOfWeek[new Date().getDay()];

    const todayClasses = batches.filter(b => 
      b.daysOfWeek ? b.daysOfWeek.includes(currentDay) : true
    ).map(b => ({
      batchId: b.id,
      name: b.name,
      courseName: b.course.name,
      courseId: b.course.id,
      timeSlot: b.timeSlot,
      startTime: b.startTime,
      endTime: b.endTime,
      studentCount: b.batchStudents.length,
      students: b.batchStudents.map(bs => bs.student)
    }));

    // 3. Find all students assigned to this teacher (via Enrollment or Batch)
    const enrollments = await prisma.enrollment.findMany({
      where: {
        assignedTeacher: teacherName
      },
      include: {
        student: {
          include: {
            attendances: {
              include: {
                classSession: true
              }
            }
          }
        },
        course: {
          include: {
            modules: {
              include: {
                lessons: true
              }
            }
          }
        },
        feePlan: {
          include: {
            installments: {
              orderBy: { monthNumber: 'asc' }
            }
          }
        },
        unlockOverrides: true
      }
    });

    // Also include batch students if any batch has this teacher
    const batchStudentMap = new Map<string, string>();
    batches.forEach(b => {
      b.batchStudents.forEach(bs => {
        batchStudentMap.set(bs.studentId, b.name);
      });
    });

    // Group by student ID
    const studentMap = new Map<string, any>();

    enrollments.forEach(en => {
      const s = en.student;
      if (!s) return;

      const totalLessons = en.course.modules.flatMap(m => m.lessons);
      const paidInstallments = en.feePlan?.installments.filter(i => i.status === 'PAID') || [];
      const highestPaidMonth = paidInstallments.length > 0 
        ? Math.max(...paidInstallments.map(i => i.monthNumber))
        : 0;

      // Count unlocked vs locked lessons
      let unlockedCount = 0;
      let lockedCount = 0;
      totalLessons.forEach(l => {
        const isDemo = l.isDemo || l.orderIndex <= 3;
        const isOverridden = en.unlockOverrides.some(o => (o.lessonId === l.id || o.monthNumber === l.monthNumber) && o.isUnlocked);
        const isMonthPaid = l.monthNumber <= highestPaidMonth;
        if (isDemo || isOverridden || isMonthPaid) {
          unlockedCount++;
        } else {
          lockedCount++;
        }
      });

      // Next pending installment
      const nextPending = en.feePlan?.installments.find(i => i.status !== 'PAID');

      // Attendance for this student in sessions of this teacher
      const teacherSessionAttendances = s.attendances.filter(a => {
        // Match sessions from teacher batches
        return batches.some(b => b.id === a.classSession?.batchId);
      });

      const presentCount = teacherSessionAttendances.filter(a => a.status === 'PRESENT').length;
      const totalMarkedSessions = teacherSessionAttendances.length;
      const attendancePercent = totalMarkedSessions > 0 
        ? Math.round((presentCount / totalMarkedSessions) * 100) 
        : 100;

      if (!studentMap.has(s.id)) {
        studentMap.set(s.id, {
          id: s.id,
          name: s.name,
          admissionNo: s.admissionNo,
          fatherName: s.fatherName,
          cellNo: s.cellNo,
          photoUrl: s.photoUrl,
          status: s.status,
          batchName: batchStudentMap.get(s.id) || 'Individual Slot',
          courses: [],
          attendance: {
            totalSessions: totalMarkedSessions,
            presentSessions: presentCount,
            percentage: attendancePercent,
            history: teacherSessionAttendances.map(a => ({
              id: a.id,
              date: a.classSession?.date,
              status: a.status,
              topic: a.classSession?.topic
            }))
          }
        });
      }

      const existing = studentMap.get(s.id);
      existing.courses.push({
        enrollmentId: en.id,
        courseId: en.course.id,
        courseName: en.course.name,
        enrollmentStatus: en.status,
        timeSlot: en.timeSlot || s.session,
        enrolledAt: en.enrolledAt,
        completedAt: en.completedAt,
        totalLessonsCount: totalLessons.length,
        unlockedCount,
        lockedCount,
        modules: en.course.modules.map(m => ({
          id: m.id,
          title: m.title,
          monthNumber: m.monthNumber,
          lessons: m.lessons.map(l => ({
            id: l.id,
            title: l.title,
            isDemo: l.isDemo || l.orderIndex <= 3,
            isUnlocked: (l.isDemo || l.orderIndex <= 3) || (l.monthNumber <= highestPaidMonth) || en.unlockOverrides.some(o => (o.lessonId === l.id || o.monthNumber === l.monthNumber) && o.isUnlocked),
            videoUrl: l.videoUrl
          }))
        })),
        feeStatus: {
          paidMonths: highestPaidMonth,
          isFullyPaid: !nextPending,
          nextDueDate: nextPending?.dueDate || null,
          nextDueAmount: nextPending ? nextPending.amount - nextPending.paidAmount : 0,
          installments: en.feePlan?.installments || []
        }
      });
    });

    const myStudents = Array.from(studentMap.values());

    // 4. Teach from materials: Unique courses taught by this teacher with full curriculum & video links
    const taughtCourseIds = Array.from(new Set([
      ...batches.map(b => b.courseId),
      ...enrollments.map(e => e.courseId)
    ]));

    const teachCourses = await prisma.course.findMany({
      where: {
        id: { in: taughtCourseIds }
      },
      include: {
        modules: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' }
            }
          }
        }
      }
    });

    return NextResponse.json({
      teacher: {
        name: teacherName,
        email: session.email,
        phone: session.phone
      },
      stats: {
        totalStudents: myStudents.length,
        todayClassesCount: todayClasses.length,
        totalBatchesCount: batches.length
      },
      todayClasses,
      myStudents,
      teachCourses
    });
  } catch (error: any) {
    console.error('Teacher dashboard error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
