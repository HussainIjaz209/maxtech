import prisma from './prisma';

export interface LockStatus {
  isLocked: boolean;
  reason?: string;
  isDemo?: boolean;
  isOverridden?: boolean;
  monthNumber: number;
  requiredAmount?: number;
  paidAmount?: number;
  dueDate?: Date | null;
  isOverdue?: boolean;
}

/**
 * Checks if a specific lesson or month is unlocked for a given student & course enrollment.
 */
export async function checkLessonAccess(
  studentId: string,
  courseId: string,
  lessonId: string
): Promise<LockStatus> {
  // 1. Fetch lesson details
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: true
    }
  });

  if (!lesson) {
    return { isLocked: true, reason: "Lesson not found", monthNumber: 1 };
  }

  // First 3 classes are ALWAYS free demo classes!
  if (lesson.isDemo || lesson.orderIndex <= 3) {
    return {
      isLocked: false,
      isDemo: true,
      reason: "Free Demo Class",
      monthNumber: lesson.monthNumber
    };
  }

  // 2. Fetch student's enrollment and fee details
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      courseId
    },
    orderBy: {
      enrolledAt: 'desc'
    },
    include: {
      unlockOverrides: true,
      feePlan: {
        include: {
          installments: true
        }
      }
    }
  });

  if (!enrollment) {
    return {
      isLocked: true,
      reason: "Not enrolled in this course",
      monthNumber: lesson.monthNumber
    };
  }

  // 3. Check for specific admin manual overrides
  const manualLessonOverride = enrollment.unlockOverrides.find(
    o => o.lessonId === lessonId && o.isUnlocked
  );
  if (manualLessonOverride) {
    return {
      isLocked: false,
      isOverridden: true,
      reason: manualLessonOverride.reason || "Manual admin unlock override",
      monthNumber: lesson.monthNumber
    };
  }

  const manualMonthOverride = enrollment.unlockOverrides.find(
    o => o.monthNumber === lesson.monthNumber && o.isUnlocked
  );
  if (manualMonthOverride) {
    return {
      isLocked: false,
      isOverridden: true,
      reason: manualMonthOverride.reason || "Admin unlocked this month's content",
      monthNumber: lesson.monthNumber
    };
  }

  // 4. Fetch institute settings for threshold and grace period
  const settingsList = await prisma.setting.findMany();
  const settingsMap = new Map(settingsList.map(s => [s.key, s.value]));
  
  const thresholdPercent = parseFloat(settingsMap.get("UNLOCK_THRESHOLD_PERCENT") || "50");
  const gracePeriodDays = parseInt(settingsMap.get("GRACE_PERIOD_DAYS") || "3", 10);

  // 5. Check installment for this lesson's month
  const targetMonth = lesson.monthNumber;
  const installment = enrollment.feePlan?.installments.find(
    inst => inst.monthNumber === targetMonth
  );

  if (!installment) {
    // If no specific installment found, check if full course is paid or lump sum
    const totalPaid = enrollment.feePlan?.installments.reduce((sum, i) => sum + i.paidAmount, 0) || 0;
    const finalTotal = enrollment.feePlan?.finalTotal || 0;
    if (finalTotal > 0 && totalPaid >= finalTotal) {
      return { isLocked: false, monthNumber: targetMonth };
    }

    return {
      isLocked: true,
      reason: "Pay your fee to unlock.",
      monthNumber: targetMonth,
      requiredAmount: enrollment.feePlan?.monthlyFee || 0
    };
  }

  // Calculate payment status
  const paid = installment.paidAmount;
  const required = installment.amount;
  const paidPercent = required > 0 ? (paid / required) * 100 : 0;
  const isFullyPaid = paid >= required;
  const meetsThreshold = paidPercent >= thresholdPercent;

  // Check overdue logic
  const now = new Date();
  const dueDate = new Date(installment.dueDate);
  const graceDate = new Date(dueDate);
  graceDate.setDate(graceDate.getDate() + gracePeriodDays);
  const isPastGrace = now > graceDate;

  if (isFullyPaid) {
    return {
      isLocked: false,
      monthNumber: targetMonth,
      paidAmount: paid,
      requiredAmount: required
    };
  }

  if (meetsThreshold && !isPastGrace) {
    return {
      isLocked: false,
      monthNumber: targetMonth,
      paidAmount: paid,
      requiredAmount: required,
      reason: `Unlocked via partial payment (${Math.round(paidPercent)}%)`
    };
  }

  // If unpaid or past grace period
  return {
    isLocked: true,
    reason: isPastGrace 
      ? `Fee overdue (Grace period expired). Pay Rs. ${required - paid} to unlock.`
      : `Pay your monthly fee to unlock (Remaining: Rs. ${required - paid}).`,
    monthNumber: targetMonth,
    requiredAmount: required,
    paidAmount: paid,
    dueDate,
    isOverdue: isPastGrace
  };
}

