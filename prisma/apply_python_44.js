const { PrismaClient } = require('@prisma/client');
const { pythonModules, pythonLessons } = require('./pythonCurriculumData');

const prisma = new PrismaClient();

async function main() {
  const pythonCourse = await prisma.course.findUnique({
    where: { courseNo: 2 }
  });

  if (!pythonCourse) {
    throw new Error('Course #2 (Programming Python 3) not found in database.');
  }

  console.log(`Updating modules and 44 classes for: ${pythonCourse.name} (${pythonCourse.id})...`);

  // Non-destructively replace ONLY modules & lessons for Course #2
  // Existing students, enrollments, fees, payments, batches, and certificates remain intact!
  await prisma.$transaction(async (tx) => {
    await tx.module.deleteMany({
      where: { courseId: pythonCourse.id }
    });

    for (const m of pythonModules) {
      await tx.module.create({
        data: {
          id: m.id,
          courseId: pythonCourse.id,
          title: m.title,
          monthNumber: m.monthNumber,
          orderIndex: m.orderIndex,
          description: m.description
        }
      });
    }

    for (const l of pythonLessons) {
      await tx.lesson.create({
        data: {
          id: l.id,
          moduleId: l.moduleId,
          title: l.title,
          description: l.description,
          orderIndex: l.orderIndex,
          monthNumber: l.monthNumber,
          isDemo: l.isDemo,
          videoUrl: null, // Admin will add video URLs later
          durationMins: l.durationMins || 90,
          pdfUrl: l.pdfUrl,
          codeUrl: l.codeUrl,
          assignmentUrl: l.assignmentUrl
        }
      });
    }
  });

  console.log(`Successfully added ${pythonModules.length} modules and ${pythonLessons.length} classes!`);
  console.log(`Demo classes: ${pythonLessons.filter(l => l.isDemo).length} | Paid classes: ${pythonLessons.filter(l => !l.isDemo).length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
