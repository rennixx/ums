import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seeding...');

  // Create admin user
  const adminEmail = 'admin@university.edu';
  const adminPassword = await bcrypt.hash('admin123', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: adminPassword,
      isActive: true,
      isVerified: true,
      profile: {
        create: {
          firstName: 'System',
          lastName: 'Administrator',
          phone: '+1-555-0100',
        },
      },
    },
  });

  // Create CS Department
  const csDepartment = await prisma.department.upsert({
    where: { code: 'CS' },
    update: {},
    create: {
      code: 'CS',
      name: 'Computer Science',
      description: 'Department of Computer Science and Engineering',
      isActive: true,
    },
  });

  // Create CS Program
  const csProgram = await prisma.program.upsert({
    where: { code: 'BS-CS' },
    update: {},
    create: {
      departmentId: csDepartment.id,
      code: 'BS-CS',
      name: 'Bachelor of Science in Computer Science',
      description: 'Undergraduate program in Computer Science',
      degreeType: 'BACHELOR',
      creditHours: 120,
      duration: 4,
      isActive: true,
    },
  });

  // Create faculty user
  const facultyEmail = 'faculty@university.edu';
  const facultyPassword = await bcrypt.hash('faculty123', 12);

  const facultyUser = await prisma.user.upsert({
    where: { email: facultyEmail },
    update: {},
    create: {
      email: facultyEmail,
      password: facultyPassword,
      profile: {
        create: {
          firstName: 'John',
          lastName: 'Professor',
        },
      },
    },
  });

  const faculty = await prisma.faculty.upsert({
    where: { userId: facultyUser.id },
    update: {},
    create: {
      userId: facultyUser.id,
      departmentId: csDepartment.id,
      facultyId: 'FAC001',
      hireDate: new Date('2020-08-15'),
      rank: 'PROFESSOR',
      officeNumber: 'CS-201',
    },
  });

  // Create student user
  const studentEmail = 'student@university.edu';
  const studentPassword = await bcrypt.hash('student123', 12);

  const studentUser = await prisma.user.upsert({
    where: { email: studentEmail },
    update: {},
    create: {
      email: studentEmail,
      password: studentPassword,
      profile: {
        create: {
          firstName: 'Jane',
          lastName: 'Student',
          dateOfBirth: new Date('2000-05-15'),
        },
      },
    },
  });

  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      departmentId: csDepartment.id,
      programId: csProgram.id,
      studentId: 'STU2024001',
      admissionDate: new Date('2024-08-26'),
    },
  });

  // Create current semester
  const currentSemester = await prisma.semester.upsert({
    where: { 
      type_year: {
        type: 'FALL',
        year: 2024,
      }
    },
    update: {},
    create: {
      name: 'Fall 2024',
      type: 'FALL',
      year: 2024,
      startDate: new Date('2024-08-26'),
      endDate: new Date('2024-12-20'),
      registrationStart: new Date('2024-08-01'),
      registrationEnd: new Date('2024-08-25'),
      dropDeadline: new Date('2024-09-15'),
      withdrawDeadline: new Date('2024-11-01'),
      isActive: true,
      isCurrent: true,
      isRegistrationOpen: true,
    },
  });

  // Create sample courses
  const cs101 = await prisma.course.upsert({
    where: { code: 'CS101' },
    update: {},
    create: {
      departmentId: csDepartment.id,
      code: 'CS101',
      name: 'Introduction to Computer Science',
      description: 'Fundamentals of programming and computer science concepts',
      creditHours: 3,
      level: 'UNDERGRADUATE',
      status: 'ACTIVE',
      approvalStatus: 'APPROVED',
      isActive: true,
    },
  });

  const cs201 = await prisma.course.upsert({
    where: { code: 'CS201' },
    update: {},
    create: {
      departmentId: csDepartment.id,
      code: 'CS201',
      name: 'Data Structures and Algorithms',
      description: 'Advanced programming concepts, data structures, and algorithms',
      creditHours: 4,
      level: 'UNDERGRADUATE',
      status: 'ACTIVE',
      approvalStatus: 'APPROVED',
      isActive: true,
    },
  });

  const cs301 = await prisma.course.upsert({
    where: { code: 'CS301' },
    update: {},
    create: {
      departmentId: csDepartment.id,
      code: 'CS301',
      name: 'Database Systems',
      description: 'Database design, SQL, and database management systems',
      creditHours: 3,
      level: 'UNDERGRADUATE',
      status: 'ACTIVE',
      approvalStatus: 'APPROVED',
      isActive: true,
    },
  });

  // Create course prerequisites
  await prisma.coursePrerequisite.upsert({
    where: {
      courseId_prerequisiteId: {
        courseId: cs201.id,
        prerequisiteId: cs101.id,
      },
    },
    update: {},
    create: {
      courseId: cs201.id,
      prerequisiteId: cs101.id,
    },
  });

  await prisma.coursePrerequisite.upsert({
    where: {
      courseId_prerequisiteId: {
        courseId: cs301.id,
        prerequisiteId: cs201.id,
      },
    },
    update: {},
    create: {
      courseId: cs301.id,
      prerequisiteId: cs201.id,
    },
  });

  // Create sections for current semester
  const cs101Section1 = await prisma.section.upsert({
    where: {
      courseId_semesterId_sectionCode: {
        courseId: cs101.id,
        semesterId: currentSemester.id,
        sectionCode: '001',
      },
    },
    update: {},
    create: {
      courseId: cs101.id,
      semesterId: currentSemester.id,
      facultyId: faculty.id,
      sectionCode: '001',
      capacity: 30,
      schedule: {
        days: ['MONDAY', 'WEDNESDAY', 'FRIDAY'],
        startTime: '09:00',
        endTime: '10:00',
      },
      room: 'CS-101',
      isActive: true,
    },
  });

  const cs101Section2 = await prisma.section.upsert({
    where: {
      courseId_semesterId_sectionCode: {
        courseId: cs101.id,
        semesterId: currentSemester.id,
        sectionCode: '002',
      },
    },
    update: {},
    create: {
      courseId: cs101.id,
      semesterId: currentSemester.id,
      facultyId: faculty.id,
      sectionCode: '002',
      capacity: 25,
      schedule: {
        days: ['TUESDAY', 'THURSDAY'],
        startTime: '11:00',
        endTime: '12:30',
      },
      room: 'CS-102',
      isActive: true,
    },
  });

  const cs201Section = await prisma.section.upsert({
    where: {
      courseId_semesterId_sectionCode: {
        courseId: cs201.id,
        semesterId: currentSemester.id,
        sectionCode: '001',
      },
    },
    update: {},
    create: {
      courseId: cs201.id,
      semesterId: currentSemester.id,
      facultyId: faculty.id,
      sectionCode: '001',
      capacity: 25,
      schedule: {
        days: ['MONDAY', 'WEDNESDAY', 'FRIDAY'],
        startTime: '10:00',
        endTime: '11:00',
      },
      room: 'CS-201',
      isActive: true,
    },
  });

  // Create enrollment deadlines
  await prisma.enrollmentDeadline.upsert({
    where: {
      semesterId_type: {
        semesterId: currentSemester.id,
        type: 'ENROLLMENT_OPEN',
      },
    },
    update: {},
    create: {
      semesterId: currentSemester.id,
      type: 'ENROLLMENT_OPEN',
      date: new Date('2024-08-01'),
      description: 'Registration opens for Fall 2024',
    },
  });

  await prisma.enrollmentDeadline.upsert({
    where: {
      semesterId_type: {
        semesterId: currentSemester.id,
        type: 'DROP_DEADLINE',
      },
    },
    update: {},
    create: {
      semesterId: currentSemester.id,
      type: 'DROP_DEADLINE',
      date: new Date('2024-09-15'),
      description: 'Last day to drop courses for Fall 2024',
    },
  });

  // Create enrollment cart for student
  const enrollmentCart = await prisma.enrollmentCart.upsert({
    where: { 
      studentId_semesterId: {
        studentId: student.id,
        semesterId: currentSemester.id,
      }
    },
    update: {},
    create: {
      studentId: student.id,
      semesterId: currentSemester.id,
      status: 'ACTIVE',
      totalCredits: 0,
    },
  });

  // Add items to cart
  await prisma.enrollmentCartItem.upsert({
    where: {
      cartId_sectionId: {
        cartId: enrollmentCart.id,
        sectionId: cs101Section1.id,
      },
    },
    update: {},
    create: {
      cartId: enrollmentCart.id,
      sectionId: cs101Section1.id,
      priority: 1,
    },
  });

  await prisma.enrollmentCartItem.upsert({
    where: {
      cartId_sectionId: {
        cartId: enrollmentCart.id,
        sectionId: cs201Section.id,
      },
    },
    update: {},
    create: {
      cartId: enrollmentCart.id,
      sectionId: cs201Section.id,
      priority: 2,
    },
  });

  // Create actual enrollment
  await prisma.enrollment.upsert({
    where: {
      studentId_sectionId: {
        studentId: student.id,
        sectionId: cs101Section1.id,
      },
    },
    update: {},
    create: {
      studentId: student.id,
      sectionId: cs101Section1.id,
      status: 'ENROLLED',
      enrolledAt: new Date(),
    },
  });

  // Create a waitlist entry
  await prisma.waitlist.upsert({
    where: {
      studentId_sectionId: {
        studentId: student.id,
        sectionId: cs101Section2.id,
      },
    },
    update: {},
    create: {
      studentId: student.id,
      sectionId: cs101Section2.id,
      priority: 1,
      position: 1,
      joinedAt: new Date(),
      status: 'ACTIVE',
    },
  });

  // Create additional test students
  const additionalStudents = [
    {
      email: 'john.doe@university.edu',
      firstName: 'John',
      lastName: 'Doe',
      studentId: 'STU2024002',
    },
    {
      email: 'jane.smith@university.edu',
      firstName: 'Jane',
      lastName: 'Smith',
      studentId: 'STU2024003',
    },
  ];

  for (const studentData of additionalStudents) {
    const password = await bcrypt.hash('student123', 12);
    
    const user = await prisma.user.upsert({
      where: { email: studentData.email },
      update: {},
      create: {
        email: studentData.email,
        password,
        profile: {
          create: {
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            dateOfBirth: new Date('2000-01-01'),
          },
        },
      },
    });

    await prisma.student.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        departmentId: csDepartment.id,
        programId: csProgram.id,
        studentId: studentData.studentId,
        admissionDate: new Date('2024-08-26'),
      },
    });
  }

  console.log('✅ Database seeding completed successfully!');
  console.log('👤 Admin user created: admin@university.edu / admin123');
  console.log('👨‍🏫 Faculty user created: faculty@university.edu / faculty123');
  console.log('👩‍🎓 Student user created: student@university.edu / student123');
  console.log('📚 Sample courses and sections created');
  console.log('🗓️ Current semester: Fall 2024');
  console.log('📝 Enrollment cart and sample enrollments created');
  console.log('👥 Additional test students created');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });