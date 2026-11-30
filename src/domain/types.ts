export type Role = 'student' | 'staff' | 'admin';
export type LocaleCode = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';
export type Destination = 'turkiye' | 'northern-cyprus';
export type DegreeLevel = 'foundation' | 'associate' | 'bachelor' | 'master' | 'phd';
export type StudyLanguage = 'english' | 'turkish' | 'arabic';

export type ApplicationStatusKey =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'awaiting_documents'
  | 'decision_pending'
  | 'offer'
  | 'accepted'
  | 'rejected'
  | 'closed';

export type DocumentStatus = 'missing' | 'uploaded' | 'in_review' | 'approved' | 'rejected' | 'expired';

export type DocumentKind =
  | 'passport'
  | 'high_school'
  | 'transcript'
  | 'language'
  | 'photo'
  | 'financial'
  | 'other';

export type TaskStatus = 'open' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high';
export type TaskKind = 'follow_up' | 'document' | 'deadline' | 'appointment' | 'review';

export type StudentStage =
  | 'inquiry'
  | 'onboarding'
  | 'documents'
  | 'applications'
  | 'visa'
  | 'enrolled'
  | 'inactive';

export type AppointmentMode = 'online' | 'in_person' | 'phone';
export type AppointmentStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled';
export type ThreadStatus = 'open' | 'archived';

export type PermissionKey =
  | 'students.view_all'
  | 'students.assign'
  | 'applications.review'
  | 'documents.verify'
  | 'applications.update_status'
  | 'tasks.manage'
  | 'reports.view'
  | 'catalog.manage'
  | 'workflow.manage'
  | 'staff.manage'
  | 'agency.manage';

export interface User {
  id: string;
  role: Role;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  locale: LocaleCode;
  avatarSeed: string;
  title?: string;
  createdAt: string;
}

export interface ConsentState {
  terms: boolean;
  privacy: boolean;
  marketing: boolean;
  dataSharing: boolean;
  updatedAt?: string;
}

export interface Student {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  nationality: string;
  countryOfResidence: string;
  city: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'unspecified';
  passportNumber?: string;
  stage: StudentStage;
  assignedStaffId?: string;
  destinations: Destination[];
  degreeLevel: DegreeLevel;
  fields: string[];
  studyLanguage: StudyLanguage;
  budgetUsd?: number;
  academic: {
    highSchool: string;
    graduationYear: number;
    gpa: string;
    gpaScale: string;
    diplomaType: string;
    languageTests: { name: string; score: string; year: number }[];
  };
  consents: ConsentState;
  completion: number;
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
  source: 'website' | 'whatsapp' | 'referral' | 'walk_in' | 'fair';
}

export interface StaffMember {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  role: 'staff' | 'admin';
  specialties: string[];
  languages: string[];
  office: string;
  capacity: number;
  joinedAt: string;
  active: boolean;
}

export interface University {
  id: string;
  name: string;
  nameAr: string;
  shortName: string;
  city: string;
  country: string;
  destination: Destination;
  logo: string;
  website: string;
  tuitionFromUsd: number;
  programCount: number;
  summary: string;
  summaryAr: string;
  studyLanguages: StudyLanguage[];
  intakes: string[];
  accreditations: string[];
  facilities: string[];
  published: boolean;
}

export interface Program {
  id: string;
  universityId: string;
  name: string;
  nameAr: string;
  faculty: string;
  facultyAr: string;
  degree: DegreeLevel;
  durationYears: number;
  language: StudyLanguage;
  tuitionFromUsd: number;
  intakes: string[];
  published: boolean;
}

export interface Requirement {
  id: string;
  labelKey: string;
  descriptionKey?: string;
  kind: DocumentKind | 'academic' | 'fee';
  required: boolean;
  appliesTo: DegreeLevel[];
  active: boolean;
}

export interface WorkflowStatus {
  key: ApplicationStatusKey;
  label: string;
  labelAr: string;
  tone: 'neutral' | 'info' | 'brand' | 'accent' | 'teal' | 'success' | 'danger';
  order: number;
  active: boolean;
  isTerminal: boolean;
  description: string;
}

