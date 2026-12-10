import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const ALL_INSTITUTE_SLOTS = [
  { label: '09:00 AM - 09:30 AM', start: '09:00', end: '09:30' },
  { label: '09:30 AM - 10:00 AM', start: '09:30', end: '10:00' },
  { label: '10:00 AM - 10:30 AM', start: '10:00', end: '10:30' },
  { label: '10:30 AM - 11:00 AM', start: '10:30', end: '11:00' },
  { label: '11:00 AM - 11:30 AM', start: '11:00', end: '11:30' },
  { label: '11:30 AM - 12:00 PM', start: '11:30', end: '12:00' },
  { label: '12:00 PM - 12:30 PM', start: '12:00', end: '12:30' },
  { label: '12:30 PM - 01:00 PM', start: '12:30', end: '13:00' },
  // 01:00 PM - 01:30 PM Lunch / Prayer Break
  { label: '01:30 PM - 02:00 PM', start: '13:30', end: '14:00' },
  { label: '02:00 PM - 02:30 PM', start: '14:00', end: '14:30' },
  { label: '02:30 PM - 03:00 PM', start: '14:30', end: '15:00' },
  { label: '03:00 PM - 03:30 PM', start: '15:00', end: '15:30' },
  { label: '03:30 PM - 04:00 PM', start: '15:30', end: '16:00' },
  { label: '04:00 PM - 04:30 PM', start: '16:00', end: '16:30' },
  { label: '04:30 PM - 05:00 PM', start: '16:30', end: '17:00' },
  { label: '05:00 PM - 05:30 PM', start: '17:00', end: '17:30' },
  { label: '05:30 PM - 06:00 PM', start: '17:30', end: '18:00' }
];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const teacherName = searchParams.get('teacherName');

    if (!teacherName) {
      return NextResponse.json({ slots: ALL_INSTITUTE_SLOTS });
    }

    // Find active batches for this teacher
    const batches = await prisma.batch.findMany({
      where: {
        teacherName: teacherName,
        isActive: true
      },
      include: {
        course: { select: { name: true } }
      }
    });

    // Also check student enrollments assigned to this teacher with active timeSlot
    const activeEnrollments = await prisma.enrollment.findMany({
      where: {
        assignedTeacher: teacherName,
        status: 'active'
      },
      include: {
        course: { select: { name: true } },
        student: { select: { name: true, admissionNo: true } }
      }
    });

    const occupiedSlotsMap = new Map<string, string>();
    for (const b of batches) {
      occupiedSlotsMap.set(b.startTime, `Batch: ${b.name} (${b.course.name})`);
    }
    for (const e of activeEnrollments) {
      if (e.timeSlot) {
        // Find matching start time
        const slot = ALL_INSTITUTE_SLOTS.find(s => s.label === e.timeSlot || s.start === e.timeSlot);
        if (slot) {
          occupiedSlotsMap.set(slot.start, `${e.student.name} (${e.course.name})`);
        }
      }
    }

    const evaluatedSlots = ALL_INSTITUTE_SLOTS.map(slot => {
      const isOccupied = occupiedSlotsMap.has(slot.start);
      return {
        ...slot,
        isFree: !isOccupied,
        occupiedBy: occupiedSlotsMap.get(slot.start) || null
      };
    });

    const freeSlots = evaluatedSlots.filter(s => s.isFree);

    return NextResponse.json({
      allSlots: evaluatedSlots,
      freeSlots
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
