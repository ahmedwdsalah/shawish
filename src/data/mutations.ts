import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { makeId, nowString, useDb, useSession } from '@/data/store';
import type {
  AgencySettings,
  Application,
  ApplicationStatusKey,
  Appointment,
  DocumentKind,
  DocumentStatus,
  Message,
  PermissionKey,
  Requirement,
  Task,
  WorkflowStatus,
} from '@/domain/types';

const settle = (ms = 220) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function refresh(client: QueryClient, roots: string[]) {
  roots.forEach((root) => {
    void client.invalidateQueries({ queryKey: [root] });
  });
}

const ALL_DATA = ['application', 'applications', 'student-home', 'staff-home', 'admin-home', 'audit', 'notifications', 'tasks', 'student', 'students', 'staff-directory', 'staff-member', 'documents', 'document'];

export function useSetApplicationStatus() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const setStatus = useDb((s) => s.setApplicationStatus);
  return useMutation({
    mutationFn: async ({ applicationId, status, note }: { applicationId: string; status: ApplicationStatusKey; note?: string }) => {
      await settle();
      setStatus({
        applicationId,
        status,
        note,
        actorId: session?.userId ?? 'usr_admin_01',
        actorRole: session?.role ?? 'admin',
      });
    },
    onSuccess: () => refresh(client, ALL_DATA),
  });
}

export function useAddNote() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const addNote = useDb((s) => s.addNote);
  return useMutation({
    mutationFn: async ({ studentId, applicationId, body }: { studentId: string; applicationId?: string; body: string }) => {
      await settle(180);
      addNote({ studentId, applicationId, body, authorId: session?.userId ?? 'usr_admin_01' });
    },
    onSuccess: () => refresh(client, ['application', 'student', 'students', 'audit']),
  });
}

export function useReviewDocument() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const setDocumentStatus = useDb((s) => s.setDocumentStatus);
  return useMutation({
    mutationFn: async ({ documentId, status, note }: { documentId: string; status: DocumentStatus; note?: string }) => {
      await settle(200);
      setDocumentStatus({ documentId, status, note, reviewerId: session?.userId });
    },
    onSuccess: () => refresh(client, ALL_DATA),
  });
}

export function useUploadDocument() {
  const client = useQueryClient();
  const addDocument = useDb((s) => s.addDocument);
  const replaceDocument = useDb((s) => s.replaceDocument);
  return useMutation({
    mutationFn: async (input: {
      documentId?: string;
      studentId: string;
      applicationId?: string;
      kind: DocumentKind;
      title: string;
      fileName: string;
      fileType: string;
      sizeBytes: number;
      localUri?: string;
      required: boolean;
    }) => {
      await settle(650);
      if (input.documentId) {
        replaceDocument({
          documentId: input.documentId,
          fileName: input.fileName,
          fileType: input.fileType,
          sizeBytes: input.sizeBytes,
          localUri: input.localUri,
        });
        return;
      }
      addDocument({
        id: makeId('doc'),
        studentId: input.studentId,
        applicationId: input.applicationId,
        kind: input.kind,
        title: input.title,
        fileName: input.fileName,
        fileType: input.fileType,
        sizeBytes: input.sizeBytes,
        status: 'uploaded',
        required: input.required,
        uploadedAt: nowString(),
        localUri: input.localUri,
      });
    },
    onSuccess: () => refresh(client, ALL_DATA),
  });
}

export function useToggleTask() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const toggleTask = useDb((s) => s.toggleTask);
  return useMutation({
    mutationFn: async (taskId: string) => {
      await settle(140);
      toggleTask(taskId, session?.userId ?? 'usr_admin_01');
    },
    onSuccess: () => refresh(client, ['tasks', 'student-home', 'staff-home', 'admin-home', 'audit', 'student', 'students']),
  });
}

export function useCreateTask() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const createTask = useDb((s) => s.createTask);
  return useMutation({
    mutationFn: async (input: {
      title: string;
      description?: string;
      kind: Task['kind'];
      priority: Task['priority'];
      dueAt: string;
      assigneeId?: string;
      studentId?: string;
      applicationId?: string;
    }) => {
      await settle(220);
      const task: Task = {
        id: makeId('tsk'),
        title: input.title,
        description: input.description,
        kind: input.kind,
        status: 'open',
        priority: input.priority,
        dueAt: input.dueAt,
        assigneeId: input.assigneeId ?? session?.userId ?? 'usr_admin_01',
        createdBy: session?.userId ?? 'usr_admin_01',
        studentId: input.studentId,
        applicationId: input.applicationId,
      };
      createTask(task);
      return task;
    },
    onSuccess: () => refresh(client, ['tasks', 'student-home', 'staff-home', 'admin-home', 'audit', 'student', 'students']),
  });
}

