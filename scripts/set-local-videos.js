const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const lessons = await prisma.lesson.findMany({
    orderBy: { orderIndex: 'asc' }
  });

  for (const l of lessons) {
    const num = String(l.orderIndex).padStart(2, '0');
    // If local exists or fallback to class-demo.mp4
    const localVideo = `/videos/python-class-${num}.mp4`;
    await prisma.lesson.update({
      where: { id: l.id },
      data: {
        videoUrl: localVideo
      }
    });
  }
  console.log(`Updated ${lessons.length} lessons to local self-hosted MP4 videos!`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
