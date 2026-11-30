import { useQuery } from '@tanstack/react-query';

import { repository, type ApplicationFilters } from '@/data/repository';
import { useCurrentUser, useSession } from '@/data/store';
import type { Program, Student } from '@/domain/types';

export const qk = {
  universities: ['universities'] as const,
  university: (id: string) => ['university', id] as const,
  programs: (key: string) => ['programs', key] as const,
  savedUniversities: (studentId: string) => ['saved-universities', studentId] as const,
  studentHome: (studentId: string) => ['student-home', studentId] as const,
  applications: (key: string) => ['applications', key] as const,
  application: (id: string) => ['application', id] as const,
  documents: (studentId: string) => ['documents', studentId] as const,
  document: (id: string) => ['document', id] as const,
  threads: (accountId: string) => ['threads', accountId] as const,
  thread: (id: string) => ['thread', id] as const,
  tasks: (accountId: string) => ['tasks', accountId] as const,
  notifications: (accountId: string) => ['notifications', accountId] as const,
  appointments: (accountId: string) => ['appointments', accountId] as const,
  students: (key: string) => ['students', key] as const,
  student: (id: string) => ['student', id] as const,
  staffHome: (userId: string) => ['staff-home', userId] as const,
  adminHome: ['admin-home'] as const,
  staffDirectory: (key: string) => ['staff-directory', key] as const,
  staffMember: (id: string) => ['staff-member', id] as const,
  audit: (limit: number) => ['audit', limit] as const,
  config: ['config'] as const,
  agency: ['agency'] as const,
};

export function useUniversities() {
  return useQuery({ queryKey: qk.universities, queryFn: () => repository.getUniversities(), staleTime: 120_000 });
}

export function useUniversity(id?: string) {
  return useQuery({
    queryKey: qk.university(id ?? 'none'),
    queryFn: () => repository.getUniversity(id!),
    enabled: Boolean(id),
  });
}

export function usePrograms(filter: { universityId?: string; degree?: Program['degree']; universityIds?: string[] } = {}) {
  const key = JSON.stringify(filter);
  return useQuery({
    queryKey: qk.programs(key),
    queryFn: () => repository.getPrograms(filter),
    staleTime: 120_000,
  });
}

export function useSavedUniversities() {
  const studentId = useSession((s) => s.session?.studentId);
  return useQuery({
    queryKey: qk.savedUniversities(studentId ?? 'none'),
    queryFn: () => repository.getSavedUniversities(studentId!),
    enabled: Boolean(studentId),
  });
}

export function useStudentHome() {
  const studentId = useSession((s) => s.session?.studentId);
  return useQuery({
    queryKey: qk.studentHome(studentId ?? 'none'),
    queryFn: () => repository.getStudentHome(studentId!),
    enabled: Boolean(studentId),
  });
}

export function useApplications(filter: ApplicationFilters = {}) {
  const key = JSON.stringify(filter);
  return useQuery({
    queryKey: qk.applications(key),
    queryFn: () => repository.getApplications(filter),
  });
}

export function useApplication(id?: string) {
  return useQuery({
    queryKey: qk.application(id ?? 'none'),
    queryFn: () => repository.getApplication(id!),
    enabled: Boolean(id),
  });
}

export function useStudentDocuments(studentId?: string) {
  return useQuery({
    queryKey: qk.documents(studentId ?? 'none'),
    queryFn: () => repository.getStudentDocuments(studentId!),
    enabled: Boolean(studentId),
  });
}

export function useDocument(id?: string) {
  return useQuery({
    queryKey: qk.document(id ?? 'none'),
    queryFn: () => repository.getDocument(id!),
    enabled: Boolean(id),
  });
}

export function useThreads() {
  const session = useSession((s) => s.session);
  const accountId = session?.userId ?? 'none';
  const role = session?.role ?? 'student';
  return useQuery({
    queryKey: qk.threads(accountId),
    queryFn: () => repository.getThreads(accountId, role),
    enabled: Boolean(session),
  });
}

export function useThread(id?: string) {
  const accountId = useSession((s) => s.session?.userId) ?? 'none';
  return useQuery({
    queryKey: qk.thread(id ?? 'none'),
    queryFn: () => repository.getThread(id!, accountId),
    enabled: Boolean(id),
  });
}

export function useTasks() {
  const accountId = useSession((s) => s.session?.userId) ?? 'none';
  return useQuery({ queryKey: qk.tasks(accountId), queryFn: () => repository.getTasks(accountId) });
}

export function useNotifications() {
  const accountId = useSession((s) => s.session?.userId) ?? 'none';
  return useQuery({
    queryKey: qk.notifications(accountId),
    queryFn: () => repository.getNotifications(accountId),
  });
}

export function useAppointments() {
  const session = useSession((s) => s.session);
  const accountId = session?.userId ?? 'none';
  return useQuery({
    queryKey: qk.appointments(accountId),
    queryFn: () => repository.getAppointments(accountId, session?.role ?? 'student'),
    enabled: Boolean(session),
  });
}

export function useStudents(filter: { staffId?: string; search?: string; stage?: Student['stage'] } = {}) {
  const key = JSON.stringify(filter);
  return useQuery({ queryKey: qk.students(key), queryFn: () => repository.getStudents(filter) });
}

export function useStudentDetail(id?: string) {
  return useQuery({
    queryKey: qk.student(id ?? 'none'),
    queryFn: () => repository.getStudentDetail(id!),
    enabled: Boolean(id),
  });
}

export function useStaffHome() {
  const userId = useSession((s) => s.session?.userId);
  return useQuery({
    queryKey: qk.staffHome(userId ?? 'none'),
    queryFn: () => repository.getStaffHome(userId!),
    enabled: Boolean(userId),
  });
}

export function useAdminHome() {
  const role = useSession((s) => s.session?.role);
  return useQuery({
    queryKey: qk.adminHome,
    queryFn: () => repository.getAdminHome(),
    enabled: role === 'admin',
  });
}

export function useStaffDirectory(search = '') {
  return useQuery({
    queryKey: qk.staffDirectory(search),
    queryFn: () => repository.getStaffDirectory({ search }),
  });
}

export function useStaffMember(id?: string) {
  return useQuery({
    queryKey: qk.staffMember(id ?? 'none'),
    queryFn: () => repository.getStaffMember(id!),
    enabled: Boolean(id),
  });
}

export function useAudit(limit = 40) {
  return useQuery({ queryKey: qk.audit(limit), queryFn: () => repository.getAudit(limit) });
}

export function useConfig() {
  return useQuery({ queryKey: qk.config, queryFn: () => repository.getConfig(), staleTime: 60_000 });
}

export function useAgency() {
  return useQuery({ queryKey: qk.agency, queryFn: () => repository.getAgency(), staleTime: 300_000 });
}

export function useAccountDeck() {
  const user = useCurrentUser();
  return useQuery({
    queryKey: ['account-deck', user?.id ?? 'none'],
    queryFn: async () => {
      const notifications = await repository.getNotifications(user!.id);
      const tasks = await repository.getTasks(user!.id);
      return { notifications, tasks };
    },
    enabled: Boolean(user),
  });
}
