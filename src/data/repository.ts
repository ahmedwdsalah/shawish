import type {
  AppNotification,
  Application,
  ApplicationStatusKey,
  Appointment,
  AuditEvent,
  DbShape,
  DocumentRecord,
  InternalNote,
  Message,
  Program,
  StaffMember,
  Student,
  Task,
  Thread,
  University,
} from '@/domain/types';
import { useDb } from '@/data/store';

const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const db = (): DbShape => useDb.getState().db;

export class NotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} not found: ${id}`);
    this.name = 'NotFoundError';
  }
}

function requireStudent(id: string): Student {
  const student = db().students.find((s) => s.id === id);
  if (!student) throw new NotFoundError('Student', id);
  return student;
}

function requireApplication(id: string): Application {
  const application = db().applications.find((a) => a.id === id);
  if (!application) throw new NotFoundError('Application', id);
  return application;
}

function programOf(id: string): Program | undefined {
  return db().programs.find((p) => p.id === id);
}

function universityOf(id: string): University | undefined {
  return db().universities.find((u) => u.id === id);
}

function staffOf(id?: string): StaffMember | undefined {
  if (!id) return undefined;
  return db().staff.find((s) => s.id === id);
}

function staffByUser(userId?: string): StaffMember | undefined {
  if (!userId) return undefined;
  return db().staff.find((s) => s.userId === userId);
}

export interface ApplicationSummary {
  application: Application;
  program: Program;
  university: University;
  student: Student;
  advisor?: StaffMember;
}

export interface StudentSummary {
  student: Student;
  advisor?: StaffMember;
  applications: Application[];
  documents: DocumentRecord[];
  openTasks: number;
  pendingDocuments: number;
  lastMessage?: Message;
}

export interface ThreadSummary {
  thread: Thread;
  student: Student;
  staff?: StaffMember;
  lastMessage?: Message;
  unread: boolean;
  messageCount: number;
}

export interface ApplicationDetail extends ApplicationSummary {
  documents: DocumentRecord[];
  timeline: TimelineItem[];
  notes: InternalNote[];
  requirements: { id: string; labelKey: string; done: boolean; documentId?: string; required: boolean }[];
  thread?: Thread;
}

export interface TimelineItem {
  id: string;
  at: string;
  kind: 'created' | 'status' | 'document' | 'note' | 'message' | 'offer';
  title: string;
  detail?: string;
  actor?: string;
}

export interface StudentDetail {
  student: Student;
  advisor?: StaffMember;
  applications: ApplicationSummary[];
  documents: DocumentRecord[];
  tasks: Task[];
  notes: InternalNote[];
  appointments: Appointment[];
  threads: ThreadSummary[];
  accountNotifications: AppNotification[];
}

export interface ApplicationFilters {
  studentId?: string;
  staffId?: string;
  statuses?: ApplicationStatusKey[];
  universityId?: string;
  search?: string;
  degree?: Program['degree'];
}

export interface StaffHome {
  staff: StaffMember;
  assignedStudents: StudentSummary[];
  pipeline: Record<ApplicationStatusKey, number>;
  totalApplications: number;
  tasksDue: Task[];
  documentQueue: DocumentRecord[];
  appointments: Appointment[];
  recentActivity: AuditEvent[];
  unreadThreads: number;
  atRisk: ApplicationSummary[];
}

export interface AdminHome {
  kpis: {
    activeStudents: number;
    openApplications: number;
    offers: number;
    awaitingDocuments: number;
    documentsToVerify: number;
    overdueTasks: number;
  };
  funnel: { status: ApplicationStatusKey; count: number }[];
  workload: { staff: StaffMember; activeCases: number; capacity: number; openTasks: number }[];
  recentActivity: AuditEvent[];
  attention: ApplicationSummary[];
  intakeSplit: { intake: string; count: number }[];
  universitySplit: { university: University; count: number }[];
}

const emptyPipeline = (): Record<ApplicationStatusKey, number> => ({
  draft: 0,
  submitted: 0,
  under_review: 0,
  awaiting_documents: 0,
  decision_pending: 0,
  offer: 0,
  accepted: 0,
  rejected: 0,
  closed: 0,
});

function summarize(application: Application): ApplicationSummary | null {
  const program = programOf(application.programId);
  const university = universityOf(application.universityId);
  const student = db().students.find((s) => s.id === application.studentId);
  if (!program || !university || !student) return null;
  return { application, program, university, student, advisor: staffOf(application.assignedStaffId) };
}

function threadSummary(thread: Thread): ThreadSummary | null {
  const student = db().students.find((s) => s.id === thread.studentId);
  if (!student) return null;
  const messages = db()
    .messages.filter((m) => m.threadId === thread.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return {
    thread,
    student,
    staff: staffOf(thread.staffId),
    lastMessage: messages[messages.length - 1],
    unread: thread.unreadFor.includes(student.userId) || thread.unreadFor.length > 0,
    messageCount: messages.length,
  };
}

function studentSummary(student: Student): StudentSummary {
  const applications = db().applications.filter((a) => a.studentId === student.id);
  const documents = db().documents.filter((d) => d.studentId === student.id);
  return {
    student,
    advisor: staffOf(student.assignedStaffId),
    applications,
    documents,
    openTasks: db().tasks.filter((t) => t.studentId === student.id && t.status === 'open').length,
    pendingDocuments: documents.filter((d) => d.status === 'missing' || d.status === 'rejected').length,
    lastMessage: undefined,
  };
}

export const repository = {
  async getUniversities(): Promise<University[]> {
    await delay(120);
    return db()
      .universities.filter((u) => u.published)
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async getUniversity(id: string): Promise<{ university: University; programs: Program[]; saved: boolean }> {
    await delay(100);
    const university = universityOf(id);
    if (!university) throw new NotFoundError('University', id);
    return {
      university,
      programs: db().programs.filter((p) => p.universityId === id && p.published),
      saved: false,
    };
  },

  async getPrograms(filter: { universityId?: string; degree?: Program['degree']; universityIds?: string[] } = {}): Promise<Program[]> {
    await delay(80);
    return db().programs.filter((p) => {
      if (!p.published) return false;
      if (filter.universityId && p.universityId !== filter.universityId) return false;
      if (filter.degree && p.degree !== filter.degree) return false;
      if (filter.universityIds && !filter.universityIds.includes(p.universityId)) return false;
      return true;
    });
  },

  async getSavedUniversities(studentId: string): Promise<University[]> {
    await delay(70);
    const ids = db().savedUniversityIds[studentId] ?? [];
    return db().universities.filter((u) => ids.includes(u.id));
  },

  async getStudentHome(studentId: string): Promise<{
    student: Student;
    advisor?: StaffMember;
    applications: ApplicationSummary[];
    tasks: Task[];
    documents: DocumentRecord[];
    appointments: Appointment[];
    threads: ThreadSummary[];
    unreadNotifications: number;
    nextAction?: { application: ApplicationSummary; missing: number };
  }> {
    await delay(180);
    const student = requireStudent(studentId);
    const applications = db()
      .applications.filter((a) => a.studentId === studentId)
      .map(summarize)
      .filter((a): a is ApplicationSummary => Boolean(a))
      .sort((a, b) => b.application.updatedAt.localeCompare(a.application.updatedAt));
    const documents = db().documents.filter((d) => d.studentId === studentId);
    const tasks = db()
      .tasks.filter((t) => t.assigneeId === student.userId && t.status === 'open')
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
    const appointments = db()
      .appointments.filter((a) => a.studentId === studentId)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    const threads = db()
      .threads.filter((t) => t.studentId === studentId)
      .map(threadSummary)
      .filter((t): t is ThreadSummary => Boolean(t))
      .sort((a, b) => b.thread.lastMessageAt.localeCompare(a.thread.lastMessageAt));
    const attention = applications.find(
      (a) => a.application.status === 'awaiting_documents' && a.application.missingRequirementIds.length > 0,
    );
    return {
      student,
      advisor: staffOf(student.assignedStaffId),
      applications,
      tasks,
      documents,
      appointments,
      threads,
      unreadNotifications: db().notifications.filter((n) => n.accountId === student.userId && !n.read).length,
      nextAction: attention ? { application: attention, missing: attention.application.missingRequirementIds.length } : undefined,
    };
  },

  async getApplications(filter: ApplicationFilters = {}): Promise<ApplicationSummary[]> {
    await delay(140);
    const search = filter.search?.trim().toLowerCase();
    return db()
      .applications.filter((a) => {
        if (filter.studentId && a.studentId !== filter.studentId) return false;
        if (filter.staffId && a.assignedStaffId !== filter.staffId) return false;
        if (filter.statuses?.length && !filter.statuses.includes(a.status)) return false;
        if (filter.universityId && a.universityId !== filter.universityId) return false;
        return true;
      })
      .map(summarize)
      .filter((a): a is ApplicationSummary => Boolean(a))
      .filter((a) => {
        if (filter.degree && a.program.degree !== filter.degree) return false;
        if (!search) return true;
        return (
          `${a.student.firstName} ${a.student.lastName}`.toLowerCase().includes(search) ||
          a.university.name.toLowerCase().includes(search) ||
          a.program.name.toLowerCase().includes(search) ||
          a.application.code.toLowerCase().includes(search)
        );
      })
      .sort((a, b) => b.application.updatedAt.localeCompare(a.application.updatedAt));
  },

  async getApplication(id: string): Promise<ApplicationDetail> {
    await delay(150);
    const application = requireApplication(id);
    const base = summarize(application);
    if (!base) throw new NotFoundError('Application', id);
    const documents = db().documents.filter(
      (d) => d.studentId === application.studentId && (!d.applicationId || d.applicationId === application.id),
    );
    const notes = db()
      .notes.filter((n) => n.applicationId === application.id || n.studentId === application.studentId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const student = base.student;
    const requirements = db()
      .requirements.filter((r) => r.active && r.appliesTo.includes(base.program.degree))
      .map((r) => {
        const doc = db().documents.find((d) => d.studentId === student.id && d.kind === r.kind);
        return {
          id: r.id,
          labelKey: r.labelKey,
          required: r.required,
          done: doc?.status === 'approved' || doc?.status === 'uploaded' || doc?.status === 'in_review',
          documentId: doc?.id,
        };
      });
    const timeline: TimelineItem[] = [
      {
        id: `${application.id}_created`,
        at: application.createdAt,
        kind: 'created',
        title: 'Application created',
        detail: base.program.name,
        actor: base.advisor ? `${base.advisor.firstName} ${base.advisor.lastName}` : undefined,
      },
    ];
    if (application.submittedAt) {
      timeline.push({
        id: `${application.id}_submitted`,
        at: application.submittedAt,
        kind: 'status',
        title: 'Submitted to Shawish',
        actor: `${student.firstName} ${student.lastName}`,
      });
    }
    if (application.decisionAt) {
      timeline.push({
        id: `${application.id}_decision`,
        at: application.decisionAt,
        kind: application.status === 'rejected' ? 'status' : 'offer',
        title: application.status === 'rejected' ? 'University decision recorded' : 'Offer recorded',
        detail: application.offer ? `${application.offer.scholarshipPercent}% scholarship` : undefined,
      });
    }
    documents
      .filter((d) => d.uploadedAt)
      .forEach((d) => {
        timeline.push({
          id: `${d.id}_upload`,
          at: d.uploadedAt!,
          kind: 'document',
          title: `${d.title} uploaded`,
          detail: d.status === 'approved' ? 'Approved' : d.status === 'rejected' ? 'Needs correction' : 'In review',
        });
      });
    notes.slice(0, 3).forEach((n) => {
      timeline.push({
        id: `${n.id}_note`,
        at: n.createdAt,
        kind: 'note',
        title: 'Internal note',
        detail: n.body,
      });
    });
    const unreadMessages = db()
      .messages.filter((m) => m.threadId === db().threads.find((t) => t.studentId === student.id && t.staffId === application.assignedStaffId)?.id)
      .slice(-1);
    unreadMessages.forEach((m) => {
      timeline.push({
        id: `${m.id}_message`,
        at: m.createdAt,
        kind: 'message',
        title: 'Message',
        detail: m.body.slice(0, 120),
      });
    });
    return {
      ...base,
      documents,
      notes,
      requirements,
      timeline: timeline.sort((a, b) => b.at.localeCompare(a.at)),
      thread: db().threads.find((t) => t.studentId === student.id && t.staffId === application.assignedStaffId),
    };
  },

  async getStudentDocuments(studentId: string): Promise<DocumentRecord[]> {
    await delay(120);
    return db()
      .documents.filter((d) => d.studentId === studentId)
      .sort((a, b) => {
        const rank = (d: DocumentRecord) => (d.status === 'rejected' ? 0 : d.status === 'missing' ? 1 : d.status === 'in_review' ? 2 : 3);
        return rank(a) - rank(b) || a.title.localeCompare(b.title);
      });
  },

  async getDocument(id: string): Promise<{ document: DocumentRecord; student: Student; requirementLabelKey?: string }> {
    await delay(90);
    const document = db().documents.find((d) => d.id === id);
    if (!document) throw new NotFoundError('Document', id);
    const student = requireStudent(document.studentId);
    const requirement = db().requirements.find((r) => r.kind === document.kind);
    return { document, student, requirementLabelKey: requirement?.labelKey };
  },

  async getThreads(accountId: string, role: 'student' | 'staff' | 'admin'): Promise<ThreadSummary[]> {
    await delay(130);
    const student = db().students.find((s) => s.userId === accountId);
    const staff = staffByUser(accountId);
    return db()
      .threads.filter((t) => (role === 'student' && student ? t.studentId === student.id : staff ? t.staffId === staff.id : true))
      .map(threadSummary)
      .filter((t): t is ThreadSummary => Boolean(t))
      .map((t) => ({ ...t, unread: t.thread.unreadFor.includes(accountId) }))
      .sort((a, b) => b.thread.lastMessageAt.localeCompare(a.thread.lastMessageAt));
  },

  async getThread(
    threadId: string,
    accountId: string,
  ): Promise<{ thread: Thread; student: Student; staff?: StaffMember; messages: Message[] }> {
    await delay(110);
    const thread = db().threads.find((t) => t.id === threadId);
    if (!thread) throw new NotFoundError('Thread', threadId);
    const student = requireStudent(thread.studentId);
    return {
      thread,
      student,
      staff: staffOf(thread.staffId),
      messages: db()
        .messages.filter((m) => m.threadId === threadId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    };
  },

  async getTasks(accountId: string): Promise<Task[]> {
    await delay(110);
    return db()
      .tasks.filter((t) => t.assigneeId === accountId)
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
        return a.dueAt.localeCompare(b.dueAt);
      });
  },

  async getNotifications(accountId: string): Promise<AppNotification[]> {
    await delay(90);
    return db()
      .notifications.filter((n) => n.accountId === accountId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getAppointments(accountId: string, role: 'student' | 'staff' | 'admin'): Promise<Appointment[]> {
    await delay(110);
    const student = db().students.find((s) => s.userId === accountId);
    const staff = staffByUser(accountId);
    return db()
      .appointments.filter((a) =>
        role === 'student' && student ? a.studentId === student.id : staff ? a.staffId === staff.id : true,
      )
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  },

  async getStudents(filter: { staffId?: string; search?: string; stage?: Student['stage'] } = {}): Promise<StudentSummary[]> {
    await delay(150);
    const search = filter.search?.trim().toLowerCase();
    return db()
      .students.filter((s) => {
        if (filter.staffId && s.assignedStaffId !== filter.staffId) return false;
        if (filter.stage && s.stage !== filter.stage) return false;
        if (!search) return true;
        return (
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(search) ||
          s.email.toLowerCase().includes(search) ||
          s.nationality.toLowerCase().includes(search) ||
          s.city.toLowerCase().includes(search)
        );
      })
      .map(studentSummary)
      .sort((a, b) => b.student.lastActivityAt.localeCompare(a.student.lastActivityAt));
  },

  async getStudentDetail(id: string): Promise<StudentDetail> {
    await delay(150);
    const student = requireStudent(id);
    return {
      student,
      advisor: staffOf(student.assignedStaffId),
      applications: db()
        .applications.filter((a) => a.studentId === id)
        .map(summarize)
        .filter((a): a is ApplicationSummary => Boolean(a)),
      documents: db().documents.filter((d) => d.studentId === id),
      tasks: db().tasks.filter((t) => t.studentId === id),
      notes: db()
        .notes.filter((n) => n.studentId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      appointments: db().appointments.filter((a) => a.studentId === id),
      threads: db()
        .threads.filter((t) => t.studentId === id)
        .map(threadSummary)
        .filter((t): t is ThreadSummary => Boolean(t)),
      accountNotifications: db().notifications.filter((n) => n.accountId === student.userId),
    };
  },

  async getStaffHome(userId: string): Promise<StaffHome> {
    await delay(180);
    const staff = staffByUser(userId);
    if (!staff) throw new NotFoundError('Staff', userId);
    const pipeline = emptyPipeline();
    db().applications.forEach((a) => {
      pipeline[a.status] += 1;
    });
    const assigned = db()
      .students.filter((s) => s.assignedStaffId === staff.id)
      .map(studentSummary)
      .sort((a, b) => b.student.lastActivityAt.localeCompare(a.student.lastActivityAt));
    const tasksDue = db()
      .tasks.filter((t) => t.assigneeId === userId && t.status === 'open')
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
    const documentQueue = db()
      .documents.filter(
        (d) =>
          (d.status === 'in_review' || d.status === 'uploaded') &&
          db().students.find((s) => s.id === d.studentId)?.assignedStaffId === staff.id,
      )
      .sort((a, b) => (b.uploadedAt ?? '').localeCompare(a.uploadedAt ?? ''));
    const atRisk = db()
      .applications.filter(
        (a) =>
          a.assignedStaffId === staff.id &&
          (a.status === 'awaiting_documents' || a.status === 'under_review') &&
          Date.now() - new Date(a.updatedAt).getTime() > 5 * 86_400_000,
      )
      .map(summarize)
      .filter((a): a is ApplicationSummary => Boolean(a));
    return {
      staff,
      assignedStudents: assigned,
      pipeline,
      totalApplications: db().applications.filter((a) => a.assignedStaffId === staff.id).length,
      tasksDue,
      documentQueue,
      appointments: db()
        .appointments.filter((a) => a.staffId === staff.id)
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
      recentActivity: db().audit.slice(0, 6),
      unreadThreads: db().threads.filter((t) => t.unreadFor.includes(userId)).length,
      atRisk,
    };
  },

  async getAdminHome(): Promise<AdminHome> {
    await delay(200);
    const data = db();
    const pipeline = emptyPipeline();
    data.applications.forEach((a) => (pipeline[a.status] += 1));
    const activeStudents = data.students.filter((s) => s.stage !== 'inactive' && s.stage !== 'enrolled').length;
    const openApplications = data.applications.filter(
      (a) => !['accepted', 'rejected', 'closed'].includes(a.status),
    ).length;
    const now = Date.now();
    return {
      kpis: {
        activeStudents,
        openApplications,
        offers: data.applications.filter((a) => a.status === 'offer').length,
        awaitingDocuments: data.applications.filter((a) => a.status === 'awaiting_documents').length,
        documentsToVerify: data.documents.filter((d) => d.status === 'in_review' || d.status === 'uploaded').length,
        overdueTasks: data.tasks.filter((t) => t.status === 'open' && new Date(t.dueAt).getTime() < now).length,
      },
      funnel: data.statuses.map((s) => ({ status: s.key, count: pipeline[s.key] })),
      workload: data.staff.map((member) => ({
        staff: member,
        activeCases: data.applications.filter(
          (a) => a.assignedStaffId === member.id && !['accepted', 'rejected', 'closed', 'draft'].includes(a.status),
        ).length,
        capacity: member.capacity,
        openTasks: data.tasks.filter((t) => t.assigneeId === member.userId && t.status === 'open').length,
      })),
      recentActivity: data.audit.slice(0, 8),
      attention: data.applications
        .filter(
          (a) =>
            a.status === 'awaiting_documents' ||
            (a.status === 'under_review' && now - new Date(a.updatedAt).getTime() > 5 * 86_400_000),
        )
        .map(summarize)
        .filter((a): a is ApplicationSummary => Boolean(a)),
      intakeSplit: Object.entries(
        data.applications.reduce<Record<string, number>>((acc, a) => {
          acc[a.intake] = (acc[a.intake] ?? 0) + 1;
          return acc;
        }, {}),
      ).map(([intake, count]) => ({ intake, count })),
      universitySplit: data.universities
        .map((university) => ({
          university,
          count: data.applications.filter((a) => a.universityId === university.id).length,
        }))
        .filter((row) => row.count > 0)
        .sort((a, b) => b.count - a.count),
    };
  },

  async getStaffDirectory(filter: { search?: string } = {}): Promise<(StaffMember & { activeCases: number; studentCount: number; openTasks: number })[]> {
    await delay(120);
    const data = db();
    const search = filter.search?.trim().toLowerCase();
    return data.staff
      .filter((s) => !search || `${s.firstName} ${s.lastName}`.toLowerCase().includes(search) || s.title.toLowerCase().includes(search))
      .map((member) => ({
        ...member,
        activeCases: data.applications.filter(
          (a) => a.assignedStaffId === member.id && !['accepted', 'rejected', 'closed', 'draft'].includes(a.status),
        ).length,
        studentCount: data.students.filter((s) => s.assignedStaffId === member.id).length,
        openTasks: data.tasks.filter((t) => t.assigneeId === member.userId && t.status === 'open').length,
      }));
  },

  async getStaffMember(id: string): Promise<{
    staff: StaffMember;
    students: StudentSummary[];
    applications: ApplicationSummary[];
    tasks: Task[];
    audit: AuditEvent[];
  }> {
    await delay(140);
    const staff = db().staff.find((s) => s.id === id);
    if (!staff) throw new NotFoundError('Staff', id);
    return {
      staff,
      students: db()
        .students.filter((s) => s.assignedStaffId === id)
        .map(studentSummary),
      applications: db()
        .applications.filter((a) => a.assignedStaffId === id)
        .map(summarize)
        .filter((a): a is ApplicationSummary => Boolean(a)),
      tasks: db().tasks.filter((t) => t.assigneeId === staff.userId),
      audit: db().audit.filter((a) => a.actorId === staff.userId).slice(0, 10),
    };
  },

  async getAudit(limit = 40): Promise<AuditEvent[]> {
    await delay(90);
    return db().audit.slice(0, limit);
  },

  async getConfig() {
    await delay(70);
    const data = db();
    return {
      statuses: data.statuses.slice().sort((a, b) => a.order - b.order),
      requirements: data.requirements,
      roles: data.roles,
      agency: data.agency,
      universities: data.universities,
      programs: data.programs,
    };
  },

  async getAgency(): Promise<DbShape['agency']> {
    await delay(60);
    return db().agency;
  },
};

export type Repository = typeof repository;
