import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { courseId, title, monthNumber, description } = await req.json();
    if (!courseId || !title?.trim()) {
      return NextResponse.json({ error: 'Course ID and module title are required' }, { status: 400 });
    }

    const count = await prisma.module.count({ where: { courseId } });
    const moduleItem = await prisma.module.create({
      data: {
        courseId,
        title: title.trim(),
        orderIndex: count + 1,
        monthNumber: Number(monthNumber) || 1,
        description: description?.trim() || null
      }
    });

    return NextResponse.json({ success: true, module: moduleItem });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id, title, monthNumber, orderIndex, description } = await req.json();
    if (!id || !title?.trim()) {
      return NextResponse.json({ error: 'Module ID and title are required' }, { status: 400 });
    }

    const moduleItem = await prisma.module.update({
      where: { id },
      data: {
        title: title.trim(),
        monthNumber: monthNumber !== undefined ? Number(monthNumber) : undefined,
        orderIndex: orderIndex !== undefined ? Number(orderIndex) : undefined,
        description: description !== undefined ? (description?.trim() || null) : undefined
      }
    });

    return NextResponse.json({ success: true, module: moduleItem });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Module ID is required' }, { status: 400 });
    }

    await prisma.module.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
