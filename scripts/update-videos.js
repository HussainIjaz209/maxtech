const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const cleanUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
  const updated = await prisma.lesson.updateMany({
    data: {
      videoUrl: cleanUrl
    }
  });
  console.log('Successfully updated lessons to clean direct MP4 stream:', updated.count);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
