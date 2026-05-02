import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const blocks = await db.scheduleBlock.findMany({
      where: { studentId: { not: undefined } },
      orderBy: [{ day: 'asc' }, { startTime: 'asc' }],
      take: 50,
    });

    return NextResponse.json({ blocks });
  } catch (error) {
    console.error('Schedule API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, courseId, title, day, startTime, endTime, room, color } = body;

    const student = await db.student.findFirst();
    if (!student) {
      return NextResponse.json({ error: 'No student found' }, { status: 404 });
    }

    const block = await db.scheduleBlock.create({
      data: {
        studentId: student.id,
        courseId: courseId || null,
        title,
        day,
        startTime,
        endTime,
        room: room || null,
        color: color || '#6366F1',
      },
    });

    return NextResponse.json({ block });
  } catch (error) {
    console.error('Schedule POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
