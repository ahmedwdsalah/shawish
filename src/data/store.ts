import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';

import type {
  AgencySettings,
  Application,
  ApplicationStatusKey,
  AppNotification,
  Appointment,
  DbShape,
  DocumentRecord,
  DocumentStatus,
  InternalNote,
  LocaleCode,
  Message,
  PermissionKey,
  Requirement,
  Role,
  Session,
  StaffMember,
  Student,
  Task,
  TimelineEvent,
  University,
  WorkflowStatus,
} from '@/domain/types';
import { createSeedDb } from '@/data/seed';

const memory = new Map<string, string>();

const storage = (() => {
  try {
    const mmkv = createMMKV({ id: 'shawish' });
    return {
      getItem: (key: string) => mmkv.getString(key) ?? null,
      setItem: (key: string, value: string) => mmkv.set(key, value),
      removeItem: (key: string) => {
        mmkv.remove(key);
      },
    };
  } catch {
    return {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    };
  }
})();

const nowIso = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

interface DbStore {
  db: DbShape;
  resetDemo: () => void;
  setApplicationStatus: (input: {
    applicationId: string;
    status: ApplicationStatusKey;
    actorId: string;
    actorRole: Role;
    note?: string;
  }) => void;
  updateApplication: (applicationId: string, patch: Partial<Application>) => void;
  addApplication: (application: Application, actorId: string) => void;
  addNote: (input: Omit<InternalNote, 'id' | 'createdAt'>) => void;
  setDocumentStatus: (input: {
    documentId: string;
    status: DocumentStatus;
    reviewerId?: string;
    note?: string;
  }) => void;
  addDocument: (document: DocumentRecord) => void;
  replaceDocument: (input: { documentId: string; fileName: string; fileType: string; sizeBytes: number; localUri?: string }) => void;
  toggleTask: (taskId: string, actorId: string) => void;
  createTask: (task: Task) => void;
  sendMessage: (message: Message, threadId: string) => void;
  markThreadRead: (threadId: string, accountId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (accountId: string) => void;
  updateStudent: (studentId: string, patch: Partial<Student>) => void;
  assignStudent: (studentId: string, staffId: string | undefined, actorId: string) => void;
  toggleSavedUniversity: (studentId: string, universityId: string) => void;
  updateAgency: (patch: Partial<AgencySettings>) => void;
  updateStatusConfig: (key: ApplicationStatusKey, patch: Partial<WorkflowStatus>) => void;
  updateRequirement: (id: string, patch: Partial<Requirement>) => void;
  addUniversity: (university: University) => void;
  updateUniversity: (id: string, patch: Partial<University>) => void;
  updateRolePermissions: (role: 'admin' | 'staff', permissions: PermissionKey[]) => void;
  requestAppointment: (appointment: Appointment) => void;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  updateStaffCapacity: (staffId: string, capacity: number) => void;
  createStudentAccount: (input: { firstName: string; lastName: string; email: string; phone: string }) => string;
}

const logAudit = (
  db: DbShape,
  actorId: string,
  action: string,
  entity: DbShape['audit'][number]['entity'],
  entityId: string,
  detail?: string,
) => {
  const user = db.users.find((u) => u.id === actorId);
  db.audit = [
    {
      id: uid('aud'),
      at: nowIso(),
      actorId,
      actorName: user ? `${user.firstName} ${user.lastName}` : 'System',
      action,
      entity,
      entityId,
      detail,
    },
    ...db.audit,
  ];
};

export const useDb = create<DbStore>()(
  persist(
    (set, get) => ({
      db: createSeedDb(),
      resetDemo: () => set({ db: createSeedDb() }),
      setApplicationStatus: ({ applicationId, status, actorId, actorRole, note }) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const application = db.applications.find((a) => a.id === applicationId);
          if (!application) return state;
          const previous = application.status;
          application.status = status;
          application.updatedAt = nowIso();
          if (status === 'submitted' && !application.submittedAt) application.submittedAt = nowIso();
          if ((status === 'offer' || status === 'accepted' || status === 'rejected') && !application.decisionAt) {
            application.decisionAt = nowIso();
          }
          logAudit(db, actorId, 'Changed application status', 'application', applicationId, `${previous} → ${status}`);
          const student = db.students.find((s) => s.id === application.studentId);
          if (student) {
            db.notifications = [
              {
                id: uid('ntf'),
                accountId: student.userId,
                title: 'Application updated',
                body: `Your application is now ${status.replace('_', ' ')}.`,
                kind: 'application',
                createdAt: nowIso(),
                read: false,
                href: `/application/${applicationId}`,
              },
              ...db.notifications,
            ];
          }
          return { db };
        }),
      updateApplication: (applicationId, patch) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const application = db.applications.find((a) => a.id === applicationId);
          if (!application) return state;
          Object.assign(application, patch, { updatedAt: nowIso() });
          logAudit(db, patch.assignedStaffId ?? 'usr_admin_01', 'Updated application', 'application', applicationId);
          return { db };
        }),
      addApplication: (application, actorId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.applications = [application, ...db.applications];
          logAudit(db, actorId, 'Created an application', 'application', application.id, application.code);
          return { db };
        }),
      addNote: (input) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.notes = [{ ...input, id: uid('not'), createdAt: nowIso() }, ...db.notes];
          logAudit(db, input.authorId, 'Added an internal note', 'student', input.studentId);
          return { db };
        }),
      setDocumentStatus: ({ documentId, status, reviewerId, note }) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const document = db.documents.find((d) => d.id === documentId);
          if (!document) return state;
          document.status = status;
          if (status === 'approved' || status === 'rejected') {
            document.reviewedAt = nowIso();
            document.reviewedBy = reviewerId;
            document.reviewNote = note;
          }
          if (status === 'missing') {
            document.uploadedAt = undefined;
            document.reviewedAt = undefined;
            document.reviewedBy = undefined;
          }
          const student = db.students.find((s) => s.id === document.studentId);
          if (student) {
            db.notifications = [
              {
                id: uid('ntf'),
                accountId: student.userId,
                title:
                  status === 'approved'
                    ? 'Document approved'
                    : status === 'rejected'
                      ? 'Document needs attention'
                      : 'Document updated',
                body: `${document.title}${note ? ` — ${note}` : ''}`,
                kind: 'document',
                createdAt: nowIso(),
                read: false,
                href: `/document/${documentId}`,
              },
              ...db.notifications,
            ];
          }
          if (reviewerId) logAudit(db, reviewerId, `Document ${status}`, 'document', documentId, document.title);
          return { db };
        }),
      addDocument: (document) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const existingIndex = db.documents.findIndex(
            (d) => d.studentId === document.studentId && d.kind === document.kind,
          );
          if (existingIndex >= 0) {
            db.documents[existingIndex] = { ...db.documents[existingIndex], ...document, id: db.documents[existingIndex].id };
          } else {
            db.documents = [document, ...db.documents];
          }
          return { db };
        }),
      replaceDocument: ({ documentId, fileName, fileType, sizeBytes, localUri }) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const document = db.documents.find((d) => d.id === documentId);
          if (!document) return state;
          Object.assign(document, {
            fileName,
            fileType,
            sizeBytes,
            localUri,
            status: 'uploaded',
            uploadedAt: nowIso(),
            reviewedAt: undefined,
            reviewedBy: undefined,
            reviewNote: undefined,
          });
          return { db };
        }),
      toggleTask: (taskId, actorId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const task = db.tasks.find((t) => t.id === taskId);
          if (!task) return state;
          const next = task.status === 'open' ? 'done' : 'open';
          task.status = next;
          task.completedAt = next === 'done' ? nowIso() : undefined;
          logAudit(db, actorId, next === 'done' ? 'Completed a task' : 'Reopened a task', 'task', taskId, task.title);
          return { db };
        }),
      createTask: (task) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.tasks = [task, ...db.tasks];
          logAudit(db, task.createdBy, 'Created a task', 'task', task.id, task.title);
          return { db };
        }),
      sendMessage: (message, threadId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.messages = [...db.messages, message];
          const thread = db.threads.find((t) => t.id === threadId);
          if (thread) {
            thread.lastMessageAt = message.createdAt;
            const recipient = message.senderRole === 'staff' ? db.students.find((s) => s.id === thread.studentId)?.userId : db.staff.find((s) => s.id === thread.staffId)?.userId;
            if (recipient) {
              thread.unreadFor = [recipient];
              db.notifications = [
                {
                  id: uid('ntf'),
                  accountId: recipient,
                  title: 'New message',
                  body: message.body.slice(0, 90),
                  kind: 'message',
                  createdAt: message.createdAt,
                  read: false,
                  href: `/chat/${threadId}`,
                },
                ...db.notifications,
              ];
            }
          }
          return { db };
        }),
      markThreadRead: (threadId, accountId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const thread = db.threads.find((t) => t.id === threadId);
          if (thread) thread.unreadFor = thread.unreadFor.filter((id) => id !== accountId);
          db.messages = db.messages.map((m) =>
            m.threadId === threadId && !m.readBy.includes(accountId) ? { ...m, readBy: [...m.readBy, accountId] } : m,
          );
          return { db };
        }),
      markNotificationRead: (notificationId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const notification = db.notifications.find((n) => n.id === notificationId);
          if (notification) notification.read = true;
          return { db };
        }),
      markAllNotificationsRead: (accountId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.notifications = db.notifications.map((n) => (n.accountId === accountId ? { ...n, read: true } : n));
          return { db };
        }),
      updateStudent: (studentId, patch) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const index = db.students.findIndex((s) => s.id === studentId);
          if (index < 0) return state;
          db.students[index] = { ...db.students[index], ...patch, updatedAt: nowIso(), lastActivityAt: nowIso() };
          return { db };
        }),
      assignStudent: (studentId, staffId, actorId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const student = db.students.find((s) => s.id === studentId);
          if (!student) return state;
          student.assignedStaffId = staffId;
          student.updatedAt = nowIso();
          const staff = db.staff.find((s) => s.id === staffId);
          logAudit(db, actorId, 'Assigned a student', 'student', studentId, staff ? `${student.firstName} → ${staff.firstName} ${staff.lastName}` : 'Unassigned');
          return { db };
        }),
      toggleSavedUniversity: (studentId, universityId) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          const current = db.savedUniversityIds[studentId] ?? [];
          db.savedUniversityIds = {
            ...db.savedUniversityIds,
            [studentId]: current.includes(universityId)
              ? current.filter((id) => id !== universityId)
              : [...current, universityId],
          };
          return { db };
        }),
      updateAgency: (patch) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.agency = { ...db.agency, ...patch };
          logAudit(db, 'usr_admin_01', 'Updated agency settings', 'config', 'agency');
          return { db };
        }),
      updateStatusConfig: (key, patch) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.statuses = db.statuses.map((s) => (s.key === key ? { ...s, ...patch } : s));
          logAudit(db, 'usr_admin_01', 'Updated workflow status', 'config', key);
          return { db };
        }),
      updateRequirement: (id, patch) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.requirements = db.requirements.map((r) => (r.id === id ? { ...r, ...patch } : r));
          logAudit(db, 'usr_admin_01', 'Updated document requirement', 'config', id);
          return { db };
        }),
      addUniversity: (university) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.universities = [university, ...db.universities];
          logAudit(db, 'usr_admin_01', 'Added a university', 'config', university.id, university.name);
          return { db };
        }),
      updateUniversity: (id, patch) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.universities = db.universities.map((u) => (u.id === id ? { ...u, ...patch } : u));
          logAudit(db, 'usr_admin_01', 'Updated a university', 'config', id, patch.name);
          return { db };
        }),
      updateRolePermissions: (role, permissions) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.roles = db.roles.map((r) => (r.key === role ? { ...r, permissions } : r));
          logAudit(db, 'usr_admin_01', 'Updated role permissions', 'config', `role_${role}`);
          return { db };
        }),
      requestAppointment: (appointment) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.appointments = [appointment, ...db.appointments];
          const staff = db.staff.find((s) => s.id === appointment.staffId);
          if (staff) {
            db.notifications = [
              {
                id: uid('ntf'),
                accountId: staff.userId,
                title: 'New appointment request',
                body: appointment.title,
                kind: 'appointment',
                createdAt: nowIso(),
                read: false,
                href: '/calendar',
              },
              ...db.notifications,
            ];
          }
          return { db };
        }),
      updateAppointmentStatus: (id, status) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.appointments = db.appointments.map((a) => (a.id === id ? { ...a, status } : a));
          return { db };
        }),
      updateStaffCapacity: (staffId, capacity) =>
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.staff = db.staff.map((s) => (s.id === staffId ? { ...s, capacity } : s));
          return { db };
        }),
      createStudentAccount: ({ firstName, lastName, email, phone }) => {
        const userId = uid('usr');
        const studentId = uid('stu');
        set((state) => {
          const db: DbShape = structuredClone(state.db);
          db.users = [
            ...db.users,
            {
              id: userId,
              role: 'student',
              firstName,
              lastName,
              email,
              phone,
              locale: useSession.getState().locale,
              avatarSeed: `${firstName.charAt(0)}${lastName.charAt(0)}`,
              createdAt: nowIso(),
            },
          ];
          db.students = [
            ...db.students,
            {
              id: studentId,
              userId,
              firstName,
              lastName,
              email,
              phone,
              whatsapp: phone,
              nationality: '',
              countryOfResidence: '',
              city: '',
              dateOfBirth: '',
              gender: 'unspecified',
              stage: 'inquiry',
              destinations: ['turkiye'],
              degreeLevel: 'bachelor',
              fields: [],
              studyLanguage: 'english',
              academic: {
                highSchool: '',
                graduationYear: new Date().getFullYear(),
                gpa: '',
                gpaScale: '100',
                diplomaType: '',
                languageTests: [],
              },
              consents: { terms: false, privacy: false, marketing: false, dataSharing: false },
              completion: 20,
              createdAt: nowIso(),
              updatedAt: nowIso(),
              lastActivityAt: nowIso(),
              source: 'website',
            },
          ];
          db.savedUniversityIds = { ...db.savedUniversityIds, [studentId]: [] };
          logAudit(db, userId, 'Created a student account', 'student', studentId, `${firstName} ${lastName}`);
          return { db };
        });
        return studentId;
      },
    }),
    {
      name: 'shawish.db.v1',
      version: 1,
      storage: createJSONStorage(() => storage),
      partialize: (state) => ({ db: state.db }),
      migrate: (persisted) => persisted as DbStore,
    },
  ),
);