/**
 * Returns access status for all lessons in a course for a student.
 */
export async function getCourseLessonsWithAccess(studentId: string, courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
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

  if (!course) return null;

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      courseId
    },
    orderBy: {
      enrolledAt: 'desc'
    },
    include: {
      unlockOverrides: true,
      feePlan: {
        include: {
          installments: true
        }
      }
    }
  });

  const settingsList = await prisma.setting.findMany();
  const settingsMap = new Map(settingsList.map(s => [s.key, s.value]));
  const thresholdPercent = parseFloat(settingsMap.get("UNLOCK_THRESHOLD_PERCENT") || "50");
  const gracePeriodDays = parseInt(settingsMap.get("GRACE_PERIOD_DAYS") || "3", 10);
  const now = new Date();

  const modulesWithAccess = course.modules.map(module => {
    const lessonsWithAccess = module.lessons.map(lesson => {
      // Demo check (first 3 classes)
      if (lesson.isDemo || lesson.orderIndex <= 3) {
        return {
          ...lesson,
          isLocked: false,
          isDemo: true,
          lockReason: "Free Demo Class"
        };
      }

      if (!enrollment) {
        return {
          ...lesson,
          videoUrl: null, // NEVER send video URL to client for locked lesson
          pdfUrl: null,
          codeUrl: null,
          assignmentUrl: null,
          isLocked: true,
          isDemo: false,
          lockReason: "Not enrolled in this course"
        };
      }

      // Admin override check
      const override = enrollment.unlockOverrides.find(
        o => (o.lessonId === lesson.id || o.monthNumber === lesson.monthNumber) && o.isUnlocked
      );
      if (override) {
        return {
          ...lesson,
          isLocked: false,
          isDemo: false,
          isOverridden: true,
          lockReason: override.reason || "Unlocked by Institute Admin"
        };
      }

      // Fee installment check
      const installment = enrollment.feePlan?.installments.find(
        i => i.monthNumber === lesson.monthNumber
      );

      if (!installment) {
        return {
          ...lesson,
          videoUrl: null, // NEVER send video URL to client for locked lesson
          pdfUrl: null,
          codeUrl: null,
          assignmentUrl: null,
          isLocked: true,
          isDemo: false,
          lockReason: "Pay your monthly fee to unlock."
        };
      }

      const paid = installment.paidAmount;
      const required = installment.amount;
      const paidPercent = required > 0 ? (paid / required) * 100 : 0;
      const dueDate = new Date(installment.dueDate);
      const graceDate = new Date(dueDate);
      graceDate.setDate(graceDate.getDate() + gracePeriodDays);
      const isPastGrace = now > graceDate;

      if (paid >= required) {
        return {
          ...lesson,
          isLocked: false,
          isDemo: false,
          lockReason: null
        };
      }

      if (paidPercent >= thresholdPercent && !isPastGrace) {
        return {
          ...lesson,
          isLocked: false,
          isDemo: false,
          lockReason: null,
          partialNote: `Unlocked via partial payment (${Math.round(paidPercent)}%)`
        };
      }

      return {
        ...lesson,
        videoUrl: null, // NEVER send video URL to client for locked lesson
        pdfUrl: null,
        codeUrl: null,
        assignmentUrl: null,
        isLocked: true,
        isDemo: false,
        lockReason: isPastGrace
          ? `Overdue: Pay Rs. ${required - paid} to unlock.`
          : `Pay your monthly fee of Rs. ${required - paid} to unlock.`,
        requiredFee: required - paid
      };
    });

    return {
      ...module,
      lessons: lessonsWithAccess
    };
  });

  return {
    ...course,
    modules: modulesWithAccess,
    enrollment
  };
}
