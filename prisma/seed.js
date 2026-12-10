const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { pythonModules, pythonLessons } = require('./pythonCurriculumData');

const prisma = new PrismaClient();

const coursesData = [
  { courseNo: 1, name: "Ethical Hacking", duration: "4 Months", feeModel: "monthly", feeAmount: 8000, description: "Network security, penetration testing, Kali Linux, vulnerability assessments, and web app security." },
  { courseNo: 2, name: "Programming Python 3", duration: "2 Months", feeModel: "monthly", feeAmount: 6000, description: "Core Python fundamentals, data structures, OOP, file handling, automation, and introductory algorithms." },
  { courseNo: 3, name: "Machine Learning", duration: "3 Months", feeModel: "monthly", feeAmount: 8000, description: "Supervised and unsupervised learning, Scikit-learn, Pandas, NumPy, and regression models." },
  { courseNo: 4, name: "Deep Learning", duration: "3 Months", feeModel: "monthly", feeAmount: 8000, description: "Neural networks, PyTorch, TensorFlow, CNNs for computer vision, and RNNs/LSTMs." },
  { courseNo: 5, name: "Generative AI", duration: "6 Months", feeModel: "monthly", feeAmount: 8000, description: "LLMs, Prompt Engineering, LangChain, RAG architecture, vector databases, and fine-tuning." },
  { courseNo: 6, name: "AI Based Freelancing", duration: "2 Months", feeModel: "monthly", feeAmount: 8000, description: "Leverage AI tools (ChatGPT, Midjourney, Claude) to deliver client projects on Upwork and Fiverr." },
  { courseNo: 7, name: "Django (Python)", duration: "3 Months", feeModel: "monthly", feeAmount: 6000, description: "Full-stack Python web development with Django MTV, ORM, REST API framework, and deployment." },
  { courseNo: 8, name: "UI/UX Designing", duration: "3 Months", feeModel: "monthly", feeAmount: 8000, description: "User research, wireframing, interactive prototyping in Figma, visual hierarchy, and design systems." },
  { courseNo: 9, name: "Web Designing", duration: "45 Days", feeModel: "lump_sum", feeAmount: 9000, description: "HTML5, CSS3, modern Flexbox/Grid layouts, JavaScript basics, and mobile responsive design." },
  { courseNo: 10, name: "MERN Stack", duration: "4 Months", feeModel: "monthly", feeAmount: 8000, description: "MongoDB, Express.js, React.js, and Node.js full-stack development with JWT authentication and state management." },
  { courseNo: 11, name: "React JS", duration: "45 Days", feeModel: "monthly", feeAmount: 13000, description: "Components, hooks, props, context API, Redux Toolkit, client-side routing, and modern frontend architecture." },
  { courseNo: 12, name: "Web Development (Node.JS)", duration: "2 Months", feeModel: "monthly", feeAmount: 6000, description: "Server-side JavaScript, Express routing, REST APIs, middleware, security, and MongoDB integration." },
  { courseNo: 13, name: "3D JS using React", duration: "45 Days", feeModel: "lump_sum", feeAmount: 12000, description: "Three.js and React Three Fiber (R3F) for interactive 3D web graphics, shaders, and animations." },
  { courseNo: 14, name: "Next JS", duration: "45 Days", feeModel: "lump_sum", feeAmount: 13000, description: "Next.js App Router, Server Components, SSR/SSG, API routes, performance optimization, and Vercel deployment." },
  { courseNo: 15, name: "Web Development (PHP)", duration: "2 Months", feeModel: "monthly", feeAmount: 6000, description: "PHP syntax, form handling, sessions, MySQL database interaction, and dynamic website creation." },
  { courseNo: 16, name: "Advance PHP/MySQL", duration: "2 Months", feeModel: "monthly", feeAmount: 6000, description: "Object-oriented PHP, PDO, MVC architecture, complex SQL queries, and database optimization." },
  { courseNo: 17, name: "MySQL Database", duration: "1 Month", feeModel: "monthly", feeAmount: 6000, description: "Relational database design, normal forms, indexing, triggers, stored procedures, and transactions." },
  { courseNo: 18, name: "Laravel", duration: "45 Days", feeModel: "lump_sum", feeAmount: 12000, description: "PHP's premier framework: Eloquent ORM, Blade templating, routing, migrations, and API development." },
  { courseNo: 19, name: "Flutter + Firebase", duration: "5 Months", feeModel: "monthly", feeAmount: 8000, description: "Cross-platform mobile apps for Android and iOS with Dart, Flutter widgets, and Firebase real-time backend." },
  { courseNo: 20, name: "Ajax", duration: "1 Month", feeModel: "monthly", feeAmount: 6000, description: "Asynchronous JavaScript and XML/JSON for seamless, reload-free web interactions and Fetch API." },
  { courseNo: 21, name: "Tailwind CSS", duration: "45 Days", feeModel: "lump_sum", feeAmount: 12000, description: "Utility-first CSS framework, responsive breakpoints, custom theme configurations, and component design." },
  { courseNo: 22, name: "WordPress", duration: "45 Days", feeModel: "lump_sum", feeAmount: 10000, description: "CMS setup, Elementor page builder, WooCommerce store development, theme customization, and SEO." },
  { courseNo: 23, name: "Programming C++", duration: "2 Months", feeModel: "monthly", feeAmount: 6000, description: "Syntax, pointers, memory management, OOP classes/objects, polymorphism, and basic algorithms." },
  { courseNo: 24, name: "Programming Java", duration: "3 Months", feeModel: "monthly", feeAmount: 7000, description: "Core Java, OOP principles, exception handling, collections framework, and introductory desktop GUI." },
  { courseNo: 25, name: "C# / Dot.net", duration: "3 Months", feeModel: "monthly", feeAmount: 8000, description: ".NET Core, C# language features, ASP.NET Web API, Entity Framework Core, and enterprise patterns." },
  { courseNo: 26, name: "CodeIgniter Web Framework", duration: "45 Days", feeModel: "lump_sum", feeAmount: 12000, description: "Lightweight PHP framework, MVC structure, helpers, libraries, and rapid web application delivery." },
  { courseNo: 27, name: "SEO", duration: "2 Months", feeModel: "monthly", feeAmount: 8000, description: "Search Engine Optimization: On-page SEO, technical audits, backlink strategies, and Google Analytics." },
  { courseNo: 28, name: "Google Ads", duration: "2 Months", feeModel: "monthly", feeAmount: 8000, description: "PPC search campaigns, display ads, YouTube video marketing, bidding strategies, and conversion tracking." },
  { courseNo: 29, name: "Freelancing", duration: "1 Month", feeModel: "monthly", feeAmount: 6000, description: "Fiverr, Upwork profile creation, proposal bidding, international client communications, and payment withdrawals." },
  { courseNo: 30, name: "Amazon FBA", duration: "1 Month", feeModel: "monthly", feeAmount: 6000, description: "Product hunting, supplier sourcing, listing optimization, Amazon seller central, and FBA logistics." },
  { courseNo: 31, name: "Forex Trading", duration: "2 Months", feeModel: "monthly", feeAmount: 12000, description: "Technical analysis, candlestick patterns, risk-to-reward management, MetaTrader 4/5, and trading psychology." },
  { courseNo: 32, name: "Digital Marketing", duration: "2 Months", feeModel: "monthly", feeAmount: 6000, description: "Social media marketing (Facebook, Instagram, LinkedIn), content strategy, email marketing, and lead gen." },
  { courseNo: 33, name: "Project Consultancy", duration: "Based on project", feeModel: "custom", feeAmount: 0, description: "Custom software project guidance, final year university projects, architecture reviews, and mentorship." }
];

