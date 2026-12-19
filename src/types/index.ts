import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type VitalStatus = 'normal' | 'warning' | 'high';
export type LabStatus = 'normal' | 'high' | 'low';
export type ActCategory = 'intake' | 'output';
export type ProfileSectionKey =
  | 'emergency'
  | 'physicalMetrics'
  | 'careTeam'
  | 'hospital'
  | 'hospitalHistory'
  | 'chronic'
  | 'pastIllnesses'
  | 'surgeries'
  | 'medications';

export interface PhysicalMetrics {
  height: string;
  weight: string;
  bsa: string;
  portStatus: string;
}

export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface VitalItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  target: string;
  status: VitalStatus;
  time: string;
  icon: IoniconName;
}

export interface ActPreset {
  id: string;
  label: string;
  portion: string;
  amount: number;
  type: string;
}

export interface ActLog {
  id: string;
  uid?: string;
  category: ActCategory;
  title: string;
  portion: string;
  amount: number;
  time: string;
  createdAt?: number;
}

export interface HomeCareGuide {
  id: string;
  title: string;
  subtitle: string;
  icon: IoniconName;
  videoDuration: string;
  videoTitle: string;
  steps: string[];
}

export interface CancerTreatment {
  id: string;
  type: string;
  name: string;
  date: string;
  time: string;
  unit: string;
  doctor: string;
  duration: string;
  color: string;
  icon: IoniconName;
  before: string[];
  after: string[];
}

export interface CareStaff {
  name: string;
  branch?: string;
  phone: string;
}

export interface HospitalHistoryItem {
  hospital: string;
  date: string;
  reason: string;
}

export interface SurgeryHistoryItem {
  name: string;
  date: string;
}

export interface Medication {
  name: string;
  dosage: string;
  purpose: string;
  time?: string;
  takenToday: boolean;
  sideEffects: string[];
}

export interface TreatmentStage {
  label: string;
  description: string;
  progress: number;
}

export interface ReminderItem {
  title: string;
  time: string;
  type: string;
}

export interface DietPlan {
  summary: string;
  recommended: string[];
  avoid: string[];
}

export interface LabItem {
  name: string;
  value: string;
  unit: string;
  range: string;
  status: LabStatus;
}

export interface LabTestGroup {
  date: string;
  lab: string;
  items: LabItem[];
}

export interface DoctorComment {
  doctor: string;
  date: string;
  text: string;
}

export interface UpcomingSurgery {
  hasSurgery: boolean;
  name: string;
  reason: string;
  date: string;
  time: string;
  admissionTime: string;
  hospital: string;
  location: string;
  surgeon: string;
  anesthesiaType: string;
  estimatedDuration: string;
  fasting: {
    foodCutoff: string;
    foodHoursBefore: number;
    waterCutoff: string;
    waterHoursBefore: number;
    note: string;
  };
  medicationInstructions: { medication: string; instruction: string }[];
  removeBeforeSurgery: string[];
  whatToWear: string[];
  nightBeforeChecklist: string[];
  whatToBring: string[];
  afterSurgeryInfo: string[];
  companionInfo: string;
  nurseNotes: string[];
}

export interface OnlinePrescription {
  code: string;
  date: string;
  doctor: string;
  status: string;
  basedOn: string;
  items: { name: string; instruction: string }[];
  note: string;
}

export interface PatientData {
  name: string;
  age: number;
  bloodType: string;
  diagnosis: string;
  currentHospital: string;
  admissionDate: string;
  physicalMetrics: PhysicalMetrics;
  allergies: string[];
  emergencyContact: EmergencyContact;
  vitals: VitalItem[];
  intakeOutput: {
    intakePresets: ActPreset[];
    outputPresets: ActPreset[];
    initialLogs: ActLog[];
  };
  homeCareGuides: HomeCareGuide[];
  cancerTreatments: CancerTreatment[];
  doctor: CareStaff;
  nurse: CareStaff;
  hospitalHistory: HospitalHistoryItem[];
  pastIllnesses: string[];
  chronicIllnesses: string[];
  surgeries: SurgeryHistoryItem[];
  medications: Medication[];
  stage: TreatmentStage;
  attentionPoints: string[];
  upcomingReminders: ReminderItem[];
  diet: DietPlan;
  labResults: {
    bloodTest: LabTestGroup;
    urineTest: LabTestGroup;
  };
  doctorComment: DoctorComment;
  upcomingSurgery: UpcomingSurgery;
  onlinePrescription: OnlinePrescription;
}

export interface WeatherAdvice {
  temperature: number;
  windSpeed: number;
  uvIndex: number;
  warningText: string;
}