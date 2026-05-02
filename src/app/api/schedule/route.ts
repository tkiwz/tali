import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const blocks = await db.scheduleBlock.findMany({
      orderBy: [{ day: 'asc' }, { startTime: 'asc' }],
    });
    return NextResponse.json({ blocks });
  } catch (error) {
    console.error('Schedule GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentId, courseId, title, day, startTime, endTime, room, color } = body;

    if (!title || !day || !startTime || !endTime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const block = await db.scheduleBlock.create({
      data: {
        studentId: studentId || '1',
        courseId,
        title,
        day,
        startTime,
        endTime,
        room: room || null,
        color: color || '#6366F1',
      },
    });

    return NextResponse.json({ block }, { status: 201 });
  } catch (error) {
    console.error('Schedule POST error:', error);
    return NextResponse.json({ error: 'Failed to create schedule block' }, { status: 500 });
  }
}