export function useSendMessage() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const sendMessage = useDb((s) => s.sendMessage);
  return useMutation({
    mutationFn: async ({ threadId, body, attachment }: { threadId: string; body: string; attachment?: Message['attachment'] }) => {
      await settle(180);
      const message: Message = {
        id: makeId('msg'),
        threadId,
        senderId: session?.userId ?? 'usr_admin_01',
        senderRole: session?.role === 'student' ? 'student' : 'staff',
        body,
        createdAt: nowString(),
        attachment,
        readBy: [session?.userId ?? 'usr_admin_01'],
      };
      sendMessage(message, threadId);
    },
    onSuccess: (_data, variables) => refresh(client, ['thread', 'threads', 'notifications']),
  });
}

export function useMarkThreadRead() {
  const client = useQueryClient();
  const markThreadRead = useDb((s) => s.markThreadRead);
  return useMutation({
    mutationFn: async ({ threadId, accountId }: { threadId: string; accountId: string }) => {
      markThreadRead(threadId, accountId);
    },
    onSuccess: () => refresh(client, ['threads', 'notifications']),
  });
}

export function useMarkNotificationRead() {
  const client = useQueryClient();
  const markRead = useDb((s) => s.markNotificationRead);
  return useMutation({
    mutationFn: async (id: string) => {
      markRead(id);
    },
    onSuccess: () => refresh(client, ['notifications']),
  });
}

export function useMarkAllNotificationsRead() {
  const client = useQueryClient();
  const markAll = useDb((s) => s.markAllNotificationsRead);
  const accountId = useSession((s) => s.session?.userId);
  return useMutation({
    mutationFn: async () => {
      if (accountId) markAll(accountId);
    },
    onSuccess: () => refresh(client, ['notifications']),
  });
}

export function useUpdateStudentProfile() {
  const client = useQueryClient();
  const updateStudent = useDb((s) => s.updateStudent);
  return useMutation({
    mutationFn: async ({ studentId, patch }: { studentId: string; patch: Parameters<typeof updateStudent>[1] }) => {
      await settle(320);
      updateStudent(studentId, patch);
    },
    onSuccess: () => refresh(client, ['student-home', 'student', 'students', 'staff-home', 'admin-home', 'audit']),
  });
}

export function useAssignStudent() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const assign = useDb((s) => s.assignStudent);
  return useMutation({
    mutationFn: async ({ studentId, staffId }: { studentId: string; staffId?: string }) => {
      await settle(200);
      assign(studentId, staffId, session?.userId ?? 'usr_admin_01');
    },
    onSuccess: () => refresh(client, ['student', 'students', 'staff-home', 'admin-home', 'audit', 'staff-directory', 'staff-member']),
  });
}

export function useToggleSavedUniversity() {
  const client = useQueryClient();
  const toggle = useDb((s) => s.toggleSavedUniversity);
  return useMutation({
    mutationFn: async ({ studentId, universityId }: { studentId: string; universityId: string }) => {
      toggle(studentId, universityId);
    },
    onSuccess: () => refresh(client, ['saved-universities', 'universities', 'student-home']),
  });
}

export function useSaveApplication() {
  const client = useQueryClient();
  const session = useSession((s) => s.session);
  const addApplication = useDb((s) => s.addApplication);
  const updateApplication = useDb((s) => s.updateApplication);
  return useMutation({
    mutationFn: async (input: {
      draftId?: string;
      studentId: string;
      programId: string;
      universityId: string;
      intake: string;
      status: ApplicationStatusKey;
    }) => {
      await settle(420);
      if (input.draftId) {
        updateApplication(input.draftId, {
          programId: input.programId,
          universityId: input.universityId,
          intake: input.intake,
          status: input.status,
          submittedAt: input.status === 'submitted' ? nowString() : undefined,
          missingRequirementIds: input.status === 'submitted' ? [] : undefined,
        });
        return input.draftId;
      }
      const id = makeId('app');
      const application: Application = {
        id,
        code: `SH-${id.slice(-4).toUpperCase()}-${input.universityId.slice(4, 7).toUpperCase()}`,
        studentId: input.studentId,
        programId: input.programId,
        universityId: input.universityId,
        intake: input.intake,
        status: input.status,
        priority: 'normal',
        assignedStaffId: useDb.getState().db.students.find((s) => s.id === input.studentId)?.assignedStaffId,
        createdAt: nowString(),
        updatedAt: nowString(),
        submittedAt: input.status === 'submitted' ? nowString() : undefined,
        feePaid: false,
        missingRequirementIds: [],
      };
      addApplication(application, session?.userId ?? 'usr_stu_01');
      return id;
    },
    onSuccess: () => refresh(client, ALL_DATA),
  });
}

