import type {
  AgencySettings,
  AppNotification,
  Application,
  Appointment,
  AuditEvent,
  DbShape,
  DocumentRecord,
  InternalNote,
  Message,
  Program,
  Requirement,
  RoleConfig,
  StaffMember,
  Student,
  Task,
  Thread,
  University,
  User,
  WorkflowStatus,
} from '@/domain/types';

const now = Date.now();
const DAY = 86_400_000;
const iso = (offsetDays: number, offsetHours = 0) =>
  new Date(now + offsetDays * DAY + offsetHours * 3_600_000).toISOString();

const INTAKE_SPRING = 'Spring 2027';
const INTAKE_FALL = 'Fall 2027';

const universitySeed: University[] = [
  {
    id: 'uni_gelisim',
    name: 'Istanbul Gelisim University',
    nameAr: 'جامعة إسطنبول جيليشيم',
    shortName: 'Gelisim',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'gelisim',
    website: 'https://www.gelisim.edu.tr',
    tuitionFromUsd: 3500,
    programCount: 219,
    summary:
      'Istanbul private university listed in the agency catalog with 219 published programs across engineering, health and social sciences.',
    summaryAr:
      'جامعة خاصة في إسطنبول مدرجة في دليل الوكالة بـ 219 تخصصًا منشورًا في الهندسة والعلوم الصحية والاجتماعية.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_altinbas',
    name: 'Altınbaş University',
    nameAr: 'جامعة التن باش',
    shortName: 'Altınbaş',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'altinbas',
    website: 'https://www.altinbas.edu.tr',
    tuitionFromUsd: 3500,
    programCount: 87,
    summary: 'Istanbul private university with 87 programs in the agency catalog, taught in English and Turkish.',
    summaryAr: 'جامعة خاصة في إسطنبول تقدم 87 برنامجًا في دليل الوكالة باللغتين الإنجليزية والتركية.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_uskudar',
    name: 'Üsküdar University',
    nameAr: 'جامعة اسكوادر',
    shortName: 'Üsküdar',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'uskudar',
    website: 'https://www.uskudar.edu.tr',
    tuitionFromUsd: 3200,
    programCount: 194,
    summary:
      'Istanbul private university with a broad health and social sciences catalog, 194 programs listed in the catalog.',
    summaryAr: 'جامعة خاصة في إسطنبول بسجل واسع في العلوم الصحية والاجتماعية، 194 برنامجًا في دليل الوكالة.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_okan',
    name: 'Istanbul Okan University',
    nameAr: 'جامعة اسطنبول أوكان',
    shortName: 'Okan',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'okan',
    website: 'https://www.okan.edu.tr',
    tuitionFromUsd: 4400,
    programCount: 117,
    summary: 'Istanbul private university with 117 listed programs and a large English-taught offering.',
    summaryAr: 'جامعة خاصة في إسطنبول بـ 117 برنامجًا وعدد كبير من البرامج التي تُدرّس بالإنجليزية.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_istinye',
    name: 'Istinye University',
    nameAr: 'جامعة استينيا',
    shortName: 'Istinye',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'istinye',
    website: 'https://www.istinye.edu.tr',
    tuitionFromUsd: 4622,
    programCount: 171,
    summary: 'Istanbul private university with 171 programs listed in the catalog, strong in health sciences.',
    summaryAr: 'جامعة خاصة في إسطنبول بـ 171 برنامجًا في دليل الوكالة، قوية في العلوم الصحية.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_medipol',
    name: 'Istanbul Medipol University',
    nameAr: 'جامعة ميديبول',
    shortName: 'Medipol',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'medipol',
    website: 'https://www.medipol.edu.tr',
    tuitionFromUsd: 3600,
    programCount: 75,
    summary: 'Istanbul private university with 75 listed programs, focused on health and applied sciences.',
    summaryAr: 'جامعة خاصة في إسطنبول بـ 75 برنامجًا، تركز على العلوم الصحية والتطبيقية.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_isik',
    name: 'Işık University',
    nameAr: 'جامعة ايشك',
    shortName: 'Işık',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'isik',
    website: 'https://www.isikun.edu.tr',
    tuitionFromUsd: 3600,
    programCount: 69,
    summary: 'Istanbul private university with 69 programs listed in the catalog, English-taught engineering and arts.',
    summaryAr: 'جامعة خاصة في إسطنبول بـ 69 برنامجًا، هندسة وفنون تُدرّس بالإنجليزية.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_bilgi',
    name: 'Istanbul Bilgi University',
    nameAr: 'جامعة اسطنبول بيلجي',
    shortName: 'Bilgi',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'bilgi',
    website: 'https://www.bilgi.edu.tr',
    tuitionFromUsd: 6204,
    programCount: 150,
    summary: 'Istanbul private university with 150 programs listed in the catalog, known for social sciences and law.',
    summaryAr: 'جامعة خاصة في إسطنبول بـ 150 برنامجًا، معروفة بالعلوم الاجتماعية والقانون.',
    studyLanguages: ['english', 'turkish'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
  {
    id: 'uni_ozyegin',
    name: 'Özyeğin University',
    nameAr: 'جامعة اوزيجين',
    shortName: 'Özyeğin',
    city: 'Istanbul',
    country: 'Türkiye',
    destination: 'turkiye',
    logo: 'ozyegin',
    website: 'https://www.ozyegin.edu.tr',
    tuitionFromUsd: 8400,
    programCount: 65,
    summary: 'Istanbul private university with 65 programs listed in the catalog, English-taught undergraduate focus.',
    summaryAr: 'جامعة خاصة في إسطنبول بـ 65 برنامجًا، تركيز على المرحلة الجامعية بالإنجليزية.',
    studyLanguages: ['english'],
    intakes: [INTAKE_SPRING, INTAKE_FALL],
    accreditations: [],
    facilities: [],
    published: true,
  },
];

type ProgramSeed = [universityId: string, name: string, nameAr: string, faculty: string, facultyAr: string, degree: Program['degree'], years: number, language: Program['language']];

const programSeed: ProgramSeed[] = [
  ['uni_gelisim', 'Computer Engineering', 'هندسة الكومبيوتر', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_gelisim', 'Software Engineering', 'هندسة البرمجيات', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_gelisim', 'Civil Engineering', 'هندسة مدنية', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_gelisim', 'Business Administration', 'إدارة الأعمال', 'Economics and Administrative Sciences', 'العلوم الاقتصادية والإدارية', 'bachelor', 4, 'english'],
  ['uni_gelisim', 'Psychology', 'علم النفس', 'Social Sciences', 'العلوم الاجتماعية', 'bachelor', 4, 'english'],
  ['uni_gelisim', 'Architecture', 'العمارة', 'Architecture', 'العمارة', 'bachelor', 4, 'english'],
  ['uni_altinbas', 'Software Engineering', 'هندسة البرمجيات', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_altinbas', 'Electrical and Electronics Engineering', 'هندسة كهربائية وإلكترونية', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_altinbas', 'Business Administration', 'إدارة الأعمال', 'Business', 'إدارة الأعمال', 'bachelor', 4, 'english'],
  ['uni_altinbas', 'International Trade and Business', 'التجارة الدولية والأعمال', 'Business', 'إدارة الأعمال', 'bachelor', 4, 'english'],
  ['uni_altinbas', 'Management Information Systems', 'نظم المعلومات الإدارية', 'Business', 'إدارة الأعمال', 'master', 2, 'english'],
  ['uni_uskudar', 'Psychology', 'علم النفس', 'Humanities and Social Sciences', 'العلوم الإنسانية والاجتماعية', 'bachelor', 4, 'english'],
  ['uni_uskudar', 'Nursing', 'التمريض', 'Health Sciences', 'العلوم الصحية', 'bachelor', 4, 'english'],
  ['uni_uskudar', 'Physiotherapy and Rehabilitation', 'العلاج الطبيعي وإعادة التأهيل', 'Health Sciences', 'العلوم الصحية', 'bachelor', 4, 'turkish'],
  ['uni_uskudar', 'Computer Engineering', 'هندسة الكومبيوتر', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_uskudar', 'Political Science and Public Administration', 'العلوم السياسية والإدارة العامة', 'Economics and Administrative Sciences', 'العلوم الاقتصادية والإدارية', 'bachelor', 4, 'english'],
  ['uni_okan', 'Software Engineering', 'هندسة البرمجيات', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_okan', 'Mechatronics Engineering', 'هندسة الميكاترونكس', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_okan', 'Business Administration', 'إدارة الأعمال', 'Business and Management', 'إدارة الأعمال', 'bachelor', 4, 'english'],
  ['uni_okan', 'Master of Business Administration', 'ماجستير إدارة الأعمال', 'Business and Management', 'إدارة الأعمال', 'master', 2, 'english'],
  ['uni_okan', 'Nutrition and Dietetics', 'التغذية والحمية', 'Health Sciences', 'العلوم الصحية', 'bachelor', 4, 'english'],
  ['uni_istinye', 'Computer Engineering', 'هندسة الكومبيوتر', 'Engineering and Natural Sciences', 'الهندسة والعلوم الطبيعية', 'bachelor', 4, 'english'],
  ['uni_istinye', 'Medicine', 'الطب البشري', 'Medicine', 'الطب', 'bachelor', 6, 'english'],
  ['uni_istinye', 'Pharmacy', 'الصيدلة', 'Pharmacy', 'الصيدلة', 'bachelor', 5, 'english'],
  ['uni_istinye', 'Turkish Language Preparatory', 'المدرسة التحضيرية للغة التركية', 'Language Preparatory', 'السنة التحضيرية للغات', 'foundation', 1, 'turkish'],
  ['uni_istinye', 'International Relations', 'العلاقات الدولية', 'Social Sciences', 'العلوم الاجتماعية', 'master', 2, 'english'],
  ['uni_medipol', 'Dentistry', 'طب الأسنان', 'Dentistry', 'طب الأسنان', 'bachelor', 5, 'english'],
  ['uni_medipol', 'Nutrition and Dietetics', 'التغذية والحمية', 'Health Sciences', 'العلوم الصحية', 'bachelor', 4, 'english'],
  ['uni_medipol', 'Computer Engineering', 'هندسة الكومبيوتر', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_medipol', 'Physiotherapy and Rehabilitation', 'العلاج الطبيعي وإعادة التأهيل', 'Health Sciences', 'العلوم الصحية', 'bachelor', 4, 'english'],
  ['uni_medipol', 'Health Management', 'إدارة الصحة', 'Health Sciences', 'العلوم الصحية', 'master', 2, 'english'],
  ['uni_isik', 'Computer Engineering', 'هندسة الكومبيوتر', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_isik', 'Industrial Engineering', 'الهندسة الصناعية', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_isik', 'Architecture', 'العمارة', 'Architecture', 'العمارة', 'bachelor', 4, 'english'],
  ['uni_isik', 'Visual Communication Design', 'تصميم الاتصال المرئي', 'Arts and Design', 'الفنون والتصميم', 'bachelor', 4, 'english'],
  ['uni_bilgi', 'Management Information Systems', 'نظم المعلومات الإدارية', 'Business', 'إدارة الأعمال', 'master', 2, 'english'],
  ['uni_bilgi', 'International Relations', 'العلاقات الدولية', 'Social Sciences', 'العلوم الاجتماعية', 'master', 2, 'english'],
  ['uni_bilgi', 'Law', 'القانون', 'Law', 'القانون', 'bachelor', 4, 'turkish'],
  ['uni_bilgi', 'Radio Television and Cinema', 'راديو وتلفزيون وسينما', 'Communication', 'الإعلام والاتصال', 'bachelor', 4, 'english'],
  ['uni_bilgi', 'Marketing', 'التسويق', 'Business', 'إدارة الأعمال', 'bachelor', 4, 'english'],
  ['uni_ozyegin', 'Architecture', 'العمارة', 'Architecture and Design', 'العمارة والتصميم', 'bachelor', 4, 'english'],
  ['uni_ozyegin', 'Computer Science', 'علوم الحاسوب', 'Engineering', 'الهندسة', 'bachelor', 4, 'english'],
  ['uni_ozyegin', 'Industrial Design', 'التصميم الصناعي', 'Architecture and Design', 'العمارة والتصميم', 'bachelor', 4, 'english'],
  ['uni_ozyegin', 'Business Administration', 'إدارة الأعمال', 'Business', 'إدارة الأعمال', 'bachelor', 4, 'english'],
  ['uni_ozyegin', 'Aviation Management', 'إدارة الطيران', 'Aviation', 'الطيران', 'bachelor', 4, 'english'],
];

const programs: Program[] = programSeed.map((p, index) => ({
  id: `prg_${String(index + 1).padStart(2, '0')}`,
  universityId: p[0],
  name: p[1],
  nameAr: p[2],
  faculty: p[3],
  facultyAr: p[4],
  degree: p[5],
  durationYears: p[6],
  language: p[7],
  tuitionFromUsd: universitySeed.find((u) => u.id === p[0])!.tuitionFromUsd,
  intakes: [INTAKE_SPRING, INTAKE_FALL],
  published: true,
}));

const requirements: Requirement[] = [
  { id: 'req_passport', labelKey: 'requirements.passport', descriptionKey: 'requirements.passportHelp', kind: 'passport', required: true, appliesTo: ['foundation', 'associate', 'bachelor', 'master', 'phd'], active: true },
  { id: 'req_high_school', labelKey: 'requirements.highSchool', descriptionKey: 'requirements.highSchoolHelp', kind: 'high_school', required: true, appliesTo: ['foundation', 'associate', 'bachelor'], active: true },
  { id: 'req_transcript', labelKey: 'requirements.transcript', descriptionKey: 'requirements.transcriptHelp', kind: 'transcript', required: true, appliesTo: ['associate', 'bachelor', 'master', 'phd'], active: true },
  { id: 'req_language', labelKey: 'requirements.language', descriptionKey: 'requirements.languageHelp', kind: 'language', required: false, appliesTo: ['bachelor', 'master', 'phd'], active: true },
  { id: 'req_photo', labelKey: 'requirements.photo', descriptionKey: 'requirements.photoHelp', kind: 'photo', required: true, appliesTo: ['foundation', 'associate', 'bachelor', 'master', 'phd'], active: true },
  { id: 'req_financial', labelKey: 'requirements.financial', descriptionKey: 'requirements.financialHelp', kind: 'financial', required: false, appliesTo: ['master', 'phd'], active: true },
];

const statuses: WorkflowStatus[] = [
  { key: 'draft', label: 'Draft', labelAr: 'مسودة', tone: 'neutral', order: 1, active: true, isTerminal: false, description: 'Application started, not submitted yet.' },
  { key: 'submitted', label: 'Submitted', labelAr: 'تم الإرسال', tone: 'info', order: 2, active: true, isTerminal: false, description: 'Sent to the agency for review.' },
  { key: 'under_review', label: 'Under review', labelAr: 'قيد المراجعة', tone: 'accent', order: 3, active: true, isTerminal: false, description: 'Advisor is reviewing the file.' },
  { key: 'awaiting_documents', label: 'Awaiting documents', labelAr: 'بانتظار المستندات', tone: 'brand', order: 4, active: true, isTerminal: false, description: 'Student action required before review continues.' },
  { key: 'decision_pending', label: 'Decision pending', labelAr: 'بانتظار القرار', tone: 'teal', order: 5, active: true, isTerminal: false, description: 'Submitted to the university, waiting for the decision.' },
  { key: 'offer', label: 'Offer received', labelAr: 'تم استلام العرض', tone: 'success', order: 6, active: true, isTerminal: false, description: 'University issued an offer.' },
  { key: 'accepted', label: 'Accepted', labelAr: 'مقبول', tone: 'success', order: 7, active: true, isTerminal: true, description: 'Offer accepted and registration in progress.' },
  { key: 'rejected', label: 'Not successful', labelAr: 'غير مقبول', tone: 'danger', order: 8, active: true, isTerminal: true, description: 'University did not offer a place.' },
  { key: 'closed', label: 'Closed', labelAr: 'مغلق', tone: 'neutral', order: 9, active: true, isTerminal: true, description: 'Application closed without further action.' },
];

const roles: RoleConfig[] = [
  {
    key: 'admin',
    label: 'Administrator',
    labelAr: 'مدير',
    permissions: ['students.view_all', 'students.assign', 'applications.review', 'documents.verify', 'applications.update_status', 'tasks.manage', 'reports.view', 'catalog.manage', 'workflow.manage', 'staff.manage', 'agency.manage'],
    system: true,
  },
  {
    key: 'staff',
    label: 'Counselor',
    labelAr: 'مستشار',
    permissions: ['students.view_all', 'applications.review', 'documents.verify', 'applications.update_status', 'tasks.manage'],
    system: false,
  },
];

const agency: AgencySettings = {
  legalName: 'Your Agency',
  displayName: 'Your Agency',
  tagline: 'Study in Türkiye and Northern Cyprus',
  email: 'info@example.com',
  phone: '+1 202 555 0100',
  whatsapp: '+1 202 555 0100',
  website: 'https://example.com',
  foundedYear: 2016,
  workingHours: 'Mon–Sat, 09:00–18:00 (GMT+2)',
  currency: 'USD',
  defaultIntake: INTAKE_FALL,
  languages: ['en', 'ar'],
  offices: [
    { id: 'off_nicosia', name: 'Head office', nameAr: 'المقر الرئيسي', city: 'Nicosia', country: 'Northern Cyprus', phone: '+1 202 555 0100', address: 'Nicosia, Northern Cyprus' },
    { id: 'off_istanbul', name: 'Türkiye branch', nameAr: 'فرع تركيا', city: 'Istanbul', country: 'Türkiye', phone: '+1 202 555 0100', address: 'Istanbul, Türkiye' },
    { id: 'off_riyadh', name: 'Saudi Arabia branch', nameAr: 'فرع السعودية', city: 'Riyadh', country: 'Saudi Arabia', phone: '+1 202 555 0100', address: 'Riyadh, Saudi Arabia' },
  ],
};

interface StudentSeed {
  id: string;
  first: string;
  last: string;
  nationality: string;
  country: string;
  city: string;
  dob: string;
  gender: Student['gender'];
  stage: Student['stage'];
  staffId?: string;
  degree: Student['degreeLevel'];
  fields: string[];
  language: Student['studyLanguage'];
  destinations: Student['destinations'];
  highSchool: string;
  graduationYear: number;
  gpa: string;
  gpaScale: string;
  source: Student['source'];
  phone: string;
  budget: number;
  completion: number;
  createdDaysAgo: number;
  lastActivityDaysAgo: number;
  tests?: { name: string; score: string; year: number }[];
}

const studentSeeds: StudentSeed[] = [
  { id: 'stu_01', first: 'Yara', last: 'Mansour', nationality: 'Egypt', country: 'Egypt', city: 'Cairo', dob: '2007-04-18', gender: 'female', stage: 'applications', staffId: 'stf_01', degree: 'bachelor', fields: ['Computer Engineering', 'Software Engineering'], language: 'english', destinations: ['turkiye'], highSchool: 'Cairo English School', graduationYear: 2026, gpa: '88', gpaScale: '100', source: 'website', phone: '+20 100 442 8817', budget: 6000, completion: 92, createdDaysAgo: 54, lastActivityDaysAgo: 1, tests: [{ name: 'IELTS', score: '6.5', year: 2026 }] },
  { id: 'stu_02', first: 'Mohamed', last: 'Al-Sayed', nationality: 'Egypt', country: 'Egypt', city: 'Alexandria', dob: '2003-09-02', gender: 'male', stage: 'visa', staffId: 'stf_02', degree: 'master', fields: ['Management Information Systems'], language: 'english', destinations: ['turkiye'], highSchool: 'Alexandria STEM School', graduationYear: 2021, gpa: '3.4', gpaScale: '4', source: 'referral', phone: '+20 122 771 3094', budget: 9000, completion: 100, createdDaysAgo: 96, lastActivityDaysAgo: 3, tests: [{ name: 'TOEFL', score: '92', year: 2025 }] },
  { id: 'stu_03', first: 'Fatima', last: 'Al-Zahra', nationality: 'Saudi Arabia', country: 'Saudi Arabia', city: 'Riyadh', dob: '2007-01-27', gender: 'female', stage: 'applications', staffId: 'stf_01', degree: 'bachelor', fields: ['Architecture'], language: 'english', destinations: ['turkiye'], highSchool: 'Riyadh Schools', graduationYear: 2026, gpa: '94', gpaScale: '100', source: 'whatsapp', phone: '+966 55 214 9083', budget: 12000, completion: 78, createdDaysAgo: 33, lastActivityDaysAgo: 2 },
  { id: 'stu_04', first: 'Bilal', last: 'Hossain', nationality: 'Bangladesh', country: 'Bangladesh', city: 'Dhaka', dob: '2005-11-11', gender: 'male', stage: 'documents', staffId: 'stf_04', degree: 'bachelor', fields: ['Software Engineering'], language: 'english', destinations: ['turkiye'], highSchool: 'Notre Dame College Dhaka', graduationYear: 2024, gpa: '4.6', gpaScale: '5', source: 'walk_in', phone: '+880 171 226 5510', budget: 5000, completion: 64, createdDaysAgo: 21, lastActivityDaysAgo: 5 },
  { id: 'stu_05', first: 'Nour', last: 'Khalil', nationality: 'Jordan', country: 'Jordan', city: 'Amman', dob: '2006-06-30', gender: 'female', stage: 'enrolled', staffId: 'stf_02', degree: 'bachelor', fields: ['Psychology'], language: 'english', destinations: ['turkiye'], highSchool: 'King’s Academy Amman', graduationYear: 2025, gpa: '3.8', gpaScale: '4', source: 'fair', phone: '+962 79 884 1123', budget: 7000, completion: 100, createdDaysAgo: 140, lastActivityDaysAgo: 9, tests: [{ name: 'IELTS', score: '7.0', year: 2025 }] },
  { id: 'stu_06', first: 'Ahmed', last: 'Toure', nationality: 'Mali', country: 'Mali', city: 'Bamako', dob: '2006-02-14', gender: 'male', stage: 'applications', staffId: 'stf_04', degree: 'foundation', fields: ['Turkish Language Preparatory'], language: 'turkish', destinations: ['turkiye'], highSchool: 'Lycée Français de Bamako', graduationYear: 2025, gpa: '12', gpaScale: '20', source: 'website', phone: '+223 76 12 44 90', budget: 3500, completion: 71, createdDaysAgo: 18, lastActivityDaysAgo: 1 },
  { id: 'stu_07', first: 'Salma', last: 'Idrissi', nationality: 'Morocco', country: 'Morocco', city: 'Casablanca', dob: '2002-08-21', gender: 'female', stage: 'applications', staffId: 'stf_02', degree: 'master', fields: ['International Relations'], language: 'english', destinations: ['turkiye'], highSchool: 'Lycée Mohammed V', graduationYear: 2020, gpa: '15', gpaScale: '20', source: 'website', phone: '+212 661 208 447', budget: 8000, completion: 86, createdDaysAgo: 48, lastActivityDaysAgo: 6, tests: [{ name: 'IELTS', score: '6.5', year: 2024 }] },
  { id: 'stu_08', first: 'Hamza', last: 'Yildiz', nationality: 'Iraq', country: 'Iraq', city: 'Erbil', dob: '2006-12-05', gender: 'male', stage: 'applications', staffId: 'stf_04', degree: 'bachelor', fields: ['Dentistry'], language: 'english', destinations: ['turkiye'], highSchool: 'Erbil International School', graduationYear: 2025, gpa: '97', gpaScale: '100', source: 'referral', phone: '+964 751 340 2210', budget: 15000, completion: 88, createdDaysAgo: 40, lastActivityDaysAgo: 2 },
  { id: 'stu_09', first: 'Layla', last: 'Nasser', nationality: 'Lebanon', country: 'Lebanon', city: 'Tripoli', dob: '2007-03-09', gender: 'female', stage: 'onboarding', staffId: 'stf_01', degree: 'bachelor', fields: ['Nutrition and Dietetics'], language: 'english', destinations: ['turkiye'], highSchool: 'Tripoli Evangelical School', graduationYear: 2026, gpa: '85', gpaScale: '100', source: 'whatsapp', phone: '+961 71 558 204', budget: 6500, completion: 42, createdDaysAgo: 7, lastActivityDaysAgo: 0 },
];

const users: User[] = [
  { id: 'usr_admin_01', role: 'admin', firstName: 'Rania', lastName: 'Aziz', email: 'admin@example.com', phone: '+1 202 555 0101', locale: 'en', avatarSeed: 'RA', title: 'Agency Administrator', createdAt: iso(-1200) },
  { id: 'usr_stf_01', role: 'staff', firstName: 'Layla', lastName: 'Haddad', email: 'layla@example.com', phone: '+1 202 555 0102', locale: 'en', avatarSeed: 'LH', title: 'Senior Admissions Counselor', createdAt: iso(-900) },
  { id: 'usr_stf_02', role: 'staff', firstName: 'Omar', lastName: 'Barakat', email: 'omar@example.com', phone: '+1 202 555 0103', locale: 'ar', avatarSeed: 'OB', title: 'Admissions Counselor', createdAt: iso(-760) },
  { id: 'usr_stf_03', role: 'staff', firstName: 'Sana', lastName: 'Qureshi', email: 'sana@example.com', phone: '+1 202 555 0104', locale: 'en', avatarSeed: 'SQ', title: 'Documents Officer', createdAt: iso(-640) },
  { id: 'usr_stf_04', role: 'staff', firstName: 'Yusuf', lastName: 'Kaya', email: 'yusuf@example.com', phone: '+1 202 555 0105', locale: 'en', avatarSeed: 'YK', title: 'Admissions Counselor', createdAt: iso(-520) },
  ...studentSeeds.map((s, i) => ({
    id: `usr_${s.id}`,
    role: 'student' as const,
    firstName: s.first,
    lastName: s.last,
    email: `${s.first.toLowerCase()}.${s.last.toLowerCase().replace(/[^a-z]/g, '')}@example.com`,
    phone: s.phone,
    locale: (i % 3 === 0 ? 'ar' : 'en') as User['locale'],
    avatarSeed: `${s.first[0]}${s.last[0]}`,
    createdAt: iso(-s.createdDaysAgo),
  })),
];

const staff: StaffMember[] = [
  { id: 'stf_01', userId: 'usr_stf_01', firstName: 'Layla', lastName: 'Haddad', email: 'layla@example.com', phone: '+1 202 555 0102', title: 'Senior Admissions Counselor', role: 'staff', specialties: ['Türkiye admissions', 'Engineering', 'Architecture'], languages: ['Arabic', 'English'], office: 'Istanbul', capacity: 40, joinedAt: iso(-900), active: true },
  { id: 'stf_02', userId: 'usr_stf_02', firstName: 'Omar', lastName: 'Barakat', email: 'omar@example.com', phone: '+1 202 555 0103', title: 'Admissions Counselor', role: 'staff', specialties: ['Master’s admissions', 'Social sciences'], languages: ['Arabic', 'English'], office: 'Nicosia', capacity: 35, joinedAt: iso(-760), active: true },
  { id: 'stf_03', userId: 'usr_stf_03', firstName: 'Sana', lastName: 'Qureshi', email: 'sana@example.com', phone: '+1 202 555 0104', title: 'Documents Officer', role: 'staff', specialties: ['Document verification', 'Residency files'], languages: ['English', 'Urdu'], office: 'Istanbul', capacity: 50, joinedAt: iso(-640), active: true },
  { id: 'stf_04', userId: 'usr_stf_04', firstName: 'Yusuf', lastName: 'Kaya', email: 'yusuf@example.com', phone: '+1 202 555 0105', title: 'Admissions Counselor', role: 'staff', specialties: ['Health sciences', 'Turkish preparatory'], languages: ['Turkish', 'English'], office: 'Istanbul', capacity: 30, joinedAt: iso(-520), active: true },
  { id: 'stf_05', userId: 'usr_admin_01', firstName: 'Rania', lastName: 'Aziz', email: 'admin@example.com', phone: '+1 202 555 0101', title: 'Agency Administrator', role: 'admin', specialties: ['Operations', 'Compliance'], languages: ['Arabic', 'English'], office: 'Nicosia', capacity: 20, joinedAt: iso(-1200), active: true },
];

const students: Student[] = studentSeeds.map((s) => ({
  id: s.id,
  userId: `usr_${s.id}`,
  firstName: s.first,
  lastName: s.last,
  email: users.find((u) => u.id === `usr_${s.id}`)!.email,
  phone: s.phone,
  whatsapp: s.phone,
  nationality: s.nationality,
  countryOfResidence: s.country,
  city: s.city,
  dateOfBirth: s.dob,
  gender: s.gender,
  passportNumber: s.completion > 70 ? `P${String(4000000 + Number(s.id.slice(4)) * 13711)}` : undefined,
  stage: s.stage,
  assignedStaffId: s.staffId,
  destinations: s.destinations,
  degreeLevel: s.degree,
  fields: s.fields,
  studyLanguage: s.language,
  budgetUsd: s.budget,
  academic: {
    highSchool: s.highSchool,
    graduationYear: s.graduationYear,
    gpa: s.gpa,
    gpaScale: s.gpaScale,
    diplomaType: s.degree === 'master' ? 'Bachelor degree' : 'Secondary school diploma',
    languageTests: s.tests ?? [],
  },
  consents: { terms: true, privacy: true, marketing: s.stage !== 'inquiry', dataSharing: true, updatedAt: iso(-s.createdDaysAgo) },
  completion: s.completion,
  createdAt: iso(-s.createdDaysAgo),
  updatedAt: iso(-s.lastActivityDaysAgo),
  lastActivityAt: iso(-s.lastActivityDaysAgo, -3),
  source: s.source,
}));

interface AppSeed {
  id: string;
  studentId: string;
  programId: string;
  intake: string;
  status: Application['status'];
  staffId?: string;
  priority: Application['priority'];
  createdDaysAgo: number;
  updatedDaysAgo: number;
  submittedDaysAgo?: number;
  decisionDaysAgo?: number;
  offer?: Application['offer'];
  feePaid: boolean;
  missing?: string[];
}

const appSeeds: AppSeed[] = [
  { id: 'app_01', studentId: 'stu_01', programId: 'prg_01', intake: INTAKE_FALL, status: 'under_review', staffId: 'stf_01', priority: 'high', createdDaysAgo: 26, updatedDaysAgo: 1, submittedDaysAgo: 24, feePaid: true },
  { id: 'app_02', studentId: 'stu_01', programId: 'prg_17', intake: INTAKE_FALL, status: 'awaiting_documents', staffId: 'stf_01', priority: 'normal', createdDaysAgo: 18, updatedDaysAgo: 2, submittedDaysAgo: 16, feePaid: false, missing: ['req_passport', 'req_photo'] },
  { id: 'app_03', studentId: 'stu_01', programId: 'prg_22', intake: INTAKE_SPRING, status: 'draft', staffId: 'stf_01', priority: 'low', createdDaysAgo: 3, updatedDaysAgo: 1, feePaid: false },
  { id: 'app_04', studentId: 'stu_02', programId: 'prg_36', intake: INTAKE_SPRING, status: 'offer', staffId: 'stf_02', priority: 'high', createdDaysAgo: 62, updatedDaysAgo: 4, submittedDaysAgo: 58, decisionDaysAgo: 5, offer: { tuitionUsd: 6204, scholarshipPercent: 25, depositUsd: 1000, expiresAt: iso(12) }, feePaid: true },
  { id: 'app_05', studentId: 'stu_03', programId: 'prg_41', intake: INTAKE_FALL, status: 'decision_pending', staffId: 'stf_01', priority: 'high', createdDaysAgo: 22, updatedDaysAgo: 3, submittedDaysAgo: 20, feePaid: true },
  { id: 'app_06', studentId: 'stu_04', programId: 'prg_07', intake: INTAKE_FALL, status: 'submitted', staffId: 'stf_04', priority: 'normal', createdDaysAgo: 9, updatedDaysAgo: 1, submittedDaysAgo: 8, feePaid: false },
  { id: 'app_07', studentId: 'stu_05', programId: 'prg_12', intake: INTAKE_SPRING, status: 'accepted', staffId: 'stf_02', priority: 'normal', createdDaysAgo: 98, updatedDaysAgo: 12, submittedDaysAgo: 92, decisionDaysAgo: 20, offer: { tuitionUsd: 3200, scholarshipPercent: 40, depositUsd: 500, expiresAt: iso(20) }, feePaid: true },
  { id: 'app_08', studentId: 'stu_07', programId: 'prg_37', intake: INTAKE_FALL, status: 'rejected', staffId: 'stf_02', priority: 'normal', createdDaysAgo: 40, updatedDaysAgo: 8, submittedDaysAgo: 36, decisionDaysAgo: 8, feePaid: true },
  { id: 'app_09', studentId: 'stu_08', programId: 'prg_27', intake: INTAKE_FALL, status: 'under_review', staffId: 'stf_04', priority: 'high', createdDaysAgo: 31, updatedDaysAgo: 2, submittedDaysAgo: 29, feePaid: true },
  { id: 'app_10', studentId: 'stu_09', programId: 'prg_28', intake: INTAKE_FALL, status: 'awaiting_documents', staffId: 'stf_01', priority: 'normal', createdDaysAgo: 5, updatedDaysAgo: 1, submittedDaysAgo: 4, feePaid: false, missing: ['req_high_school', 'req_transcript', 'req_photo'] },
  { id: 'app_11', studentId: 'stu_06', programId: 'prg_25', intake: INTAKE_SPRING, status: 'submitted', staffId: 'stf_04', priority: 'normal', createdDaysAgo: 12, updatedDaysAgo: 2, submittedDaysAgo: 10, feePaid: true },
  { id: 'app_12', studentId: 'stu_02', programId: 'prg_20', intake: INTAKE_SPRING, status: 'closed', staffId: 'stf_02', priority: 'low', createdDaysAgo: 88, updatedDaysAgo: 30, submittedDaysAgo: 84, feePaid: true },
  { id: 'app_13', studentId: 'stu_03', programId: 'prg_06', intake: INTAKE_FALL, status: 'draft', staffId: 'stf_01', priority: 'low', createdDaysAgo: 6, updatedDaysAgo: 2, feePaid: false },
  { id: 'app_14', studentId: 'stu_04', programId: 'prg_29', intake: INTAKE_FALL, status: 'offer', staffId: 'stf_04', priority: 'normal', createdDaysAgo: 34, updatedDaysAgo: 6, submittedDaysAgo: 30, decisionDaysAgo: 7, offer: { tuitionUsd: 3600, scholarshipPercent: 15, depositUsd: 750, expiresAt: iso(9) }, feePaid: true },
];

const applications: Application[] = appSeeds.map((a) => {
  const program = programs.find((p) => p.id === a.programId)!;
  return {
    id: a.id,
    code: `SH-${a.id.slice(4)}-${program.universityId.slice(4, 7).toUpperCase()}`,
    studentId: a.studentId,
    programId: a.programId,
    universityId: program.universityId,
    intake: a.intake,
    status: a.status,
    priority: a.priority,
    assignedStaffId: a.staffId,
    createdAt: iso(-a.createdDaysAgo),
    updatedAt: iso(-a.updatedDaysAgo),
    submittedAt: a.submittedDaysAgo ? iso(-a.submittedDaysAgo) : undefined,
    decisionAt: a.decisionDaysAgo ? iso(-a.decisionDaysAgo) : undefined,
    offer: a.offer,
    feePaid: a.feePaid,
    missingRequirementIds: a.missing ?? [],
  };
});

interface DocSeed {
  studentId: string;
  applicationId?: string;
  kind: DocumentRecord['kind'];
  title: string;
  status: DocumentRecord['status'];
  required: boolean;
  uploadedDaysAgo?: number;
  reviewedDaysAgo?: number;
  reviewedBy?: string;
  note?: string;
  fileName?: string;
  size?: number;
}

const docSeeds: DocSeed[] = [
  { studentId: 'stu_01', kind: 'passport', title: 'Passport', status: 'rejected', required: true, uploadedDaysAgo: 12, reviewedDaysAgo: 11, reviewedBy: 'stf_03', note: 'Photo page is cropped. Upload the full page including the machine-readable zone.', fileName: 'passport-scan.jpg', size: 1_840_000 },
  { studentId: 'stu_01', kind: 'high_school', title: 'High school certificate', status: 'approved', required: true, uploadedDaysAgo: 24, reviewedDaysAgo: 22, reviewedBy: 'stf_03', fileName: 'high-school-certificate.pdf', size: 2_310_000 },
  { studentId: 'stu_01', kind: 'transcript', title: 'Transcript', status: 'approved', required: true, uploadedDaysAgo: 24, reviewedDaysAgo: 22, reviewedBy: 'stf_03', fileName: 'transcript-2026.pdf', size: 1_120_000 },
  { studentId: 'stu_01', kind: 'language', title: 'IELTS certificate', status: 'in_review', required: false, uploadedDaysAgo: 3, fileName: 'ielts-6.5.pdf', size: 640_000 },
  { studentId: 'stu_01', kind: 'photo', title: 'Biometric photo', status: 'missing', required: true },
  { studentId: 'stu_02', kind: 'passport', title: 'Passport', status: 'approved', required: true, uploadedDaysAgo: 60, reviewedDaysAgo: 58, reviewedBy: 'stf_03', fileName: 'passport.pdf', size: 2_040_000 },
  { studentId: 'stu_02', kind: 'transcript', title: 'Bachelor transcript', status: 'approved', required: true, uploadedDaysAgo: 60, reviewedDaysAgo: 57, reviewedBy: 'stf_03', fileName: 'bachelor-transcript.pdf', size: 3_220_000 },
  { studentId: 'stu_02', kind: 'language', title: 'TOEFL certificate', status: 'approved', required: false, uploadedDaysAgo: 59, reviewedDaysAgo: 57, reviewedBy: 'stf_03', fileName: 'toefl-92.pdf', size: 510_000 },
  { studentId: 'stu_02', kind: 'financial', title: 'Financial statement', status: 'uploaded', required: false, uploadedDaysAgo: 6, fileName: 'bank-statement.pdf', size: 920_000 },
  { studentId: 'stu_03', kind: 'passport', title: 'Passport', status: 'approved', required: true, uploadedDaysAgo: 20, reviewedDaysAgo: 18, reviewedBy: 'stf_03', fileName: 'passport-fatima.pdf', size: 1_700_000 },
  { studentId: 'stu_03', kind: 'high_school', title: 'High school certificate', status: 'approved', required: true, uploadedDaysAgo: 20, reviewedDaysAgo: 18, reviewedBy: 'stf_03', fileName: 'certificate.pdf', size: 2_100_000 },
  { studentId: 'stu_03', kind: 'transcript', title: 'Transcript', status: 'in_review', required: true, uploadedDaysAgo: 2, fileName: 'transcript-riyadh.pdf', size: 1_400_000 },
  { studentId: 'stu_03', kind: 'photo', title: 'Biometric photo', status: 'approved', required: true, uploadedDaysAgo: 19, reviewedDaysAgo: 18, reviewedBy: 'stf_03', fileName: 'photo.jpg', size: 210_000 },
  { studentId: 'stu_04', kind: 'passport', title: 'Passport', status: 'uploaded', required: true, uploadedDaysAgo: 5, fileName: 'passport-bilal.pdf', size: 1_950_000 },
  { studentId: 'stu_04', kind: 'high_school', title: 'High school certificate', status: 'missing', required: true },
  { studentId: 'stu_04', kind: 'transcript', title: 'Transcript', status: 'missing', required: true },
  { studentId: 'stu_05', kind: 'passport', title: 'Passport', status: 'approved', required: true, uploadedDaysAgo: 90, reviewedDaysAgo: 88, reviewedBy: 'stf_03', fileName: 'passport.pdf', size: 1_800_000 },
  { studentId: 'stu_05', kind: 'high_school', title: 'High school certificate', status: 'approved', required: true, uploadedDaysAgo: 90, reviewedDaysAgo: 88, reviewedBy: 'stf_03', fileName: 'kings-academy.pdf', size: 2_400_000 },
  { studentId: 'stu_05', kind: 'transcript', title: 'Transcript', status: 'approved', required: true, uploadedDaysAgo: 89, reviewedDaysAgo: 88, reviewedBy: 'stf_03', fileName: 'transcript.pdf', size: 1_300_000 },
  { studentId: 'stu_06', kind: 'passport', title: 'Passport', status: 'approved', required: true, uploadedDaysAgo: 14, reviewedDaysAgo: 12, reviewedBy: 'stf_03', fileName: 'passport.pdf', size: 1_600_000 },
  { studentId: 'stu_06', kind: 'high_school', title: 'High school certificate', status: 'approved', required: true, uploadedDaysAgo: 14, reviewedDaysAgo: 12, reviewedBy: 'stf_03', fileName: 'baccalaureat.pdf', size: 1_900_000 },
  { studentId: 'stu_06', kind: 'photo', title: 'Biometric photo', status: 'uploaded', required: true, uploadedDaysAgo: 3, fileName: 'photo-ahmed.jpg', size: 320_000 },
  { studentId: 'stu_07', kind: 'passport', title: 'Passport', status: 'approved', required: true, uploadedDaysAgo: 45, reviewedDaysAgo: 43, reviewedBy: 'stf_03', fileName: 'passport.pdf', size: 1_780_000 },
  { studentId: 'stu_07', kind: 'transcript', title: 'Bachelor transcript', status: 'approved', required: true, uploadedDaysAgo: 45, reviewedDaysAgo: 43, reviewedBy: 'stf_03', fileName: 'licence.pdf', size: 2_050_000 },
  { studentId: 'stu_08', kind: 'passport', title: 'Passport', status: 'approved', required: true, uploadedDaysAgo: 28, reviewedDaysAgo: 26, reviewedBy: 'stf_03', fileName: 'passport.pdf', size: 1_820_000 },
  { studentId: 'stu_08', kind: 'high_school', title: 'High school certificate', status: 'in_review', required: true, uploadedDaysAgo: 2, fileName: 'certificate-erbil.pdf', size: 2_200_000 },
  { studentId: 'stu_08', kind: 'transcript', title: 'Transcript', status: 'approved', required: true, uploadedDaysAgo: 28, reviewedDaysAgo: 26, reviewedBy: 'stf_03', fileName: 'transcript.pdf', size: 1_600_000 },
  { studentId: 'stu_09', kind: 'passport', title: 'Passport', status: 'uploaded', required: true, uploadedDaysAgo: 1, fileName: 'passport-layla.pdf', size: 1_990_000 },
  { studentId: 'stu_09', kind: 'high_school', title: 'High school certificate', status: 'missing', required: true },
  { studentId: 'stu_09', kind: 'photo', title: 'Biometric photo', status: 'missing', required: true },
];

const documents: DocumentRecord[] = docSeeds.map((d, i) => ({
  id: `doc_${String(i + 1).padStart(2, '0')}`,
  studentId: d.studentId,
  applicationId: applications.find((a) => a.studentId === d.studentId && a.missingRequirementIds.includes(`req_${d.kind}`))?.id,
  kind: d.kind,
  title: d.title,
  fileName: d.fileName ?? `${d.kind}.pdf`,
  fileType: d.fileName?.endsWith('.jpg') ? 'image/jpeg' : 'application/pdf',
  sizeBytes: d.size ?? 1_200_000,
  status: d.status,
  required: d.required,
  uploadedAt: d.uploadedDaysAgo !== undefined ? iso(-d.uploadedDaysAgo) : undefined,
  reviewedAt: d.reviewedDaysAgo !== undefined ? iso(-d.reviewedDaysAgo) : undefined,
  reviewedBy: d.reviewedBy,
  reviewNote: d.note,
}));

interface TaskSeed {
  title: string;
  kind: Task['kind'];
  priority: Task['priority'];
  assigneeId: string;
  dueDays: number;
  studentId?: string;
  applicationId?: string;
  status?: Task['status'];
  description?: string;
}

const staffToUser: Record<string, string> = {
  stf_01: 'usr_stf_01',
  stf_02: 'usr_stf_02',
  stf_03: 'usr_stf_03',
  stf_04: 'usr_stf_04',
  stf_05: 'usr_admin_01',
};

const taskSeeds: TaskSeed[] = [
  { title: 'Request a new passport scan from Yara', kind: 'document', priority: 'high', assigneeId: 'usr_stf_01', dueDays: 1, studentId: 'stu_01', applicationId: 'app_02' },
  { title: 'Chase Okan University for the Yara decision', kind: 'follow_up', priority: 'high', assigneeId: 'usr_stf_01', dueDays: 2, studentId: 'stu_01', applicationId: 'app_02' },
  { title: 'Verify Fatima’s transcript', kind: 'review', priority: 'normal', assigneeId: 'usr_stf_03', dueDays: 1, studentId: 'stu_03' },
  { title: 'Book visa appointment for Mohamed', kind: 'appointment', priority: 'high', assigneeId: 'usr_stf_02', dueDays: 3, studentId: 'stu_02' },
  { title: 'Confirm Mohamed’s deposit deadline', kind: 'deadline', priority: 'high', assigneeId: 'usr_stf_02', dueDays: 4, studentId: 'stu_02', applicationId: 'app_04' },
  { title: 'Collect missing high school certificate from Bilal', kind: 'document', priority: 'high', assigneeId: 'usr_stf_04', dueDays: 0, studentId: 'stu_04' },
  { title: 'Send Hamza the Medipol checklist', kind: 'follow_up', priority: 'normal', assigneeId: 'usr_stf_04', dueDays: 2, studentId: 'stu_08' },
  { title: 'Review Layla Nasser onboarding call notes', kind: 'review', priority: 'low', assigneeId: 'usr_stf_01', dueDays: 5, studentId: 'stu_09' },
  { title: 'Upload biometric photo', kind: 'document', priority: 'high', assigneeId: 'usr_stu_01', dueDays: 1, studentId: 'stu_01', applicationId: 'app_02' },
  { title: 'Confirm Fall 2027 intake preference', kind: 'deadline', priority: 'normal', assigneeId: 'usr_stu_01', dueDays: 3, studentId: 'stu_01', applicationId: 'app_03' },
  { title: 'Complete your academic details', kind: 'follow_up', priority: 'normal', assigneeId: 'usr_stu_09', dueDays: 2, studentId: 'stu_09', status: 'open' },
  { title: 'Upload high school certificate', kind: 'document', priority: 'high', assigneeId: 'usr_stu_09', dueDays: 4, studentId: 'stu_09' },
  { title: 'Sign the offer acceptance letter', kind: 'deadline', priority: 'high', assigneeId: 'usr_stu_02', dueDays: 6, studentId: 'stu_02', applicationId: 'app_04' },
  { title: 'Send Bilal the accommodation options', kind: 'follow_up', priority: 'normal', assigneeId: 'usr_stf_04', dueDays: 7, studentId: 'stu_04', status: 'done' },
  { title: 'Archive Salma’s rejected application', kind: 'review', priority: 'low', assigneeId: 'usr_stf_02', dueDays: -2, studentId: 'stu_07', applicationId: 'app_08', status: 'done' },
  { title: 'Weekly pipeline review with the team', kind: 'review', priority: 'normal', assigneeId: 'usr_admin_01', dueDays: 2 },
];

const tasks: Task[] = taskSeeds.map((t, i) => ({
  id: `tsk_${String(i + 1).padStart(2, '0')}`,
  title: t.title,
  description: t.description,
  kind: t.kind,
  status: t.status ?? 'open',
  priority: t.priority,
  dueAt: iso(t.dueDays, 9),
  assigneeId: t.assigneeId,
  createdBy: 'usr_admin_01',
  studentId: t.studentId,
  applicationId: t.applicationId,
  completedAt: t.status === 'done' ? iso(t.dueDays - 1) : undefined,
}));

const appointments: Appointment[] = [
  { id: 'apt_01', title: 'Application review call', studentId: 'stu_01', staffId: 'stf_01', mode: 'online', status: 'confirmed', startsAt: iso(1, 3), durationMinutes: 30, location: 'Google Meet', notes: 'Review Gelisim and Okan applications.' },
  { id: 'apt_02', title: 'Document check — passport', studentId: 'stu_09', staffId: 'stf_01', mode: 'online', status: 'requested', startsAt: iso(3, 5), durationMinutes: 20 },
  { id: 'apt_03', title: 'Campus visit — Medipol', studentId: 'stu_08', staffId: 'stf_04', mode: 'in_person', status: 'confirmed', startsAt: iso(5, 2), durationMinutes: 60, location: 'Medipol Kavacık campus' },
  { id: 'apt_04', title: 'Visa file preparation', studentId: 'stu_02', staffId: 'stf_02', mode: 'phone', status: 'confirmed', startsAt: iso(2, 6), durationMinutes: 25 },
];

const threads: Thread[] = [
  { id: 'thr_01', subject: 'Passport scan and Okan application', studentId: 'stu_01', staffId: 'stf_01', status: 'open', lastMessageAt: iso(0, -2), unreadFor: ['usr_stu_01'] },
  { id: 'thr_02', subject: 'Gelisim application progress', studentId: 'stu_01', staffId: 'stf_01', status: 'open', lastMessageAt: iso(-3, -4), unreadFor: [] },
  { id: 'thr_03', subject: 'Bilgi offer and deposit', studentId: 'stu_02', staffId: 'stf_02', status: 'open', lastMessageAt: iso(-1, -6), unreadFor: ['usr_stf_02'] },
  { id: 'thr_04', subject: 'Medipol campus visit', studentId: 'stu_08', staffId: 'stf_04', status: 'open', lastMessageAt: iso(-2, -1), unreadFor: [] },
  { id: 'thr_05', subject: 'Missing documents for your application', studentId: 'stu_09', staffId: 'stf_01', status: 'open', lastMessageAt: iso(0, -5), unreadFor: ['usr_stu_09'] },
  { id: 'thr_06', subject: 'Transcript verification', studentId: 'stu_03', staffId: 'stf_01', status: 'open', lastMessageAt: iso(-1, -8), unreadFor: ['usr_stu_03'] },
];

interface MsgSeed {
  threadId: string;
  senderId: string;
  body: string;
  days: number;
  hours?: number;
  attachment?: Message['attachment'];
  readBy?: string[];
}

const msgSeeds: MsgSeed[] = [
  { threadId: 'thr_01', senderId: 'usr_stf_01', body: 'Hi Yara, I reviewed your Okan application. The passport scan you uploaded is cropped at the bottom.', days: -1, hours: -3 },
  { threadId: 'thr_01', senderId: 'usr_stf_01', body: 'Please upload the full photo page including the machine-readable zone, and add a biometric photo so we can send the file.', days: -1, hours: -2 },
  { threadId: 'thr_01', senderId: 'usr_stu_01', body: 'Thanks Layla. I will re-scan it tonight. Do I also need a new photo for Gelisim?', days: -1, hours: -1 },
  { threadId: 'thr_01', senderId: 'usr_stf_01', body: 'One photo is enough for both files. Gelisim is already with the university, so only Okan is waiting on you.', days: 0, hours: -2 },
  { threadId: 'thr_02', senderId: 'usr_stf_01', body: 'Gelisim confirmed receipt of your file. Review usually takes five to seven working days.', days: -5 },
  { threadId: 'thr_02', senderId: 'usr_stu_01', body: 'Great, thank you. Should I pay the reservation fee now or wait for the decision?', days: -4 },
  { threadId: 'thr_02', senderId: 'usr_stf_01', body: 'Wait for the decision. I will tell you the exact amount and deadline as soon as the offer arrives.', days: -3, hours: -4 },
  { threadId: 'thr_03', senderId: 'usr_stf_02', body: 'Mohamed, Bilgi issued your offer with a 25% scholarship. The deposit deadline is in twelve days.', days: -2, attachment: { name: 'bilgi-offer-letter.pdf', kind: 'document' } },
  { threadId: 'thr_03', senderId: 'usr_stu_02', body: 'Excellent news. Is the deposit refundable if the visa is delayed?', days: -1, hours: -9 },
  { threadId: 'thr_03', senderId: 'usr_stf_02', body: 'The deposit is credited to your tuition. If the visa is delayed we request a deferral to the next intake in writing.', days: -1, hours: -6 },
  { threadId: 'thr_04', senderId: 'usr_stf_04', body: 'Your campus visit is confirmed for Thursday at 11:00. Bring your passport copy for the reception desk.', days: -4 },
  { threadId: 'thr_04', senderId: 'usr_stu_08', body: 'Perfect. Can I also meet the dentistry faculty coordinator?', days: -3 },
  { threadId: 'thr_04', senderId: 'usr_stf_04', body: 'I requested a 20 minute meeting with the coordinator. I will confirm once they reply.', days: -2, hours: -1 },
  { threadId: 'thr_05', senderId: 'usr_stf_01', body: 'Welcome Layla. To start your Medipol application I need three items: high school certificate, transcript and a biometric photo.', days: -1 },
  { threadId: 'thr_05', senderId: 'usr_stu_09', body: 'My school issues the certificate next week. Can I upload the transcript first?', days: 0, hours: -6 },
  { threadId: 'thr_05', senderId: 'usr_stf_01', body: 'Yes, upload what you have. The file stays open until everything is complete.', days: 0, hours: -5 },
  { threadId: 'thr_06', senderId: 'usr_stf_01', body: 'Fatima, your transcript is under verification. Özyeğin asked for the grading scale explanation.', days: -2 },
  { threadId: 'thr_06', senderId: 'usr_stu_03', body: 'I attached the school profile with the scale. Let me know if they need anything else.', days: -1, hours: -10, attachment: { name: 'school-profile.pdf', kind: 'document' } },
  { threadId: 'thr_06', senderId: 'usr_stf_01', body: 'Received, thank you. I forwarded it to the admissions office.', days: -1, hours: -8 },
];

const threadById = new Map(threads.map((t) => [t.id, t]));

const messages: Message[] = msgSeeds.map((m, i) => {
  const thread = threadById.get(m.threadId)!;
  const senderRole: Message['senderRole'] = m.senderId.startsWith('usr_stf') || m.senderId === 'usr_admin_01' ? 'staff' : 'student';
  return {
    id: `msg_${String(i + 1).padStart(3, '0')}`,
    threadId: m.threadId,
    senderId: m.senderId,
    senderRole,
    body: m.body,
    createdAt: iso(m.days, m.hours ?? 0),
    attachment: m.attachment,
    readBy: m.readBy ?? [m.senderId, thread.studentId === 'stu_01' ? 'usr_stf_01' : thread.staffId === 'stf_01' ? 'usr_stf_01' : 'usr_stf_02'],
  };
});

const notifications: AppNotification[] = [
  { id: 'ntf_01', accountId: 'usr_stu_01', title: 'Passport scan needs correction', body: 'Sana asked for the full photo page including the machine-readable zone.', kind: 'document', createdAt: iso(0, -2), read: false, href: '/document/doc_01' },
  { id: 'ntf_02', accountId: 'usr_stu_01', title: 'New message from Layla Haddad', body: 'One photo is enough for both files.', kind: 'message', createdAt: iso(0, -2), read: false, href: '/chat/thr_01' },
  { id: 'ntf_03', accountId: 'usr_stu_01', title: 'Appointment confirmed', body: 'Application review call tomorrow at 12:00.', kind: 'appointment', createdAt: iso(-1, -4), read: false, href: '/calendar' },
  { id: 'ntf_04', accountId: 'usr_stu_01', title: 'Gelisim application updated', body: 'Your file moved to Under review.', kind: 'application', createdAt: iso(-1, -6), read: true, href: '/application/app_01' },
  { id: 'ntf_05', accountId: 'usr_stu_01', title: 'Task due tomorrow', body: 'Upload biometric photo for the Okan application.', kind: 'task', createdAt: iso(-2), read: true, href: '/tasks' },
  { id: 'ntf_06', accountId: 'usr_stf_01', title: 'Document awaiting verification', body: 'Fatima Al-Zahra uploaded a transcript.', kind: 'document', createdAt: iso(0, -3), read: false, href: '/student/stu_03' },
  { id: 'ntf_07', accountId: 'usr_stf_01', title: 'New student assigned', body: 'Layla Nasser was assigned to you.', kind: 'system', createdAt: iso(-1), read: false, href: '/student/stu_09' },
  { id: 'ntf_08', accountId: 'usr_stf_01', title: 'Okan University replied', body: 'Admissions asked for the corrected passport page for Yara.', kind: 'application', createdAt: iso(-2, -5), read: true, href: '/application/app_02' },
  { id: 'ntf_09', accountId: 'usr_admin_01', title: 'Pipeline needs review', body: 'Four applications have been awaiting documents for more than five days.', kind: 'system', createdAt: iso(0, -1), read: false, href: '/pipeline' },
  { id: 'ntf_10', accountId: 'usr_admin_01', title: 'New staff workload warning', body: 'Layla Haddad is at 82% of her active case capacity.', kind: 'system', createdAt: iso(-1, -7), read: true, href: '/staff-member/stf_01' },
];

const audit: AuditEvent[] = [
  { id: 'aud_01', at: iso(0, -2), actorId: 'usr_stf_01', actorName: 'Layla Haddad', action: 'Requested a corrected document', entity: 'document', entityId: 'doc_01', detail: 'Passport scan cropped' },
  { id: 'aud_02', at: iso(-1, -3), actorId: 'usr_stf_03', actorName: 'Sana Qureshi', action: 'Approved a document', entity: 'document', entityId: 'doc_02', detail: 'High school certificate — Yara Mansour' },
  { id: 'aud_03', at: iso(-1, -6), actorId: 'usr_admin_01', actorName: 'Rania Aziz', action: 'Changed application status', entity: 'application', entityId: 'app_01', detail: 'Submitted → Under review' },
  { id: 'aud_04', at: iso(-2, -2), actorId: 'usr_stf_04', actorName: 'Yusuf Kaya', action: 'Created a follow-up task', entity: 'task', entityId: 'tsk_07', detail: 'Send Hamza the Medipol checklist' },
  { id: 'aud_05', at: iso(-2, -8), actorId: 'usr_stf_02', actorName: 'Omar Barakat', action: 'Recorded an offer', entity: 'application', entityId: 'app_04', detail: 'Bilgi — 25% scholarship' },
  { id: 'aud_06', at: iso(-3, -1), actorId: 'usr_admin_01', actorName: 'Rania Aziz', action: 'Updated document requirements', entity: 'config', entityId: 'req_photo', detail: 'Biometric photo set to required' },
  { id: 'aud_07', at: iso(-3, -5), actorId: 'usr_stf_01', actorName: 'Layla Haddad', action: 'Assigned a student', entity: 'student', entityId: 'stu_09', detail: 'Layla Nasser → Layla Haddad' },
  { id: 'aud_08', at: iso(-4, -3), actorId: 'usr_stf_02', actorName: 'Omar Barakat', action: 'Closed an application', entity: 'application', entityId: 'app_12', detail: 'Student chose Bilgi instead' },
  { id: 'aud_09', at: iso(-5, -7), actorId: 'usr_admin_01', actorName: 'Rania Aziz', action: 'Updated role permissions', entity: 'config', entityId: 'role_staff', detail: 'Enabled reports access' },
  { id: 'aud_10', at: iso(-6, -2), actorId: 'usr_stf_04', actorName: 'Yusuf Kaya', action: 'Submitted an application', entity: 'application', entityId: 'app_06', detail: 'Altınbaş — Software Engineering' },
  { id: 'aud_11', at: iso(-7, -4), actorId: 'usr_stf_03', actorName: 'Sana Qureshi', action: 'Rejected a document', entity: 'document', entityId: 'doc_01', detail: 'Passport photo page cropped' },
  { id: 'aud_12', at: iso(-8, -1), actorId: 'usr_stf_02', actorName: 'Omar Barakat', action: 'Recorded a university decision', entity: 'application', entityId: 'app_08', detail: 'Bilgi — not successful' },
];

const notes: InternalNote[] = [
  { id: 'not_01', applicationId: 'app_01', studentId: 'stu_01', authorId: 'usr_stf_01', body: 'Strong grades, clear engineering focus. Gelisim is the first choice; Okan is the backup.', createdAt: iso(-20) },
  { id: 'not_02', applicationId: 'app_02', studentId: 'stu_01', authorId: 'usr_stf_01', body: 'Okan asked for the corrected passport page. Student will re-scan tonight.', createdAt: iso(-1) },
  { id: 'not_03', studentId: 'stu_04', authorId: 'usr_stf_04', body: 'Family budget is tight. Prioritise programs with the highest scholarship probability.', createdAt: iso(-14) },
  { id: 'not_04', applicationId: 'app_04', studentId: 'stu_02', authorId: 'usr_stf_02', body: 'Offer letter shared. Deposit deadline tracked in tasks.', createdAt: iso(-2) },
  { id: 'not_05', studentId: 'stu_09', authorId: 'usr_stf_01', body: 'New inquiry from WhatsApp. Wants Medipol nutrition, needs full onboarding call.', createdAt: iso(-6) },
];

const savedUniversityIds: Record<string, string[]> = {
  stu_01: ['uni_gelisim', 'uni_okan', 'uni_istinye'],
  stu_03: ['uni_ozyegin', 'uni_gelisim'],
  stu_04: ['uni_altinbas', 'uni_medipol'],
  stu_08: ['uni_medipol'],
  stu_09: ['uni_medipol', 'uni_uskudar'],
};

export function createSeedDb(): DbShape {
  return {
    version: 1,
    users,
    students,
    staff,
    universities: universitySeed,
    programs,
    requirements,
    statuses,
    applications,
    documents,
    tasks,
    appointments,
    threads,
    messages,
    notifications,
    audit,
    notes,
    roles,
    agency,
    savedUniversityIds,
  };
}

export const demoAccounts = [
  { role: 'student' as const, userId: 'usr_stu_01', label: 'Student', detail: 'Yara Mansour · 3 applications' },
  { role: 'staff' as const, userId: 'usr_stf_01', label: 'Staff', detail: 'Layla Haddad · 6 active cases' },
  { role: 'admin' as const, userId: 'usr_admin_01', label: 'Administrator', detail: 'Rania Aziz · agency-wide' },
];
