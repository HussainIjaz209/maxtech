const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const pythonLessons = [
  { orderIndex: 1, videoUrl: "https://www.youtube-nocookie.com/embed/_uQrJ0TkZlc" },
  { orderIndex: 2, videoUrl: "https://www.youtube-nocookie.com/embed/kqtD5dpn9C8" },
  { orderIndex: 3, videoUrl: "https://www.youtube-nocookie.com/embed/Z1Yd7upQsXY" },
  { orderIndex: 4, videoUrl: "https://www.youtube-nocookie.com/embed/6iF8Xb7Z3wQ" },
  { orderIndex: 5, videoUrl: "https://www.youtube-nocookie.com/embed/W8KRzm-HUcc" },
  { orderIndex: 6, videoUrl: "https://www.youtube-nocookie.com/embed/daefaLgNkw0" },
  { orderIndex: 7, videoUrl: "https://www.youtube-nocookie.com/embed/9Os0o3wzS_I" },
  { orderIndex: 8, videoUrl: "https://www.youtube-nocookie.com/embed/JeznW_7DlB0" },
  { orderIndex: 9, videoUrl: "https://www.youtube-nocookie.com/embed/RSl87lqOXDE" },
  { orderIndex: 10, videoUrl: "https://www.youtube-nocookie.com/embed/NIWwJbo-9_8" }
];

async function main() {
  for (const l of pythonLessons) {
    await prisma.lesson.updateMany({
      where: { orderIndex: l.orderIndex },
      data: { videoUrl: l.videoUrl }
    });
  }
  console.log("Restored lesson video URLs for Python course");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