async function main() {
  console.log("Seeding Max Tech Computer Institute database...");

  // 1. Settings
  const settings = [
    { key: "INSTITUTE_NAME", value: "Max Tech Computer Institute" },
    { key: "INSTITUTE_ADDRESS", value: "Khan Plaza Nishat Chowk, Mingora Swat, Khyber Pakhtunkhwa Pakistan" },
    { key: "INSTITUTE_PHONES", value: "0946-710566, 0346-9470741, 0346-9994799" },
    { key: "INSTITUTE_EMAIL", value: "info@maxtechswat.edu.pk" },
    { key: "ADMISSION_FEE", value: "1000" },
    { key: "GRACE_PERIOD_DAYS", value: "3" },
    { key: "UNLOCK_THRESHOLD_PERCENT", value: "50" },
    { key: "LOCK_PAST_MONTHS_ON_OVERDUE", value: "false" },
    { key: "INSTITUTE_START_TIME", value: "09:00" },
    { key: "INSTITUTE_END_TIME", value: "18:00" },
    { key: "SESSION_MAX_MINUTES", value: "30" },
    { key: "OFF_DAYS", value: "Sunday" }
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s
    });
  }

  // 2. Users: Admin + 3 Teachers + 5 Students
  const passwordHashAdmin = await bcrypt.hash("admin123", 10);
  const passwordHashTeacher = await bcrypt.hash("teacher123", 10);
  const passwordHashStudent = await bcrypt.hash("student123", 10);

  // Clean old teacher records to avoid phone/email collisions
  await prisma.user.deleteMany({
    where: {
      OR: [
        {
          email: {
            in: [
              "teacher@maxtech.pk",
              "tariq@maxtech.pk",
              "sulaiman@maxtech.pk",
              "asad@maxtech.pk",
              "hamza@maxtech.pk",
              "sana@maxtech.pk",
              "zubair@maxtech.pk"
            ]
          }
        },
        {
          phone: {
            in: [
              "03469994799",
              "03469470742",
              "03459112233",
              "03461122334",
              "03478899001",
              "03495566778"
            ]
          }
        }
      ]
    }
  });

  // Admin
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@maxtech.pk" },
    update: {},
    create: {
      email: "admin@maxtech.pk",
      phone: "03469470741",
      passwordHash: passwordHashAdmin,
      role: "ADMIN",
      name: "Engr. Muhammad Sulaiman (Principal)"
    }
  });

  // Teacher 1: Engr. Tariq Khan
  const teacher1User = await prisma.user.upsert({
    where: { email: "tariq@maxtech.pk" },
    update: { name: "Engr. Tariq Khan" },
    create: {
      email: "tariq@maxtech.pk",
      phone: "03469994799",
      passwordHash: passwordHashTeacher,
      role: "TEACHER",
      name: "Engr. Tariq Khan"
    }
  });

  // Teacher 2: Engr. Muhammad Sulaiman
  const teacher2User = await prisma.user.upsert({
    where: { email: "sulaiman@maxtech.pk" },
    update: { name: "Engr. Muhammad Sulaiman" },
    create: {
      email: "sulaiman@maxtech.pk",
      phone: "03469470742",
      passwordHash: passwordHashTeacher,
      role: "TEACHER",
      name: "Engr. Muhammad Sulaiman"
    }
  });

  // Teacher 3: Sir Asad Ali
  const teacher3User = await prisma.user.upsert({
    where: { email: "asad@maxtech.pk" },
    update: { name: "Sir Asad Ali" },
    create: {
      email: "asad@maxtech.pk",
      phone: "03459112233",
      passwordHash: passwordHashTeacher,
      role: "TEACHER",
      name: "Sir Asad Ali"
    }
  });

  // 3. Courses
  const createdCourses = [];
  for (const c of coursesData) {
    const course = await prisma.course.upsert({
      where: { courseNo: c.courseNo },
      update: {
        name: c.name,
        duration: c.duration,
        feeModel: c.feeModel,
        feeAmount: c.feeAmount,
        description: c.description
      },
      create: c
    });
    createdCourses.push(course);
  }

  // 4. Modules & 44-Class Curriculum for Course 2: Programming Python 3
  const pythonCourse = createdCourses.find(c => c.courseNo === 2);
  if (pythonCourse) {
    await prisma.module.deleteMany({ where: { courseId: pythonCourse.id } });

    for (const m of pythonModules) {
      await prisma.module.create({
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
      await prisma.lesson.create({
        data: {
          id: l.id,
          moduleId: l.moduleId,
          title: l.title,
          description: l.description,
          orderIndex: l.orderIndex,
          monthNumber: l.monthNumber,
          isDemo: l.isDemo,
          videoUrl: null,
          durationMins: l.durationMins || 90,
          pdfUrl: l.pdfUrl,
          codeUrl: l.codeUrl,
          assignmentUrl: l.assignmentUrl
        }
      });
    }
  }

  // 5. Seed 5 Students with Multi-Course Enrollments

  // Student 1: Muhammad Bilal (MT-2026-001) - Enrolled in Python 3 AND Web Designing
  const student1User = await prisma.user.upsert({
    where: { email: "student@maxtech.pk" },
    update: {},
    create: {
      email: "student@maxtech.pk",
      phone: "03451234567",
      passwordHash: passwordHashStudent,
      role: "STUDENT",
      name: "Muhammad Bilal"
    }
  });

  const student1 = await prisma.student.upsert({
    where: { admissionNo: "MT-2026-001" },
    update: { status: "ACTIVE" },
    create: {
      admissionNo: "MT-2026-001",
      userId: student1User.id,
      name: "Muhammad Bilal",
      fatherName: "Abdul Karim",
      qualification: "FSc Pre-Engineering",
      domicile: "Swat",
      nicNo: "15602-1234567-1",
      gender: "Male",
      cellNo: "0345-1234567",
      guardianCellNo: "0346-7654321",
      address: "Saidu Sharif, Mingora Swat",
      durationType: "Normal",
      session: "09:00 AM - 09:30 AM",
      assignedTeacher: "Engr. Tariq Khan",
      status: "ACTIVE"
    }
  });

  // Student 2: Ayesha Bibi (MT-2026-002) - Completed Python 3 with Certificate, re-enrolled in Machine Learning
  const student2User = await prisma.user.upsert({
    where: { email: "ayesha@maxtech.pk" },
    update: {},
    create: {
      email: "ayesha@maxtech.pk",
      phone: "03487654321",
      passwordHash: passwordHashStudent,
      role: "STUDENT",
      name: "Ayesha Bibi"
    }
  });

  const student2 = await prisma.student.upsert({
    where: { admissionNo: "MT-2026-002" },
    update: { status: "ACTIVE" },
    create: {
      admissionNo: "MT-2026-002",
      userId: student2User.id,
      name: "Ayesha Bibi",
      fatherName: "Sher Muhammad",
      qualification: "BS Computer Science",
      domicile: "Swat",
      nicNo: "15602-9876543-2",
      gender: "Female",
      cellNo: "0348-7654321",
      guardianCellNo: "0344-1122334",
      address: "Rahimabad, Mingora Swat",
      durationType: "Fast Track",
      session: "09:30 AM - 10:00 AM",
      assignedTeacher: "Engr. Tariq Khan",
      status: "ACTIVE"
    }
  });

  // Student 3: Hamza Khan (MT-2026-003) - Enrolled in Ethical Hacking under Engr. Muhammad Sulaiman
  const student3User = await prisma.user.upsert({
    where: { email: "hamza@maxtech.pk" },
    update: {},
    create: {
      email: "hamza@maxtech.pk",
      phone: "03461122334",
      passwordHash: passwordHashStudent,
      role: "STUDENT",
      name: "Hamza Khan"
    }
  });

  const student3 = await prisma.student.upsert({
    where: { admissionNo: "MT-2026-003" },
    update: { status: "ACTIVE" },
    create: {
      admissionNo: "MT-2026-003",
      userId: student3User.id,
      name: "Hamza Khan",
      fatherName: "Javed Iqbal",
      qualification: "Intermediate",
      domicile: "Swat",
      nicNo: "15602-5544332-1",
      gender: "Male",
      cellNo: "0346-1122334",
      guardianCellNo: "0345-9988776",
      address: "Makanbagh, Mingora Swat",
      durationType: "Normal",
      session: "10:00 AM - 10:30 AM",
      assignedTeacher: "Engr. Muhammad Sulaiman",
      status: "ACTIVE"
    }
  });

  // Student 4: Sana Rahman (MT-2026-004) - Multi-course: UI/UX Designing & MERN Stack under Sir Asad Ali
  const student4User = await prisma.user.upsert({
    where: { email: "sana@maxtech.pk" },
    update: {},
    create: {
      email: "sana@maxtech.pk",
      phone: "03478899001",
      passwordHash: passwordHashStudent,
      role: "STUDENT",
      name: "Sana Rahman"
    }
  });

  const student4 = await prisma.student.upsert({
    where: { admissionNo: "MT-2026-004" },
    update: { status: "ACTIVE" },
    create: {
      admissionNo: "MT-2026-004",
      userId: student4User.id,
      name: "Sana Rahman",
      fatherName: "Fazal Rahman",
      qualification: "BS Information Technology",
      domicile: "Swat",
      nicNo: "15602-3322110-2",
      gender: "Female",
      cellNo: "0347-8899001",
      guardianCellNo: "0345-6677889",
      address: "Haji Baba, Mingora Swat",
      durationType: "Normal",
      session: "11:00 AM - 11:30 AM",
      assignedTeacher: "Sir Asad Ali",
      status: "ACTIVE"
    }
  });

  // Student 5: Zubair Ahmed (MT-2026-005) - Enrolled in Flutter + Firebase under Sir Asad Ali
  const student5User = await prisma.user.upsert({
    where: { email: "zubair@maxtech.pk" },
    update: {},
    create: {
      email: "zubair@maxtech.pk",
      phone: "03495566778",
      passwordHash: passwordHashStudent,
      role: "STUDENT",
      name: "Zubair Ahmed"
    }
  });

  const student5 = await prisma.student.upsert({
    where: { admissionNo: "MT-2026-005" },
    update: { status: "ACTIVE" },
    create: {
      admissionNo: "MT-2026-005",
      userId: student5User.id,
      name: "Zubair Ahmed",
      fatherName: "Noor Ahmed",
      qualification: "Diploma in IT (DIT)",
      domicile: "Swat",
      nicNo: "15602-7788990-1",
      gender: "Male",
      cellNo: "0349-5566778",
      guardianCellNo: "0344-9988112",
      address: "Gulkada, Saidu Sharif Swat",
      durationType: "Normal",
      session: "02:00 PM - 02:30 PM",
      assignedTeacher: "Sir Asad Ali",
      status: "ACTIVE"
    }
  });

  // 6. Create Enrollments, Fee Plans & Attributed Payments

  // Student 1: Python 3 Enrollment (Teacher: Engr. Tariq Khan)
  const webDesignCourse = createdCourses.find(c => c.courseNo === 9);
  const mlCourse = createdCourses.find(c => c.courseNo === 3);
  const ehCourse = createdCourses.find(c => c.courseNo === 1);
  const uiuxCourse = createdCourses.find(c => c.courseNo === 8);
  const mernCourse = createdCourses.find(c => c.courseNo === 10);
  const flutterCourse = createdCourses.find(c => c.courseNo === 19);

  // Clear existing enrollments for clean seed
  await prisma.attendance.deleteMany();
  await prisma.classSession.deleteMany();
  await prisma.batchStudent.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.feeInstallment.deleteMany();
  await prisma.feePlan.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.certificate.deleteMany();

  // S1 Enrollment 1: Python 3
  const s1Enr1 = await prisma.enrollment.create({
    data: {
      studentId: student1.id,
      courseId: pythonCourse.id,
      status: "active",
      assignedTeacher: "Engr. Tariq Khan",
      timeSlot: "09:00 AM - 09:30 AM",
      enrolledAt: new Date("2026-11-01"),
      currentMonth: 1
    }
  });

  const s1Fp1 = await prisma.feePlan.create({
    data: {
      enrollmentId: s1Enr1.id,
      admissionFee: 1000,
      monthlyFee: 6000,
      totalCourseFee: 12000,
      finalTotal: 13000
    }
  });

  const s1Inst1 = await prisma.feeInstallment.create({
    data: {
      feePlanId: s1Fp1.id,
      title: "Admission Fee + Month 1",
      monthNumber: 1,
      amount: 7000,
      paidAmount: 7000,
      dueDate: new Date("2026-11-05"),
      status: "PAID"
    }
  });

  await prisma.payment.create({
    data: {
      receiptNo: "REC-2026-0001",
      studentId: student1.id,
      feeInstallmentId: s1Inst1.id,
      amount: 7000,
      paymentDate: new Date("2026-11-01"),
      paymentMethod: "CASH",
      teacherName: "Engr. Tariq Khan",
      receivedBy: "Admin",
      notes: "Admission Rs. 1,000 + Month 1 fee"
    }
  });

  await prisma.feeInstallment.create({
    data: {
      feePlanId: s1Fp1.id,
      title: "Month 2 Fee",
      monthNumber: 2,
      amount: 6000,
      paidAmount: 0,
      dueDate: new Date("2026-12-05"),
      status: "UNPAID"
    }
  });

  // S1 Enrollment 2: Web Designing (Multi-Course! Admission fee Rs. 0)
  if (webDesignCourse) {
    const s1Enr2 = await prisma.enrollment.create({
      data: {
        studentId: student1.id,
        courseId: webDesignCourse.id,
        status: "active",
        assignedTeacher: "Engr. Tariq Khan",
        timeSlot: "09:30 AM - 10:00 AM",
        enrolledAt: new Date("2026-11-10"),
        currentMonth: 1
      }
    });

    const s1Fp2 = await prisma.feePlan.create({
      data: {
        enrollmentId: s1Enr2.id,
        admissionFee: 0, // Rs. 0 because already charged once!
        monthlyFee: 9000,
        totalCourseFee: 9000,
        finalTotal: 9000
      }
    });

    const s1Inst2 = await prisma.feeInstallment.create({
      data: {
        feePlanId: s1Fp2.id,
        title: "Web Designing Course Fee",
        monthNumber: 1,
        amount: 9000,
        paidAmount: 9000,
        dueDate: new Date("2026-11-15"),
        status: "PAID"
      }
    });

    await prisma.payment.create({
      data: {
        receiptNo: "REC-2026-0002",
        studentId: student1.id,
        feeInstallmentId: s1Inst2.id,
        amount: 9000,
        paymentDate: new Date("2026-11-10"),
        paymentMethod: "CASH",
        teacherName: "Engr. Tariq Khan",
        receivedBy: "Admin",
        notes: "Second course enrollment fee (Admission fee waived)"
      }
    });
  }

  // Student 2: Completed Python 3 with Certificate, re-enrolled in Machine Learning
  const s2Enr1 = await prisma.enrollment.create({
    data: {
      studentId: student2.id,
      courseId: pythonCourse.id,
      status: "completed",
      assignedTeacher: "Engr. Tariq Khan",
      timeSlot: "09:00 AM - 09:30 AM",
      enrolledAt: new Date("2026-09-01"),
      completedAt: new Date("2026-11-20"),
      currentMonth: 2
    }
  });

  const s2Fp1 = await prisma.feePlan.create({
    data: {
      enrollmentId: s2Enr1.id,
      admissionFee: 1000,
      monthlyFee: 6000,
      totalCourseFee: 12000,
      finalTotal: 13000
    }
  });

  const s2Inst1 = await prisma.feeInstallment.create({
    data: {
      feePlanId: s2Fp1.id,
      title: "Admission + Full Course Fee",
      monthNumber: 1,
      amount: 13000,
      paidAmount: 13000,
      dueDate: new Date("2026-09-05"),
      status: "PAID"
    }
  });

  await prisma.payment.create({
    data: {
      receiptNo: "REC-2026-0003",
      studentId: student2.id,
      feeInstallmentId: s2Inst1.id,
      amount: 13000,
      paymentDate: new Date("2026-09-01"),
      paymentMethod: "BANK_TRANSFER",
      teacherName: "Engr. Tariq Khan",
      receivedBy: "Admin"
    }
  });

  // Certificate for Student 2
  await prisma.certificate.create({
    data: {
      certificateNo: "CERT-2026-0001",
      studentId: student2.id,
      courseId: pythonCourse.id,
      issueDate: new Date("2026-11-20"),
      grade: "A+ (92%)",
      remarks: "Awarded by Technical Board Mingora Swat",
      verificationCode: "MT-VERIFY-948172"
    }
  });

  // S2 Re-enrollment in Machine Learning (Admission fee Rs. 0)
  if (mlCourse) {
    const s2Enr2 = await prisma.enrollment.create({
      data: {
        studentId: student2.id,
        courseId: mlCourse.id,
        status: "active",
        assignedTeacher: "Engr. Muhammad Sulaiman",
        timeSlot: "11:30 AM - 12:00 PM",
        enrolledAt: new Date("2026-11-22"),
        currentMonth: 1
      }
    });

    const s2Fp2 = await prisma.feePlan.create({
      data: {
        enrollmentId: s2Enr2.id,
        admissionFee: 0,
        monthlyFee: 8000,
        totalCourseFee: 24000,
        finalTotal: 24000
      }
    });

    const s2Inst2 = await prisma.feeInstallment.create({
      data: {
        feePlanId: s2Fp2.id,
        title: "Machine Learning Month 1 Fee",
        monthNumber: 1,
        amount: 8000,
        paidAmount: 8000,
        dueDate: new Date("2026-11-25"),
        status: "PAID"
      }
    });

    await prisma.payment.create({
      data: {
        receiptNo: "REC-2026-0004",
        studentId: student2.id,
        feeInstallmentId: s2Inst2.id,
        amount: 8000,
        paymentDate: new Date("2026-11-22"),
        paymentMethod: "JAZZCASH",
        teacherName: "Engr. Muhammad Sulaiman",
        receivedBy: "Admin"
      }
    });
  }

  // Student 3: Hamza Khan in Ethical Hacking (Teacher: Engr. Muhammad Sulaiman)
  if (ehCourse) {
    const s3Enr = await prisma.enrollment.create({
      data: {
        studentId: student3.id,
        courseId: ehCourse.id,
        status: "active",
        assignedTeacher: "Engr. Muhammad Sulaiman",
        timeSlot: "10:00 AM - 10:30 AM",
        enrolledAt: new Date("2026-11-05"),
        currentMonth: 1
      }
    });

    const s3Fp = await prisma.feePlan.create({
      data: {
        enrollmentId: s3Enr.id,
        admissionFee: 1000,
        monthlyFee: 8000,
        totalCourseFee: 32000,
        finalTotal: 33000
      }
    });

    const s3Inst = await prisma.feeInstallment.create({
      data: {
        feePlanId: s3Fp.id,
        title: "Admission + Month 1",
        monthNumber: 1,
        amount: 9000,
        paidAmount: 9000,
        dueDate: new Date("2026-11-10"),
        status: "PAID"
      }
    });

    await prisma.payment.create({
      data: {
        receiptNo: "REC-2026-0005",
        studentId: student3.id,
        feeInstallmentId: s3Inst.id,
        amount: 9000,
        paymentDate: new Date("2026-11-05"),
        paymentMethod: "CASH",
        teacherName: "Engr. Muhammad Sulaiman",
        receivedBy: "Admin"
      }
    });
  }

  // Student 4: Sana Rahman in UI/UX & MERN (Teacher: Sir Asad Ali)
  if (uiuxCourse && mernCourse) {
    const s4Enr1 = await prisma.enrollment.create({
      data: {
        studentId: student4.id,
        courseId: uiuxCourse.id,
        status: "active",
        assignedTeacher: "Sir Asad Ali",
        timeSlot: "11:00 AM - 11:30 AM",
        enrolledAt: new Date("2026-11-08"),
        currentMonth: 1
      }
    });

    const s4Fp1 = await prisma.feePlan.create({
      data: {
        enrollmentId: s4Enr1.id,
        admissionFee: 1000,
        monthlyFee: 8000,
        totalCourseFee: 24000,
        finalTotal: 25000
      }
    });

    const s4Inst1 = await prisma.feeInstallment.create({
      data: {
        feePlanId: s4Fp1.id,
        title: "Admission + Month 1 Fee",
        monthNumber: 1,
        amount: 9000,
        paidAmount: 9000,
        dueDate: new Date("2026-11-12"),
        status: "PAID"
      }
    });

    await prisma.payment.create({
      data: {
        receiptNo: "REC-2026-0006",
        studentId: student4.id,
        feeInstallmentId: s4Inst1.id,
        amount: 9000,
        paymentDate: new Date("2026-11-08"),
        paymentMethod: "EASYPAISA",
        teacherName: "Sir Asad Ali",
        receivedBy: "Admin"
      }
    });
  }

  // Student 5: Zubair Ahmed in Flutter (Teacher: Sir Asad Ali)
  if (flutterCourse) {
    const s5Enr = await prisma.enrollment.create({
      data: {
        studentId: student5.id,
        courseId: flutterCourse.id,
        status: "active",
        assignedTeacher: "Sir Asad Ali",
        timeSlot: "02:00 PM - 02:30 PM",
        enrolledAt: new Date("2026-11-15"),
        currentMonth: 1
      }
    });

    const s5Fp = await prisma.feePlan.create({
      data: {
        enrollmentId: s5Enr.id,
        admissionFee: 1000,
        monthlyFee: 8000,
        totalCourseFee: 40000,
        finalTotal: 41000
      }
    });

    const s5Inst = await prisma.feeInstallment.create({
      data: {
        feePlanId: s5Fp.id,
        title: "Admission + Month 1",
        monthNumber: 1,
        amount: 9000,
        paidAmount: 5000, // Partial payment!
        dueDate: new Date("2026-11-20"),
        status: "PARTIAL"
      }
    });

    await prisma.payment.create({
      data: {
        receiptNo: "REC-2026-0007",
        studentId: student5.id,
        feeInstallmentId: s5Inst.id,
        amount: 5000,
        paymentDate: new Date("2026-11-15"),
        paymentMethod: "CASH",
        teacherName: "Sir Asad Ali",
        receivedBy: "Admin",
        notes: "Partial payment received. Rs. 4,000 remaining."
      }
    });
  }

  // 7. Seed Teacher Timetable Batches (NO room field!)
  const batchTariq1 = await prisma.batch.create({
    data: {
      name: "Python Morning Slot",
      courseId: pythonCourse.id,
      teacherName: "Engr. Tariq Khan",
      timeSlot: "09:00 AM - 09:30 AM",
      startTime: "09:00",
      endTime: "09:30",
      daysOfWeek: "Mon,Tue,Wed,Thu,Fri,Sat",
      maxStudents: 15,
      isActive: true
    }
  });

  await prisma.batchStudent.create({
    data: { batchId: batchTariq1.id, studentId: student1.id }
  });

  const batchTariq2 = await prisma.batch.create({
    data: {
      name: "Web Designing Slot",
      courseId: webDesignCourse.id,
      teacherName: "Engr. Tariq Khan",
      timeSlot: "09:30 AM - 10:00 AM",
      startTime: "09:30",
      endTime: "10:00",
      daysOfWeek: "Mon,Tue,Wed,Thu,Fri,Sat",
      maxStudents: 15,
      isActive: true
    }
  });

  await prisma.batchStudent.create({
    data: { batchId: batchTariq2.id, studentId: student1.id }
  });

  const batchSulaiman1 = await prisma.batch.create({
    data: {
      name: "Ethical Hacking Slot",
      courseId: ehCourse.id,
      teacherName: "Engr. Muhammad Sulaiman",
      timeSlot: "10:00 AM - 10:30 AM",
      startTime: "10:00",
      endTime: "10:30",
      daysOfWeek: "Mon,Tue,Wed,Thu,Fri,Sat",
      maxStudents: 12,
      isActive: true
    }
  });

  await prisma.batchStudent.create({
    data: { batchId: batchSulaiman1.id, studentId: student3.id }
  });

  const batchAsad1 = await prisma.batch.create({
    data: {
      name: "UI/UX & Frontend Slot",
      courseId: uiuxCourse.id,
      teacherName: "Sir Asad Ali",
      timeSlot: "11:00 AM - 11:30 AM",
      startTime: "11:00",
      endTime: "11:30",
      daysOfWeek: "Mon,Tue,Wed,Thu,Fri,Sat",
      maxStudents: 15,
      isActive: true
    }
  });

  await prisma.batchStudent.create({
    data: { batchId: batchAsad1.id, studentId: student4.id }
  });

  // Sample class sessions & attendance
  const session1 = await prisma.classSession.create({
    data: {
      batchId: batchTariq1.id,
      date: new Date("2026-11-25"),
      topic: "Python Loops and Syntax Lab",
      status: "COMPLETED"
    }
  });

  await prisma.attendance.create({
    data: {
      classSessionId: session1.id,
      studentId: student1.id,
      status: "PRESENT",
      notes: "Active lab participation"
    }
  });

  // 8. Announcements
  await prisma.announcement.create({
    data: {
      title: "Welcome to New Admission Session 2026 - 2027",
      content: "Admissions are officially open at Max Tech Computer Institute, Mingora Swat. All students are requested to ensure their monthly fee clearances before the 5th of each month.",
      targetRole: "ALL",
      authorId: adminUser.id
    }
  });

  console.log("Database seeded successfully with 3 teachers, 5 students, and multi-course records!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
