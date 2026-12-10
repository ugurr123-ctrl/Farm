export type TabKey = 'today' | 'family' | 'health' | 'calendar';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening';

export type ScheduleType = 'daily' | 'custom_days' | 'as_needed';

export type DoseStatus = 'pending' | 'taken' | 'snoozed' | 'skipped';

export type RecordedDoseStatus = Exclude<DoseStatus, 'pending'>;

export type CareRole = 'organizer' | 'caregiver' | 'assisted' | 'child';

export type AppLanguage = 'en' | 'tr' | 'es' | 'de' | 'fr' | 'it' | 'pt' | 'ar';

export interface NotificationSettings {
  medicationReminders: boolean;
  snoozeFollowUps: boolean;
  appointmentAlerts: boolean;
  lowStockAlerts: boolean;
  dailyCheckInNudge: boolean;
  leadMinutes: 0 | 10 | 30;
  quietHoursEnabled: boolean;
  quietStart: string; // HH:MM
  quietEnd: string; // HH:MM
}

export type HealthAppProvider = 'apple_health' | 'health_connect';

export type MemberConnectionStatus = 'owner' | 'connected' | 'invited' | 'local';

export interface DeviceHealthSyncSettings {
  provider: HealthAppProvider | null;
  connected: boolean;
  autoSync: boolean;
  shareWithFamily: boolean;
  lastSyncedAt?: string;
  permissions: Record<VitalType, boolean>;
}

export type PlanTier = 'solo' | 'family' | 'extended';

export interface AppSettings {
  caregiverName: string;
  seniorMode: boolean;
  darkMode: boolean;
  language: AppLanguage;
  planTier: PlanTier;
  onboardingCompleted?: boolean;
  temperatureUnit: '°F' | '°C';
  weightUnit: 'lbs' | 'kg';
  notifications: NotificationSettings;
  healthSync: DeviceHealthSyncSettings;
}

export interface FamilyInvite {
  id: string;
  code: string;
  recipientName: string;
  relationship: string;
  careRole: CareRole;
  createdAt: string;
  status: 'pending' | 'accepted';
  memberId?: string;
}

export interface FamilyCircle {
  householdName: string;
  inviteCode: string;
  createdAt: string;
  invites: FamilyInvite[];
}

export interface MemberPermissions {
  viewMedications: boolean;
  logDoses: boolean;
  manageAppointments: boolean;
  viewCheckIns: boolean;
  editProfile: boolean;
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  age: number;
  bloodType: string;
  avatarUrl?: string;
  avatarBg: string;
  accentColor: string;
  careRole: CareRole;
  permissions: MemberPermissions;
  allergies: string[];
  primaryDoctor: string;
  pharmacy: string;
  emergencyPhone: string;
  careNote: string;
  connectionStatus?: MemberConnectionStatus;
  inviteCodeUsed?: string;
  sharesVitals?: boolean;
  syncedSource?: HealthAppProvider;
  preferSeniorMode?: boolean;
}

export interface Medication {
  id: string;
  memberId: string;
  name: string;
  dosage: string;
  form: 'Tablet' | 'Capsule' | 'Chewable' | 'Drops' | 'Inhaler' | 'Syrup';
  scheduleType: ScheduleType;
  /** 0 = Sun, 1 = Mon, ..., 6 = Sat */
  daysOfWeek: number[];
  /** 24-hour times e.g. ["08:00", "20:00"] */
  times: string[];
  dosePerIntake: number;
  instructions: string;
  remainingUnits: number;
  totalUnits: number;
  lowStockThreshold: number;
  unitLabel: string;
  refillDate: string; // YYYY-MM-DD
  prescribedBy: string;
}

export interface MedicationRecord {
  id: string;
  medId: string;
  medicationName: string;
  dosage: string;
  memberId: string;
  /** YYYY-MM-DD */
  date: string;
  /** 24-hour scheduled time e.g. "08:00" or "PRN" */
  scheduledTime: string;
  status: RecordedDoseStatus;
  recordedAtLabel: string;
  recordedAtIso: string;
  snoozedUntil?: string;
  snoozedUntilIso?: string;
  note?: string;
  stockDeducted: number;
}

export interface ScheduledDoseSlot {
  slotKey: string;
  medication: Medication;
  date: string;
  scheduledTime24: string;
  scheduledTimeLabel: string;
  timeOfDay: TimeOfDay;
  status: DoseStatus;
  record?: MedicationRecord;
}

export type WellnessMood = 'Great' | 'Calm' | 'Tired' | 'Unwell';

