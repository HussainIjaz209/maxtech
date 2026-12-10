import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const data = await req.json();
    const {
      moduleId,
      title,
      description,
      orderIndex,
      monthNumber,
      isDemo,
      videoUrl,
      durationMins,
      pdfUrl,
      codeUrl,
      assignmentUrl
    } = data;

    if (!moduleId || !title?.trim()) {
      return NextResponse.json({ error: 'Module ID and lesson title are required' }, { status: 400 });
    }

    const countInModule = await prisma.lesson.count({ where: { moduleId } });

    const lesson = await prisma.lesson.create({
      data: {
        moduleId,
        title: title.trim(),
        description: description?.trim() || null,
        orderIndex: orderIndex ? Number(orderIndex) : countInModule + 1,
        monthNumber: monthNumber ? Number(monthNumber) : 1,
        isDemo: Boolean(isDemo),
        videoUrl: videoUrl?.trim() || null,
        durationMins: durationMins ? Number(durationMins) : 30,
        pdfUrl: pdfUrl?.trim() || null,
        codeUrl: codeUrl?.trim() || null,
        assignmentUrl: assignmentUrl?.trim() || null
      }
    });

    return NextResponse.json({ success: true, lesson });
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

    const data = await req.json();
    const {
      id,
      title,
      description,
      orderIndex,
      monthNumber,
      isDemo,
      videoUrl,
      durationMins,
      pdfUrl,
      codeUrl,
      assignmentUrl
    } = data;

    if (!id || !title?.trim()) {
      return NextResponse.json({ error: 'Lesson ID and title are required' }, { status: 400 });
    }

    const lesson = await prisma.lesson.update({
      where: { id },
      data: {
        title: title.trim(),
        description: description !== undefined ? (description?.trim() || null) : undefined,
        orderIndex: orderIndex !== undefined ? Number(orderIndex) : undefined,
        monthNumber: monthNumber !== undefined ? Number(monthNumber) : undefined,
        isDemo: isDemo !== undefined ? Boolean(isDemo) : undefined,
        videoUrl: videoUrl !== undefined ? (videoUrl?.trim() || null) : undefined,
        durationMins: durationMins ? Number(durationMins) : 30,
        pdfUrl: pdfUrl !== undefined ? (pdfUrl?.trim() || null) : undefined,
        codeUrl: codeUrl !== undefined ? (codeUrl?.trim() || null) : undefined,
        assignmentUrl: assignmentUrl !== undefined ? (assignmentUrl?.trim() || null) : undefined
      }
    });

    return NextResponse.json({ success: true, lesson });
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
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await prisma.lesson.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
