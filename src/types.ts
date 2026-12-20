export type NavView =
  | 'overview'
  | 'directory'
  | 'performance'
  | 'budgets'
  | 'parliament'
  | 'citizen'
  | 'ai_assistant'
  | 'oversight';

export type VerificationStatus =
  | 'Verified'
  | 'Pending Audit'
  | 'Partial Data'
  | 'Self-Reported';

export type OfficeLevel =
  | 'Head of State / Executive'
  | 'Cabinet / Ministry'
  | 'Parliament / Senate'
  | 'Regional / Provincial'
  | 'City / District / Local'
  | 'Public Agency';

export type CurrencyCode = 'USD' | 'RWF' | 'EUR' | 'KES' | 'GHS' | 'ZAR' | 'GBP';

export type UserRole =
  | 'Public Citizen'
  | 'Global Administrator'
  | 'National Institution'
  | 'Independent Oversight'
  | 'Authorized Auditor'
  | 'Researcher'
  | 'Journalist';

export interface RegionCoverage {
  id: string;
  name: string;
  hub: string;
  countriesCovered: number;
  profilesIndexed: number;
  activeStandards: string;
  status: string;
  summary: string;
  coordinates: { x: number; y: number };
}

export interface LeaderObjective {
  title: string;
  category: 'Personal Mandate' | 'Institutional Target';
  status: 'Achieved' | 'In Progress' | 'Delayed' | 'Incomplete Data';
  targetValue: string;
  publishedResult: string;
  source: string;
}

export interface LeaderRecord {
  id: string;
  officeTitle: string;
  incumbentLabel: string;
  country: string;
  region: string;
  jurisdiction: string;
  level: OfficeLevel;
  branchType: 'Elected' | 'Appointed';
  termPeriod: string;
  institution: string;
  publicContact: string;
  verificationStatus: VerificationStatus;
  lastUpdated: string;
  dataSource: string;
  jobDescription: string;
  constitutionalMandates: string[];
  legalMandates: string[];
  publicServiceObligations: string[];
  budgetResponsibilityUSD: number;
  reportingObligations: string;
  publicCommitments: string[];
  scorecard: {
    achievedCount: number;
    inProgressCount: number;
    delayedCount: number;
    incompleteCount: number;
    budgetExecutionPct: number;
    serviceDeliveryPct: number;
    auditStatus: string;
    citizenFeedbackCount: number;
    externalFactorsNote: string;
    objectives: LeaderObjective[];
  };
  parliamentaryNotes?: {
    attendancePct: number | null;
    billsSponsored: number;
    committees: string[];
    questionsSubmitted: number;
    votingRecordStatus: string;
  };
  rightOfResponse?: {
    date: string;
    respondent: string;
    statement: string;
    status: 'Published' | 'Under Review';
  };
}

export type PerformanceSector =
  | 'Education Development'
  | 'Healthcare Services'
  | 'Employment Creation'
  | 'Economic Development'
  | 'Infrastructure'
  | 'Public Security'
  | 'Environmental Protection'
  | 'Agriculture & Food Security'
  | 'Public Finance Management'
  | 'Digital Transformation'
  | 'Human Development'
  | 'Public Service Delivery';

export interface PerformanceReport {
  id: string;
  sector: PerformanceSector;
  country: string;
  region: string;
  indicator: string;
  target: string;
  publishedResult: string;
  progressPct: number | null;
  reportingPeriod: string;
  responsibleInstitution: string;
  dataSource: string;
  verificationStatus: VerificationStatus;
  notes: string;
}

export interface BudgetEntry {
  id: string;
  country: string;
  region: string;
  institution: string;
  fiscalYear: string;
  sector: string;
  approvedUSD: number;
  allocatedUSD: number;
  actualSpentUSD: number;
  procurementContracts: number;
  auditSummary: string;
  verificationStatus: VerificationStatus;
  source: string;
}

export interface PublicProject {
  id: string;
  name: string;
  country: string;
  location: string;
  sector:
    | 'Schools'
    | 'Hospitals'
    | 'Roads'
    | 'Bridges'
    | 'Water Supply'
    | 'Electricity'
    | 'Public Housing'
    | 'Agriculture'
    | 'Employment';
  implementingInstitution: string;
  budgetUSD: number;
  progressPct: number;
  targetCompletion: string;
  status: 'On Track' | 'Completed' | 'Delayed' | 'Under Review';
  verificationRecord: string;
  verificationStatus: VerificationStatus;
  notes: string;
}

export interface ParliamentaryRecord {
  id: string;
  country: string;
  chamber: string;
  referenceCode: string;
  title: string;
  type: 'Public Bill' | 'Committee Inquiry' | 'Ministerial Question' | 'Audit Report';
  sponsor: string;
  officeType: 'Elected' | 'Appointed';
  status: 'Enacted' | 'In Committee' | 'Response Published' | 'Debate Scheduled';
  date: string;
  attendanceSummary: string;
  votingRecord: string;
  source: string;
}

export type CitizenReportCategory =
  | 'Public Service Complaint'
  | 'Service Delivery Problem'
  | 'Suspected Corruption (Confidential)'
  | 'Government Improvement Suggestion';

export interface CitizenReportResponse {
  id: string;
  date: string;
  authorRole: string;
  message: string;
}

export interface CitizenReport {
  referenceId: string;
  category: CitizenReportCategory;
  country: string;
  location: string;
  institution: string;
  title: string;
  description: string;
  anonymous: boolean;
  reporterName?: string;
  reporterContact?: string;
  evidenceFiles: { name: string; sizeKB: number; type: string }[];
  submittedAt: string;
  status: 'Received' | 'Under Verification' | 'Forwarded to Oversight' | 'Response Published' | 'Resolved';
  classification: 'Unverified Submission' | 'Corroborating Review' | 'Verified Record';
  responses: CitizenReportResponse[];
}

export interface ConsultationComment {
  id: string;
  author: string;
  position: 'Support' | 'Conditional Support' | 'Concern / Revision';
  comment: string;
  date: string;
}

export interface PublicConsultation {
  id: string;
  country: string;
  title: string;
  institution: string;
  closingDate: string;
  status: 'Open' | 'Closed';
  summary: string;
  comments: ConsultationComment[];
}

export interface RightOfResponseRecord {
  id: string;
  entityName: string;
  country: string;
  relatedReportRef: string;
  submittedDate: string;
  status: 'Published' | 'Under Review';
  statement: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorRole: UserRole;
  action: string;
  target: string;
  details: string;
}
