import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const student = await db.student.findUnique({
      where: { email: 'turki@university.edu.om' },
      include: {
        enrollments: {
          include: { course: true },
          orderBy: { enrolledAt: 'desc' },
        },
      },
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    return NextResponse.json({
      student: {
        id: student.id,
        name: student.name,
        nameAr: student.nameAr,
        email: student.email,
        studentId: student.studentId,
        university: student.university,
        major: student.major,
        gpa: student.gpa,
        totalCredits: student.totalCredits,
        earnedCredits: student.earnedCredits,
        attendance: student.attendance,
      },
      enrollments: student.enrollments.map((e) => ({
        id: e.id,
        grade: e.grade,
        attendance: e.attendance,
        status: e.status,
        course: {
          id: e.course.id,
          code: e.course.code,
          name: e.course.name,
          nameAr: e.course.nameAr,
          credits: e.course.credits,
          instructor: e.course.instructor,
          color: e.course.color,
        },
      })),
    });
  } catch (error) {
    console.error('Student API error:', error);
    return NextResponse.json({ error: 'Failed to fetch student data' }, { status: 500 });
  }
}