export interface WellnessCheckIn {
  id: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  mood: WellnessMood;
  /** 1 (low) to 5 (high) */
  energy: number;
  hydrationCups: number;
  note: string;
  updatedAtLabel: string;
}

export type CareTaskCategory =
  | 'Medication'
  | 'Pharmacy'
  | 'Appointment'
  | 'Daily Care';

export interface SharedCareTask {
  id: string;
  forMemberId: string;
  assignedToId: string;
  title: string;
  category: CareTaskCategory;
  dueDate: string; // YYYY-MM-DD
  dueLabel: string;
  completed: boolean;
  completedAtLabel?: string;
}

export interface FamilyReminder {
  id: string;
  memberId: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "09:00 AM"
  category: 'Refill' | 'Wellness' | 'Follow-up' | 'General';
  notes?: string;
  completed: boolean;
}

export type ActivityCategory =
  | 'medication'
  | 'checkin'
  | 'task'
  | 'profile'
  | 'sharing'
  | 'health';

export interface FamilyActivityItem {
  id: string;
  memberId: string;
  actorName: string;
  category: ActivityCategory;
  summary: string;
  timestampLabel: string;
  date: string; // YYYY-MM-DD
}

export interface Appointment {
  id: string;
  memberId: string;
  title: string;
  doctor: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  notes: string;
  prepChecklist: { id: string; text: string; done: boolean }[];
}

export type VitalType =
  | 'blood_pressure'
  | 'blood_glucose'
  | 'heart_rate'
  | 'weight'
  | 'temperature';

export interface VitalRecord {
  id: string;
  memberId: string;
  type: VitalType;
  /** Primary numeric value (systolic for blood pressure) */
  value: number;
  /** Diastolic value strictly for blood pressure */
  secondaryValue?: number;
  unit: string;
  /** YYYY-MM-DD */
  date: string;
  /** Human readable time e.g. "07:45 AM" */
  timeLabel: string;
  context?: string;
  note?: string;
  source?: 'manual' | HealthAppProvider;
}

export interface SymptomRecord {
  id: string;
  memberId: string;
  name: string;
  intensity: 'Mild' | 'Moderate' | 'Severe';
  status: 'Ongoing' | 'Resolved';
  date: string; // YYYY-MM-DD
  timeLabel: string;
  notes: string;
}

export interface AllergyRecord {
  id: string;
  memberId: string;
  allergen: string;
  category: 'Medication' | 'Food' | 'Environmental' | 'Other';
  reaction: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  notedDate: string; // YYYY-MM-DD
  notes: string;
}

export interface VaccinationRecord {
  id: string;
  memberId: string;
  vaccineName: string;
  doseLabel: string;
  dateAdministered: string; // YYYY-MM-DD
  nextDueDate?: string; // YYYY-MM-DD
  provider: string;
  lotNumber?: string;
  notes: string;
}

export type HealthHistoryCategory =
  | 'Past Visit'
  | 'Procedure'
  | 'Family History'
  | 'Milestone';

export interface HealthHistoryItem {
  id: string;
  memberId: string;
  title: string;
  category: HealthHistoryCategory;
  date: string; // YYYY-MM-DD
  provider: string;
  notes: string;
}

export type MedicalDocCategory =
  | 'Lab Summary'
  | 'Insurance'
  | 'Immunization'
  | 'Prescription'
  | 'Visit Summary';

export interface MedicalDocument {
  id: string;
  memberId: string;
  title: string;
  category: MedicalDocCategory;
  folder: string;
  date: string; // YYYY-MM-DD
  provider: string;
  fileName: string;
  fileSizeLabel: string;
  notes: string;
}

export interface CareLogNote {
  id: string;
  memberId: string;
  title: string;
  category: 'Symptom' | 'Wellness' | 'Doctor Note';
  detail: string;
  dateLabel: string;
  severity?: 'Mild' | 'Moderate' | 'Resolved';
}

export interface PersistedFamivelleState {
  version: number;
  settings: AppSettings;
  familyCircle: FamilyCircle;
  members: FamilyMember[];
  medications: Medication[];
  medicationHistory: MedicationRecord[];
  wellnessCheckIns: WellnessCheckIn[];
  careTasks: SharedCareTask[];
  reminders: FamilyReminder[];
  familyActivity: FamilyActivityItem[];
  appointments: Appointment[];
  vitalRecords: VitalRecord[];
  symptoms: SymptomRecord[];
  allergies: AllergyRecord[];
  vaccinations: VaccinationRecord[];
  healthHistory: HealthHistoryItem[];
  medicalDocuments: MedicalDocument[];
  careNotes: CareLogNote[];
}