export function useUpdateAgency() {
  const client = useQueryClient();
  const updateAgency = useDb((s) => s.updateAgency);
  return useMutation({
    mutationFn: async (patch: Partial<AgencySettings>) => {
      await settle(200);
      updateAgency(patch);
    },
    onSuccess: () => refresh(client, ['agency', 'config', 'audit']),
  });
}

export function useUpdateStatusConfig() {
  const client = useQueryClient();
  const updateStatus = useDb((s) => s.updateStatusConfig);
  return useMutation({
    mutationFn: async ({ key, patch }: { key: ApplicationStatusKey; patch: Partial<WorkflowStatus> }) => {
      await settle(150);
      updateStatus(key, patch);
    },
    onSuccess: () => refresh(client, ['config', 'audit', 'admin-home', 'applications']),
  });
}

export function useUpdateRequirement() {
  const client = useQueryClient();
  const updateRequirement = useDb((s) => s.updateRequirement);
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Requirement> }) => {
      await settle(150);
      updateRequirement(id, patch);
    },
    onSuccess: () => refresh(client, ['config', 'audit']),
  });
}

export function useAddUniversity() {
  const client = useQueryClient();
  const addUniversity = useDb((s) => s.addUniversity);
  return useMutation({
    mutationFn: async (input: { name: string; city: string; country: string; tuitionFromUsd: number; programCount: number }) => {
      await settle(300);
      addUniversity({
        id: makeId('uni'),
        name: input.name,
        nameAr: input.name,
        shortName: input.name.split(' ')[0],
        city: input.city,
        country: input.country,
        destination: input.country === 'Türkiye' ? 'turkiye' : 'northern-cyprus',
        logo: 'gelisim',
        website: '',
        tuitionFromUsd: input.tuitionFromUsd,
        programCount: input.programCount,
        summary: '',
        summaryAr: '',
        studyLanguages: ['english'],
        intakes: ['Fall 2027'],
        accreditations: [],
        facilities: [],
        published: true,
      });
    },
    onSuccess: () => refresh(client, ['universities', 'config', 'admin-home', 'audit']),
  });
}

export function useUpdateRolePermissions() {
  const client = useQueryClient();
  const updateRole = useDb((s) => s.updateRolePermissions);
  return useMutation({
    mutationFn: async ({ role, permissions }: { role: 'admin' | 'staff'; permissions: PermissionKey[] }) => {
      await settle(150);
      updateRole(role, permissions);
    },
    onSuccess: () => refresh(client, ['config', 'audit']),
  });
}

export function useRequestAppointment() {
  const client = useQueryClient();
  const requestAppointment = useDb((s) => s.requestAppointment);
  return useMutation({
    mutationFn: async (input: {
      title: string;
      studentId: string;
      staffId: string;
      mode: Appointment['mode'];
      startsAt: string;
      durationMinutes: number;
      notes?: string;
    }) => {
      await settle(320);
      requestAppointment({
        id: makeId('apt'),
        title: input.title,
        studentId: input.studentId,
        staffId: input.staffId,
        mode: input.mode,
        status: 'requested',
        startsAt: input.startsAt,
        durationMinutes: input.durationMinutes,
        notes: input.notes,
      });
    },
    onSuccess: () => refresh(client, ['appointments', 'notifications', 'student-home', 'staff-home']),
  });
}

export function useUpdateAppointmentStatus() {
  const client = useQueryClient();
  const updateStatus = useDb((s) => s.updateAppointmentStatus);
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Appointment['status'] }) => {
      await settle(150);
      updateStatus(id, status);
    },
    onSuccess: () => refresh(client, ['appointments', 'staff-home', 'student-home']),
  });
}

export function useResetDemo() {
  const client = useQueryClient();
  const reset = useDb((s) => s.resetDemo);
  return useMutation({
    mutationFn: async () => {
      await settle(200);
      reset();
    },
    onSuccess: () => client.clear(),
  });
}
