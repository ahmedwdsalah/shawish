import { useDb, useSession } from '@/data/store';
import type { Session } from '@/domain/types';

export function findAccountByEmail(email: string) {
  const value = email.trim().toLowerCase();
  return useDb.getState().db.users.find((user) => user.email.toLowerCase() === value);
}

export function buildSession(userId: string, isDemo = false): Session | null {
  const db = useDb.getState().db;
  const user = db.users.find((entry) => entry.id === userId);
  if (!user) return null;
  const student = db.students.find((entry) => entry.userId === userId);
  const staff = db.staff.find((entry) => entry.userId === userId);
  return {
    userId: user.id,
    role: user.role,
    studentId: student?.id,
    staffId: staff?.id,
    isDemo,
    signedInAt: new Date().toISOString(),
  };
}

export function signInWithDemo(userId: string) {
  const session = buildSession(userId, true);
  if (session) {
    useSession.getState().setSession(session);
    useSession.getState().setOnboarded(Boolean(session.studentId));
  }
  return session;
}

export function signInWithEmail(email: string, password: string): { ok: boolean; reason?: 'invalid' } {
  if (!email.trim() || password.length < 8) return { ok: false, reason: 'invalid' };
  const account = findAccountByEmail(email);
  if (!account) return { ok: false, reason: 'invalid' };
  const session = buildSession(account.id);
  if (!session) return { ok: false, reason: 'invalid' };
  const student = useDb.getState().db.students.find((entry) => entry.id === session.studentId);
  useSession.getState().setSession(session);
  useSession.getState().setOnboarded(student ? student.completion >= 60 : true);
  return { ok: true };
}

export function signUpStudent(input: { firstName: string; lastName: string; email: string; phone: string }) {
  const studentId = useDb.getState().createStudentAccount(input);
  const student = useDb.getState().db.students.find((entry) => entry.id === studentId);
  if (!student) return null;
  const session = buildSession(student.userId);
  if (session) {
    useSession.getState().setSession(session);
    useSession.getState().setOnboarded(false);
  }
  return session;
}

export function signOutUser() {
  useSession.getState().signOut();
  useSession.getState().setOnboarded(false);
}
