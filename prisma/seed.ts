import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create demo student - Turki albalushi
  const student = await prisma.student.upsert({
    where: { email: 'turki@university.edu.om' },
    update: {},
    create: {
      name: 'Turki albalushi',
      nameAr: 'تركي البلوشي',
      email: 'turki@university.edu.om',
      studentId: 'STU-2024-0847',
      university: 'University of Technology and Applied Sciences',
      major: 'Computer Science',
      gpa: 3.42,
      totalCredits: 132,
      earnedCredits: 96,
      attendance: 87.5,
      locale: 'en',
      privacyConsent: true,
    },
  })

  // Create courses
  const courses = await Promise.all([
    prisma.course.upsert({
      where: { id: 'c1' },
      update: {},
      create: {
        id: 'c1', code: 'CS301', name: 'Artificial Intelligence', nameAr: 'الذكاء الاصطناعي',
        credits: 3, instructor: 'Dr. Ahmed Al-Rawahi', scheduleDay: 'Sunday,Tuesday',
        scheduleTime: '08:00-09:30', room: 'B2-104', color: '#6366F1',
      },
    }),
    prisma.course.upsert({
      where: { id: 'c2' },
      update: {},
      create: {
        id: 'c2', code: 'CS302', name: 'Database Systems', nameAr: 'أنظمة قواعد البيانات',
        credits: 3, instructor: 'Dr. Fatma Al-Habsi', scheduleDay: 'Monday,Wednesday',
        scheduleTime: '10:00-11:30', room: 'A1-203', color: '#10B981',
      },
    }),
    prisma.course.upsert({
      where: { id: 'c3' },
      update: {},
      create: {
        id: 'c3', code: 'CS305', name: 'Software Engineering', nameAr: 'هندسة البرمجيات',
        credits: 3, instructor: 'Dr. Mohammed Al-Balushi', scheduleDay: 'Sunday,Tuesday',
        scheduleTime: '10:00-11:30', room: 'C3-301', color: '#F59E0B',
      },
    }),
    prisma.course.upsert({
      where: { id: 'c4' },
      update: {},
      create: {
        id: 'c4', code: 'MTH201', name: 'Linear Algebra', nameAr: 'الجبر الخطي',
        credits: 3, instructor: 'Dr. Sara Al-Kindi', scheduleDay: 'Monday,Wednesday',
        scheduleTime: '08:00-09:30', room: 'B1-102', color: '#EC4899',
      },
    }),
    prisma.course.upsert({
      where: { id: 'c5' },
      update: {},
      create: {
        id: 'c5', code: 'CS400', name: 'Capstone Project', nameAr: 'مشروع التخرج',
        credits: 6, instructor: 'Dr. Khalid Al-Siyabi', scheduleDay: 'Thursday',
        scheduleTime: '09:00-12:00', room: 'Lab-4', color: '#8B5CF6',
      },
    }),
    prisma.course.upsert({
      where: { id: 'c6' },
      update: {},
      create: {
        id: 'c6', code: 'CS303', name: 'Computer Networks', nameAr: 'شبكات الحاسوب',
        credits: 3, instructor: 'Dr. Layla Al-Ghafri', scheduleDay: 'Sunday,Tuesday',
        scheduleTime: '13:00-14:30', room: 'A2-105', color: '#06B6D4',
      },
    }),
  ])

  // Create enrollments with simulated data
  const enrollmentData = [
    { courseId: 'c1', grade: 88, attendance: 92.0, status: 'active' },
    { courseId: 'c2', grade: 91, attendance: 96.0, status: 'active' },
    { courseId: 'c3', grade: 75, attendance: 78.0, status: 'warning' },
    { courseId: 'c4', grade: 65, attendance: 70.0, status: 'at-risk' },
    { courseId: 'c5', grade: null, attendance: 95.0, status: 'active' },
    { courseId: 'c6', grade: 82, attendance: 85.0, status: 'active' },
  ]

  for (const data of enrollmentData) {
    await prisma.enrollment.upsert({
      where: { id: `enr-${data.courseId}` },
      update: {},
      create: {
        id: `enr-${data.courseId}`,
        studentId: student.id,
        courseId: data.courseId,
        grade: data.grade,
        attendance: data.attendance,
        status: data.status,
      },
    })
  }

  // Create sample chat messages
  for (const msg of [
    { id: 'msg1', role: 'user', content: 'Can you help me understand the backpropagation algorithm?' },
    { id: 'msg2', role: 'assistant', content: '## Backpropagation Algorithm\n\nBackpropagation is the cornerstone of training neural networks. Here is a structured explanation:\n\n### The Core Concept\nBackpropagation computes the **gradient of the loss function** with respect to each weight by the **chain rule**, computing the gradient one layer at a time.\n\n### Steps:\n1. **Forward Pass** - Input data flows through the network, producing an output\n2. **Loss Calculation** - Compare the output with the expected result\n3. **Backward Pass** - Compute gradients from the output layer back to the input layer\n4. **Weight Update** - Adjust weights using gradient descent\n\n### Key Formula:\nFor a node in layer l, the error is propagated backward through the network using the derivative of the activation function.\n\n> **Tip:** Understanding the chain rule from calculus is essential for grasping backpropagation intuitively.' },
  ]) {
    await prisma.chatMessage.upsert({
      where: { id: msg.id },
      update: {},
      create: { ...msg, studentId: student.id },
    })
  }

  // Create sample schedule blocks
  const scheduleBlocks = [
    { id: 'sb1', courseId: 'c1', title: 'AI Lecture', day: 'Sunday', startTime: '08:00', endTime: '09:30', room: 'B2-104', color: '#6366F1' },
    { id: 'sb2', courseId: 'c3', title: 'Software Eng.', day: 'Sunday', startTime: '10:00', endTime: '11:30', room: 'C3-301', color: '#F59E0B' },
    { id: 'sb3', courseId: 'c6', title: 'Networks', day: 'Sunday', startTime: '13:00', endTime: '14:30', room: 'A2-105', color: '#06B6D4' },
    { id: 'sb4', courseId: 'c4', title: 'Linear Algebra', day: 'Monday', startTime: '08:00', endTime: '09:30', room: 'B1-102', color: '#EC4899' },
    { id: 'sb5', courseId: 'c2', title: 'Database', day: 'Monday', startTime: '10:00', endTime: '11:30', room: 'A1-203', color: '#10B981' },
    { id: 'sb6', courseId: 'c1', title: 'AI Lecture', day: 'Tuesday', startTime: '08:00', endTime: '09:30', room: 'B2-104', color: '#6366F1' },
    { id: 'sb7', courseId: 'c3', title: 'Software Eng.', day: 'Tuesday', startTime: '10:00', endTime: '11:30', room: 'C3-301', color: '#F59E0B' },
    { id: 'sb8', courseId: 'c6', title: 'Networks', day: 'Tuesday', startTime: '13:00', endTime: '14:30', room: 'A2-105', color: '#06B6D4' },
    { id: 'sb9', courseId: 'c4', title: 'Linear Algebra', day: 'Wednesday', startTime: '08:00', endTime: '09:30', room: 'B1-102', color: '#EC4899' },
    { id: 'sb10', courseId: 'c2', title: 'Database', day: 'Wednesday', startTime: '10:00', endTime: '11:30', room: 'A1-203', color: '#10B981' },
    { id: 'sb11', courseId: 'c5', title: 'Capstone', day: 'Thursday', startTime: '09:00', endTime: '12:00', room: 'Lab-4', color: '#8B5CF6' },
  ]

  for (const block of scheduleBlocks) {
    await prisma.scheduleBlock.upsert({
      where: { id: block.id },
      update: {},
      create: { ...block, studentId: student.id },
    })
  }

  console.log('Seed data created successfully!')
  console.log(`Student: ${student.name} (${student.studentId})`)
  console.log(`Courses: ${courses.length}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
