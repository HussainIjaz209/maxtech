import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, hashPassword } from '@/lib/auth';

export async function GET() {
  try {
    const teachers = await prisma.user.findMany({
      where: { role: 'TEACHER' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json({ teachers });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (session?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { name, email, phone, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email.trim() },
          ...(phone?.trim() ? [{ phone: phone.trim() }] : [])
        ]
      }
    });

    if (existing) {
      return NextResponse.json({ error: 'A user with this email or phone already exists' }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);

    const teacher = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        phone: phone ? phone.trim() : null,
        passwordHash,
        role: 'TEACHER',
        isActive: true
      }
    });

    await prisma.auditLog.create({
      data: {
        action: 'TEACHER_CREATED',
        details: `Created teacher account for ${teacher.name} (${teacher.email})`,
        adminId: session.userId
      }
    });

    return NextResponse.json({ success: true, teacher });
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

    const { id, name, email, phone, password, isActive } = await req.json();

    const dataToUpdate: any = {};
    if (name) dataToUpdate.name = name.trim();
    if (email) dataToUpdate.email = email.trim();
    if (phone !== undefined) dataToUpdate.phone = phone ? phone.trim() : null;
    if (isActive !== undefined) dataToUpdate.isActive = Boolean(isActive);
    if (password) dataToUpdate.passwordHash = await hashPassword(password);

    const teacher = await prisma.user.update({
      where: { id },
      data: dataToUpdate
    });

    return NextResponse.json({ success: true, teacher });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
