export type UserRole = 'Admin' | 'Authority' | 'Analyst';

export type UserStatus = 'Active' | 'Suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organization: string;
  status: UserStatus;
  createdAt: string;
  lastLoginAt?: string;
}

export type DisasterType = 'Flood' | 'Wildfire' | 'Cyclone' | 'Earthquake';

export type SeverityLevel = 'Critical' | 'High' | 'Moderate' | 'Low';

export type IncidentStatus = 'Active' | 'Responding' | 'Contained' | 'Resolved';

export interface IncidentUpdateNote {
  id: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  timestamp: string;
}

export interface DisasterIncident {
  id: string;
  title: string;
  type: DisasterType;
  severity: SeverityLevel;
  status: IncidentStatus;
  locationName: string;
  region: string;
  latitude: number;
  longitude: number;
  /** Normalized map position (0-1000 x, 0-560 y) for crisp SVG tactical projection */
  mapX: number;
  mapY: number;
  affectedPopulation: number;
  affectedAreaKm2: number;
  deployedUnits: number;
  confidenceScore: number;
  reportedBy: string;
  reportedAt: string;
  updatedAt: string;
  summary: string;
  updates: IncidentUpdateNote[];
}

export interface PlanChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  assignedTeam: string;
}

export type PlanStatus = 'Active' | 'Standby' | 'Completed';

export interface ResponsePlan {
  id: string;
  title: string;
  disasterType: DisasterType;
  linkedIncidentId?: string;
  region: string;
  status: PlanStatus;
  priority: SeverityLevel;
  commander: string;
  assignedUnits: number;
  evacuationCapacity: number;
  updatedAt: string;
  checklist: PlanChecklistItem[];
}

export interface DetectionBoundingBox {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  wPercent: number;
  hPercent: number;
  confidence: number;
  severity: SeverityLevel;
}

export interface ImageryAnalysis {
  id: string;
  title: string;
  sourceType: 'Satellite' | 'UAV';
  sensorBand: string;
  imageUrl: string;
  locationName: string;
  latitude: number;
  longitude: number;
  detectedType: DisasterType;
  severity: SeverityLevel;
  confidence: number;
  affectedAreaKm2: number;
  anomalyCoveragePercent: number;
  thermalPeakCelsius?: number;
  waterIndex?: number;
  structuralRiskIndex?: number;
  analyzedBy: string;
  analyzedAt: string;
  summary: string;
  boxes: DetectionBoundingBox[];
  linkedIncidentId?: string;
}

export type ReportStatus = 'Published' | 'Under Review' | 'Verified' | 'Archived';

export interface DisasterReport {
  id: string;
  title: string;
  disasterType: DisasterType;
  severity: SeverityLevel;
  status: ReportStatus;
  region: string;
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
  affectedPopulation: number;
  estimatedAreaKm2: number;
  summary: string;
  recommendations: string[];
  linkedIncidentId?: string;
  linkedAnalysisId?: string;
}

export interface ActivityLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole | 'System';
  action: string;
  category: 'Auth' | 'Incident' | 'Response Plan' | 'Imagery' | 'Report' | 'Admin';
  target: string;
  timestamp: string;
}

export type DashboardSection =
  | 'overview'
  | 'map'
  | 'incidents'
  | 'plans'
  | 'imagery'
  | 'reports'
  | 'users'
  | 'activity';