export interface NotificationPrefs {
  application: boolean;
  document: boolean;
  message: boolean;
  task: boolean;
  appointment: boolean;
}

interface SessionStore {
  session: Session | null;
  locale: LocaleCode;
  appearance: 'light' | 'dark';
  onboarded: boolean;
  prefs: NotificationPrefs;
  setPref: (kind: keyof NotificationPrefs, value: boolean) => void;
  setSession: (session: Session) => void;
  signOut: () => void;
  setLocale: (locale: LocaleCode) => void;
  setAppearance: (appearance: 'light' | 'dark') => void;
  setOnboarded: (value: boolean) => void;
}

export const useSession = create<SessionStore>()(
  persist(
    (set) => ({
      session: null,
      locale: 'en',
      appearance: 'dark',
      onboarded: false,
      prefs: { application: true, document: true, message: true, task: true, appointment: true },
      setPref: (kind, value) => set((state) => ({ prefs: { ...state.prefs, [kind]: value } })),
      setSession: (session) => set({ session }),
      signOut: () => set({ session: null }),
      setLocale: (locale) => set({ locale }),
      setAppearance: (appearance) => set({ appearance }),
      setOnboarded: (onboarded) => set({ onboarded }),
    }),
    {
      name: 'shawish.session.v1',
      storage: createJSONStorage(() => storage),
    },
  ),
);

export const makeId = uid;
export const nowString = nowIso;

export function usePermissions(): (permission: PermissionKey) => boolean {
  const role = useSession((s) => s.session?.role);
  const roles = useDb((s) => s.db.roles);
  return (permission: PermissionKey) => {
    if (!role) return false;
    if (role === 'student') return false;
    const config = roles.find((r) => r.key === role);
    return config?.permissions.includes(permission) ?? false;
  };
}

export function useCurrentUser() {
  const session = useSession((s) => s.session);
  const users = useDb((s) => s.db.users);
  return session ? (users.find((u) => u.id === session.userId) ?? null) : null;
}

export function useCurrentStudent(): Student | null {
  const session = useSession((s) => s.session);
  const students = useDb((s) => s.db.students);
  if (!session?.studentId) return null;
  return students.find((s) => s.id === session.studentId) ?? null;
}

export function useCurrentStaff(): StaffMember | null {
  const session = useSession((s) => s.session);
  const staff = useDb((s) => s.db.staff);
  if (!session?.staffId) return null;
  return staff.find((s) => s.id === session.staffId) ?? null;
}

export type { LocaleCode, Role };