export interface TimelineEvent {
  id: string;
  applicationId: string;
  at: string;
  actorId: string;
  actorRole: Role | 'system';
  kind:
    | 'created'
    | 'submitted'
    | 'status_changed'
    | 'document_requested'
    | 'document_reviewed'
    | 'note'
    | 'message'
    | 'offer'
    | 'decision';
  statusFrom?: ApplicationStatusKey;
  statusTo?: ApplicationStatusKey;
  note?: string;
}

export interface InternalNote {
  id: string;
  applicationId?: string;
  studentId: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface Application {
  id: string;
  code: string;
  studentId: string;
  programId: string;
  universityId: string;
  intake: string;
  status: ApplicationStatusKey;
  priority: TaskPriority;
  assignedStaffId?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  decisionAt?: string;
  offer?: {
    tuitionUsd: number;
    scholarshipPercent: number;
    depositUsd: number;
    expiresAt: string;
  };
  notes?: string;
  feePaid: boolean;
  missingRequirementIds: string[];
}

export interface DocumentRecord {
  id: string;
  studentId: string;
  applicationId?: string;
  kind: DocumentKind;
  title: string;
  fileName: string;
  fileType: string;
  sizeBytes: number;
  status: DocumentStatus;
  required: boolean;
  uploadedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNote?: string;
  expiresAt?: string;
  localUri?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  kind: TaskKind;
  status: TaskStatus;
  priority: TaskPriority;
  dueAt: string;
  assigneeId: string;
  createdBy: string;
  studentId?: string;
  applicationId?: string;
  completedAt?: string;
}

export interface Appointment {
  id: string;
  title: string;
  studentId: string;
  staffId: string;
  mode: AppointmentMode;
  status: AppointmentStatus;
  startsAt: string;
  durationMinutes: number;
  location?: string;
  notes?: string;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  senderRole: Role;
  body: string;
  createdAt: string;
  attachment?: { name: string; kind: 'document' | 'image'; documentId?: string };
  readBy: string[];
}

export interface Thread {
  id: string;
  subject: string;
  studentId: string;
  staffId: string;
  status: ThreadStatus;
  lastMessageAt: string;
  unreadFor: string[];
}

export interface AppNotification {
  id: string;
  accountId: string;
  title: string;
  body: string;
  kind: 'application' | 'document' | 'task' | 'message' | 'appointment' | 'system';
  createdAt: string;
  read: boolean;
  href?: string;
}

export interface AuditEvent {
  id: string;
  at: string;
  actorId: string;
  actorName: string;
  action: string;
  entity: 'application' | 'document' | 'student' | 'task' | 'staff' | 'config';
  entityId: string;
  detail?: string;
}

export interface RoleConfig {
  key: 'admin' | 'staff';
  label: string;
  labelAr: string;
  permissions: PermissionKey[];
  system: boolean;
}

export interface Office {
  id: string;
  name: string;
  nameAr: string;
  city: string;
  country: string;
  phone: string;
  address: string;
}

export interface AgencySettings {
  legalName: string;
  displayName: string;
  tagline: string;
  email: string;
  phone: string;
  whatsapp: string;
  website: string;
  foundedYear: number;
  workingHours: string;
  currency: 'USD';
  defaultIntake: string;
  languages: LocaleCode[];
  offices: Office[];
}

export interface Session {
  userId: string;
  role: Role;
  studentId?: string;
  staffId?: string;
  isDemo: boolean;
  signedInAt: string;
}

export interface DbShape {
  version: number;
  users: User[];
  students: Student[];
  staff: StaffMember[];
  universities: University[];
  programs: Program[];
  requirements: Requirement[];
  statuses: WorkflowStatus[];
  applications: Application[];
  documents: DocumentRecord[];
  tasks: Task[];
  appointments: Appointment[];
  threads: Thread[];
  messages: Message[];
  notifications: AppNotification[];
  audit: AuditEvent[];
  notes: InternalNote[];
  roles: RoleConfig[];
  agency: AgencySettings;
  savedUniversityIds: Record<string, string[]>;
}
