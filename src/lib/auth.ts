import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import prisma from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'maxtech-secret-key-mingora-swat-2026-secure';

export interface TokenPayload {
  userId: string;
  email?: string | null;
  phone?: string | null;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  name: string;
  studentId?: string;
  admissionNo?: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (err) {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getSession(): Promise<TokenPayload | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('maxtech_token')?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  
  return prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      student: {
        include: {
          enrollments: {
            include: {
              course: true,
              feePlan: {
                include: {
                  installments: true
                }
              }
            }
          }
        }
      }
    }
  });
}
